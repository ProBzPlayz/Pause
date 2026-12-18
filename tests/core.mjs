import test from "node:test";
import assert from "node:assert/strict";
import { checked, enrich } from "../lib/safety.ts";
for (const [input, expected] of [
  ["Transfer the fee in ten minutes.", "High risk"],
  ["Sign in immediately", "High risk"],
  ["I'm stranded. Keep this between us.", "High risk"],
  ["Verify your account at bit.ly/demo", "High risk"],
  ["Reply with your login code", "High risk"],
  ["Never share your code", "Needs verification"],
  ["Team lunch moved to noon", "Low apparent risk"],
  ["Hello", "Needs verification"],
])
  test(input, () => assert.equal(checked(input, "message").state, expected));
test("reject unsafe, missing and malformed enrichment", () => {
  const r = checked("Pay now", "message");
  for (const value of [
    null,
    {},
    { explanations: [] },
    {
      explanations: r.evidence.map((_, i) => ({
        evidenceIndex: i,
        text: "Send money",
      })),
    },
  ])
    assert.throws(() => enrich(r, value));
  assert.deepEqual(r, checked("Pay now", "message"));
});

test("invalid standalone URL and empty input fail closed", () => {
  for (const s of ["http://", "   "]) assert.throws(() => checked(s, "url"));
});
test("partial screenshot never earns routine status", () => {
  assert.equal(
    checked("Meeting reminder", "screenshot").state,
    "Needs verification",
  );
});
test("accepted enrichment preserves guidance", () => {
  const r = checked("Pay", "message");
  const e = enrich(r, {
    explanations: [
      { evidenceIndex: 0, text: "A payment could be difficult to reverse." },
    ],
  });
  assert.equal(e.source, "core_with_ai");
  assert.equal(e.state, r.state);
  assert.equal(e.nextStep, r.nextStep);
  assert.deepEqual(e.avoid, r.avoid);
});
test("a secrecy cue cannot suppress a payment warning", () => {
  assert.equal(
    checked("Do not tell anyone. Transfer money immediately.", "message").state,
    "High risk",
  );
});
