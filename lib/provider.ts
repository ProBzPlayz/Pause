import { request, choices, answer, validate } from "./options.ts";
import { z } from "zod";
import { parseUnique, readJSON } from "./bounded-json.ts";

// Permit unrelated transport metadata but require exactly one finished text response.
// The inner explanation still has to pass the closed, category-specific contract.
const completion = z.object({
  error: z.null().optional(),
  choices: z.tuple([
    z.object({
      finish_reason: z.literal("stop"),
      message: z.object({
        role: z.literal("assistant").optional(),
        content: z.string().max(8192),
        refusal: z.null().optional(),
        tool_calls: z.null().optional(),
        function_call: z.null().optional(),
      }),
    }),
  ]),
});

// Fetch normally observes the signal. Do not depend on adapters doing so.
async function connect(signal: AbortSignal, start: () => Promise<Response>) {
  signal.throwIfAborted();
  const { promise: stopped, reject } = Promise.withResolvers<never>();
  const abort = () => reject(Error("Provider timeout"));
  signal.addEventListener("abort", abort, { once: true });
  try {
    return await Promise.race([start(), stopped]);
  } finally {
    signal.removeEventListener("abort", abort);
  }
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
      "http://" + (req.headers.get("host") ?? new URL(req.url).host) !==
        origin ||
      req.headers.get("content-type") !== "application/json"
    )
      return reply(403);
    const size = Number(req.headers.get("content-length"));
    if (!Number.isSafeInteger(size) || size < 1 || size > 1024)
      return reply(413);
    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(deadline)]);
    const raw = await readJSON(req, 1024, signal).catch((err) =>
      err instanceof RangeError ? false : null,
    );
    if (signal.aborted) return reply(504);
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
    let received = false;
    try {
      const res = await connect(signal, () =>
        call("https://api.openai.com/v1/chat/completions", {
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
        }),
      );
      received = true;
      if (!res.ok) {
        void res.body?.cancel().catch(() => {});
        return reply(res.status === 429 ? 429 : 503);
      }
      const envelope = completion.parse(await readJSON(res, 65536, signal));
      const explanations = validate(
        parseUnique(envelope.choices[0].message.content),
        cats,
      );
      return signal.aborted ? reply(504) : reply(200, { explanations });
    } catch {
      return reply(signal.aborted ? 504 : received ? 502 : 503);
    }
  };
}
