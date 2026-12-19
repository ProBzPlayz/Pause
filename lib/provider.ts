import { request, choices, answer, validate } from "./options.ts";
import { z } from "zod";

// Bound bytes before parsing, even when the sender omits or misstates Content-Length.
async function readJSON(
  body: ReadableStream<Uint8Array> | null,
  limit: number,
) {
  if (!body) throw Error("Missing body");
  const reader = body.getReader();
  let size = 0,
    text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      void reader.cancel();
      throw RangeError("Too large");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

function decode(content: unknown, n: number) {
  if (typeof content !== "string" || content.length > 8192) throw Error();
  // A valid closed envelope has one top-level key and two per evidence item.
  // JSON.parse alone silently keeps the last duplicate.
  const keys = content.match(/"(?:\\.|[^"\\])*"\s*:/g);
  if (keys?.length !== 1 + 2 * n) throw Error();
  return JSON.parse(content);
}
type Config = {
  APP_ORIGIN?: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  PAUSE_AI?: string;
};
export function createHandler(
  env: Config,
  call: typeof fetch = fetch,
  deadline = 6000,
) {
  let until = 0,
    remaining = 30;
  const reply = (status: number, data: unknown = { status }) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  return async function handle(req: Request) {
    const origin = env.APP_ORIGIN || new URL(req.url).origin;
    if (
      req.method !== "POST" ||
      req.headers.get("origin") !== origin ||
      !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ||
      req.headers.get("content-type") !== "application/json"
    )
      return reply(403);
    const size = Number(req.headers.get("content-length"));
    if (!Number.isSafeInteger(size) || size < 1 || size > 1024)
      return reply(413);
    const raw = await readJSON(req.body, 1024).catch((err) =>
      err instanceof RangeError ? false : null,
    );
    if (raw === false) return reply(413);
    const input = request.safeParse(raw);
    if (!input.success) return reply(400);
    if (
      !env.OPENAI_API_KEY ||
      env.PAUSE_AI !== "enabled" ||
      !env.OPENAI_MODEL ||
      !env.APP_ORIGIN
    )
      return reply(503);
    if (Date.now() < until || !remaining) return reply(429);
    until = Date.now() + 5000;
    remaining--;
    const cats = input.data.categories;
    const schema = z.toJSONSchema(answer);
    delete schema.$schema;
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(deadline)]);
    let received = false;
    try {
      const res = await call("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        signal,
        cache: "no-store",
        redirect: "error",
        headers: {
          Authorization: "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL,
          store: false,
          max_completion_tokens: 1200,
          messages: [
            {
              role: "system",
              content:
                "Pick one exact explanation per observation in order. Consider the whole sequence. Prioritize concrete harm and avoid repeating the same wording when possible. Use zero-based evidenceIndex.",
            },
            {
              role: "user",
              content: JSON.stringify(cats.map((c) => choices[c])),
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "explanations", strict: true, schema },
          },
        }),
      });
      received = true;
      if (!res.ok) {
        void res.body?.cancel();
        return reply(res.status === 429 ? 429 : 503);
      }
      const envelope = await readJSON(res.body, 65536);
      // Ambiguous completions and tool requests are never part of an explanation.
      if (!Array.isArray(envelope.choices) || envelope.choices.length !== 1)
        return reply(502);
      const [msg] = envelope.choices;
      if (
        msg.finish_reason !== "stop" ||
        msg.message.refusal ||
        msg.message.tool_calls != null ||
        msg.message.function_call != null
      )
        return reply(502);
      const explanations = validate(
        decode(msg.message.content, cats.length),
        cats,
      );
      return signal.aborted ? reply(504) : reply(200, { explanations });
    } catch {
      return reply(signal.aborted ? 504 : received ? 502 : 503);
    }
  };
}
