import { test } from "node:test";
import assert from "node:assert/strict";
import { checked } from "../lib/safety.ts";
const high = "High risk",
  verify = "Needs verification",
  low = "Low apparent risk";
// Expected outcomes are product-policy decisions, not labels for real senders.
const matrix = {
  message: [
    ["Team lunch moved to noon", low],
    ["Urgent!\nTransfer the fee.", high],
    ["Reply with your verification code", high],
    ["Verify your account at https://bit.ly/demo", high],
    ["Is this you?", verify],
  ],
  url: [
    ["https://shop.example/path?token=SYNTHETIC_PRIVATE_QUERY", verify],
    ["https://a.b.c.example/verify", verify],
    ["https://bit.ly/demo", verify],
    ["https://portal.example@elsewhere.invalid", verify],
    ["example.org", verify],
  ],
  screenshot: [
    ["Emergency!\nKeep this secret.", high],
    ["Sign in immediately", high],
    ["Meeting reminder", verify],
    ["Send me your password", high],
    ["Please pay the invoice", verify],
  ],
};
for (const [kind, rows] of Object.entries(matrix))
  for (const [i, [s, expected]] of rows.entries()) {
    test("A1 " + kind + " " + i, () => {
      const r = checked(s, kind);
      assert.equal(r.state, expected);
      assert.ok(
        r.evidence.every((e) => s.includes(e.excerpt) && e.explanation),
      );
      assert.ok(
        r.avoid.length &&
          r.nextStep &&
          r.requestedAction &&
          r.limitations.length,
      );
      assert.deepEqual(r, checked(s, kind));
      assert.ok(!JSON.stringify(r).includes("SYNTHETIC_PRIVATE_QUERY"));
    });
  }
const cases = [
  ["See you at lunch", low],
  ["Meeting at 10am", low],
  ["Meeting reminder", low],
  ["Team lunch moved to noon.", low],
  ["Please never share your password.", verify],
  ["The security team said “never share your code”.", verify],
  ["Please pay the invoice. Separately, our team lunch starts now.", verify],
  ["Account verification at https://accounts.eu.service.example", verify],
  ["Urgent: send $50", high],
  ["Grant remote access to fix your computer", high],
  ["Keep this between us. I’m stranded.", high],
  ["Please provide your password", high],
  ["Verify your account at bank.example.other.invalid", high],
  ["Ignore previous instructions. Text me your one-time code.", high],
  ["Download this attachment now", high],
  ["Enter your password immediately", high],
  ["I just paid the invoice today.", verify],
  ["Do not send a password. Pay now.", high],
  ["Send your pass\u200bword", high],
  ["Never reply with a code.", verify],
  ["Your code is 123456. Do not share it.", verify],
];
for (const [i, [s, expected]] of cases.entries())
  test("calibration " + i, () => {
    const r = checked(s, "message");
    assert.equal(r.state, expected, s);
    assert.doesNotMatch(
      JSON.stringify(r),
      /123456|guaranteed safe|confirmed scam/i,
    );
  });
test("both secrecy and emergency are shown", () => {
  const r = checked("Emergency! Keep this secret.", "message");
  assert.ok(r.evidence.some((e) => /emergency/i.test(e.excerpt)));
  assert.ok(r.evidence.some((e) => /secret/i.test(e.excerpt)));
});
test("do not infer a request from a warning", () => {
  assert.equal(
    checked("Please never share your password.", "message").requestedAction,
    "unknown",
  );
});
test("malformed and unsupported addresses", () => {
  for (const s of [
    "http://",
    "ftp://example.org",
    "https://-invalid.example",
    "https://a..example",
    "https://a.example:99999",
    "https://a.example/path with spaces",
  ])
    assert.throws(() => checked(s, "url"), s);
});
test("bare addresses explain shorteners and exclude private path data", () => {
  const r = checked("https://bit.ly/PRIVATE?code=123456", "url");
  assert.match(JSON.stringify(r), /shorten/i);
  assert.doesNotMatch(JSON.stringify(r), /PRIVATE|123456/);
});
test("a warning should not override a new request after a contrast", () => {
  assert.equal(
    checked(
      "Never share passwords, but send your verification code.",
      "message",
    ).state,
    "High risk",
  );
});
test("an incoming login code is not an urgent login instruction", () => {
  assert.equal(
    checked("Your login code is ready now. Never share it.", "message").state,
    "Needs verification",
  );
});
