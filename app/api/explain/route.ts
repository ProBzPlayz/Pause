import { request, choices, answer, validate } from "../../../lib/options.ts";
import { z } from "zod";
let until = 0;
export async function POST(req: Request) {
  const reply = (status: number, data: unknown = { status }) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  if (
    req.headers.get("origin") !==
      (process.env.APP_ORIGIN || new URL(req.url).origin) ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply(403);
  const size = Number(req.headers.get("content-length"));
  if (!(size > 0 && size <= 1024)) return reply(413);
  const input = request.safeParse(await req.json().catch(() => null));
  if (!input.success) return reply(400);
  const key = process.env.OPENAI_API_KEY;
  if (!key || process.env.PAUSE_AI !== "enabled" || !process.env.OPENAI_MODEL)
    return reply(503);
  if (Date.now() < until) return reply(429);
  until = Date.now() + 5000;
  const cats = input.data.categories;
  const schema = z.toJSONSchema(answer);
  delete schema.$schema;
  const signal = AbortSignal.timeout(6000);
  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal,
      cache: "no-store",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL,
        store: false,
        max_completion_tokens: 600,
        messages: [
          {
            role: "system",
            content:
              "Choose the clearest plain-language explanation per item in order. Copy exactly from its options. Use zero based indices.",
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
    if (!res.ok) return reply(res.status === 429 ? 429 : 503);
    const msg = (await res.json()).choices[0];
    if (msg.finish_reason !== "stop") return reply(502);
    return reply(200, {
      explanations: validate(JSON.parse(msg.message.content), cats),
    });
  } catch {
    return reply(signal.aborted ? 504 : 502);
  }
}
