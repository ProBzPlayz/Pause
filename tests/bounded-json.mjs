import test from "node:test";
import assert from "node:assert/strict";
import { parseUnique, readJSON } from "../lib/bounded-json.ts";
const headers = { "content-type": "application/json; charset=utf-8" };
const signal = new AbortController().signal;
const encode = (s) => new TextEncoder().encode(s);
function stream(chunks, extra = {}) {
  return new Response(
    new ReadableStream({
      start(c) {
        for (const chunk of chunks) c.enqueue(chunk);
        c.close();
      },
    }),
    { headers: { ...headers, ...extra } },
  );
}
test("P1 nested hints inside JSON strings do not count as keys", () => {
  const sample = {
    why: 'Fake key "evidenceIndex": 1 and escaped \\" characters',
    items: [{ name: "one" }, { name: "two" }],
  };
  assert.deepEqual(parseUnique(JSON.stringify(sample)), sample);
  assert.throws(() => parseUnique('{"items":[{"k":true,"\\u006b":false}]}'));
});
test("P1 count the streamed bytes even when the stated size is smaller", async () => {
  const data = encode(JSON.stringify({ title: "é" }));
  const parts = [data.slice(0, -3), data.slice(-3)];
  assert.deepEqual(await readJSON(stream(parts), data.length, signal), {
    title: "é",
  });
  await assert.rejects(
    readJSON(stream(parts, { "content-length": "2" }), data.length - 1, signal),
    RangeError,
  );
  await assert.rejects(
    readJSON(stream([encode("{}")], { "content-length": "500" }), 30, signal),
    RangeError,
  );
});
test("P1 invalid UTF-8 is rejected instead of substituted", async () => {
  await assert.rejects(
    readJSON(stream([new Uint8Array([34, 192, 34])]), 10, signal),
  );
});
test("P1 stop reading a stream as soon as the budget is exceeded", async () => {
  let cancelled = false;
  const r = new Response(
    new ReadableStream({
      start(c) {
        c.enqueue(encode("12345"));
      },
      cancel() {
        cancelled = true;
      },
    }),
    { headers },
  );
  await assert.rejects(readJSON(r, 4, signal), RangeError);
  assert.ok(cancelled);
});
