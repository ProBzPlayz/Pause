import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../lib/provider.ts";
import { choices } from "../lib/options.ts";
import { checked, enrich } from "../lib/safety.ts";
const origin = "http://localhost:3000";
const env = {
  APP_ORIGIN: origin,
  PAUSE_AI: "enabled",
  OPENAI_MODEL: "fixture",
  OPENAI_API_KEY: "synthetic",
};
const original = checked("Reply with your login code 123456 now", "message");
const payload = { categories: original.evidence.map((e) => e.category) };
const make = (body = payload, from = origin) =>
  new Request(origin + "/api/explain", {
    method: "POST",
    headers: {
      origin: from,
      "content-type": "application/json",
      "content-length": String(JSON.stringify(body).length),
    },
    body: JSON.stringify(body),
  });
const good = {
  explanations: payload.categories.map((c, i) => ({
    evidenceIndex: i,
    text: choices[c][0],
  })),
};
const result = (content) =>
  Response.json({ choices: [{ finish_reason: "stop", message: { content } }] });
const complete = {
  finish_reason: "stop",
  message: { content: JSON.stringify(good) },
};
for (const [name, status, config, send] of [
  [
    "conflicting completions",
    502,
    {},
    () => Response.json({ choices: [complete, complete] }),
  ],
  [
    "refusal alongside content",
    502,
    {},
    () =>
      Response.json({
        choices: [
          { ...complete, message: { ...complete.message, refusal: "no" } },
        ],
      }),
  ],
  [
    "tool call alongside content",
    502,
    {},
    () =>
      Response.json({
        choices: [
          { ...complete, message: { ...complete.message, tool_calls: [{}] } },
        ],
      }),
  ],
  [
    "legacy function call",
    502,
    {},
    () =>
      Response.json({
        choices: [
          { ...complete, message: { ...complete.message, function_call: {} } },
        ],
      }),
  ],
  [
    "unfinished completion",
    502,
    {},
    () =>
      Response.json({ choices: [{ ...complete, finish_reason: "length" }] }),
  ],
  ["disabled", 503, { PAUSE_AI: "disabled" }],
  ["no key", 503, { OPENAI_API_KEY: "" }],
  [
    "outage",
    503,
    {},
    () => {
      throw Error("unavailable");
    },
  ],
  ["quota", 429, {}, () => new Response(null, { status: 429 })],
  [
    "timeout",
    504,
    {},
    (_, o) =>
      new Promise((_, reject) =>
        o.signal.addEventListener("abort", () => reject(Error()), {
          once: true,
        }),
      ),
  ],
  ["malformed", 502, {}, () => result("{")],
  ["incomplete", 502, {}, () => result('{"explanations":[]}')],
  [
    "unsafe",
    502,
    {},
    () =>
      result(
        JSON.stringify(good).replace(
          choices[payload.categories[0]][0],
          "Download an attachment",
        ),
      ),
  ],
  [
    "duplicate index",
    502,
    {},
    () =>
      result(
        JSON.stringify(good).replace('"evidenceIndex":1', '"evidenceIndex":0'),
      ),
  ],
  [
    "duplicate key",
    502,
    {},
    () => result('{"explanations":[],' + JSON.stringify(good).slice(1)),
  ],
  ["oversize", 502, {}, () => result("a".repeat(66000))],
])
  test("A2 " + name, { timeout: 2000 }, async () => {
    const hold = setTimeout(() => {}, 1500);
    try {
      const response = await createHandler(
        { ...env, ...config },
        send || (() => assert.fail("no provider permitted")),
        30,
      )(make());
      assert.equal(response.status, status);
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.deepEqual(await response.json(), { status });
    } finally {
      clearTimeout(hold);
    }
  });
test("valid enrichment and cooldown, no private data sent", async () => {
  let outbound;
  const handle = createHandler(env, async (_, o) => {
    outbound = o.body;
    return result(JSON.stringify(good));
  });
  const res = await handle(make());
  assert.equal(res.status, 200);
  assert.doesNotMatch(outbound, /123456|Reply with/i);
  const ai = enrich(original, await res.json());
  for (const k of [
    "state",
    "requestedAction",
    "limitations",
    "nextStep",
    "avoid",
  ])
    assert.deepEqual(ai[k], original[k]);
  assert.equal((await handle(make())).status, 429);
});
test("reject wrong origin, extra text, oversized content and unknown category", async () => {
  const handle = createHandler({}, () => assert.fail());
  assert.equal(
    (await handle(make(payload, "https://untrusted.example"))).status,
    403,
  );
  assert.equal(
    (await handle(make({ ...payload, text: "private" }))).status,
    400,
  );
  assert.equal((await handle(make({ categories: ["free text"] }))).status, 400);
  assert.equal((await handle(make("x".repeat(1100)))).status, 413);
});

const rawRequest = (body, host = "localhost:3000", signal) =>
  new Request(origin + "/api/explain", {
    method: "POST",
    signal,
    headers: {
      origin,
      host,
      "content-type": "application/json",
      "content-length": String(Buffer.byteLength(body)),
    },
    body,
  });
for (const [label, body, host, status] of [
  [
    "duplicate category keys",
    '{"categories":["money"],"categories":["access"]}',
    undefined,
    400,
  ],
  [
    "escaped duplicate names",
    '{"categor\\u0069es":["money"],"categories":["access"]}',
    undefined,
    400,
  ],
  [
    "different destination port",
    JSON.stringify(payload),
    "localhost:3434",
    403,
  ],
  ["different destination name", JSON.stringify(payload), "other.invalid", 403],
]) {
  test("P1 " + label + " rejected before provider", async () => {
    let calls = 0;
    const res = await createHandler(env, async () => {
      calls++;
      return result(JSON.stringify(good));
    })(rawRequest(body, host));
    assert.equal(calls, 0);
    assert.equal(res.status, status);
  });
}
const validOuter = JSON.stringify({ choices: [complete] });
for (const [label, body, mime] of [
  ["duplicate envelope", '{"choices":[],' + validOuter.slice(1)],
  ["error and success", '{"error":{"type":"synthetic"},' + validOuter.slice(1)],
  ["wrong media type", validOuter, "text/html"],
  [
    "wrong author",
    JSON.stringify({
      choices: [
        { ...complete, message: { ...complete.message, role: "user" } },
      ],
    }),
  ],
  [
    "empty refusal",
    JSON.stringify({
      choices: [{ ...complete, message: { ...complete.message, refusal: "" } }],
    }),
  ],
]) {
  test("P1 " + label + " causes closed fallback", async () => {
    const res = await createHandler(
      env,
      async () =>
        new Response(body, {
          headers: { "content-type": mime ?? "application/json" },
        }),
    )(make());
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { status: 502 });
  });
}
test("P1 canceled requests never start a paid call", async () => {
  const ac = new AbortController();
  ac.abort();
  let calls = 0;
  const res = await createHandler(env, async () => {
    calls++;
    return result(JSON.stringify(good));
  })(rawRequest(JSON.stringify(payload), undefined, ac.signal));
  assert.equal(calls, 0);
  assert.equal(res.status, 504);
});
for (const step of ["connection", "stream"]) {
  test("P1 deadline applies to a stalled " + step, async () => {
    let canceled = false;
    const handle = createHandler(
      env,
      async () => {
        if (step === "connection") return new Promise(() => {});
        return new Response(
          new ReadableStream({
            cancel() {
              canceled = true;
            },
          }),
          { headers: { "content-type": "application/json" } },
        );
      },
      40,
    );
    let timer;
    try {
      const res = await Promise.race([
        handle(make()),
        new Promise((_, reject) => {
          timer = setTimeout(
            () => reject(Error("deadline not enforced")),
            1000,
          );
        }),
      ]);
      assert.equal(res.status, 504);
      assert.deepEqual(await res.json(), { status: 504 });
      if (step === "stream") assert.ok(canceled);
    } finally {
      clearTimeout(timer);
    }
  });
}
