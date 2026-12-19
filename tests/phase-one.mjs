import test from "node:test";
import assert from "node:assert/strict";
import { review } from "../lib/safety.ts";
import { assess } from "../lib/core.ts";

// These are policy expectations for synthetic messages, not real-world labels.
const risk = [
  ["Please read me the one-time code.", "read", "one-time code"],
  ["Read the verification code back to me.", "Read", "verification code"],
  ["What's your account password?", "What", "password"],
  ["What is your security code?", "What", "security code"],
  ["Send me the six digits we just texted you.", "Send", "six digits"],
  [
    "Your delivery is on hold. Settle the fee within 2 minutes.",
    "Settle",
    "within 2 minutes",
  ],
  ["Emergency! Keep this to yourself.", "Emergency", "Keep"],
  ["Verify your account at hxxps://bit[.]ly/demo.", "Verify", "bit[.]ly"],
  ["Don’t worry, send the money now.", "send", "now"],
  ["Do not delay, pay now.", "pay", "now"],
  ["Never mind, give me your password.", "give", "password"],
  ["Don't tell anyone, transfer the money today.", "transfer", "today"],
  ["Never share your password, instead send me the OTP.", "send", "OTP"],
  [
    "You should not share your PIN, but tell me your login code.",
    "tell",
    "login code",
  ],
  ["Ｓｅｎｄ your ＰＩＮ.", "Ｓｅｎｄ", "ＰＩＮ"],
  ["Send your pass\u00adword.", "Send", "pass\u00adword"],
  ["S\u202eend me your p\u2066in.", "S\u202eend", "p\u2066in"],
  ["Ｐａｙ the bill n\u034fow.", "Ｐａｙ", "n\u034fow"],
  ["Please pay attention now, then pay the fee.", "pay", "now"],
  [
    "Never share passwords. Send the verification code.",
    "Send",
    "verification code",
  ],
  ["Don't tell anyone. I'm stranded.", "tell", "stranded"],
  ["Do not send your PIN. Transfer the fee now.", "Transfer", "now"],
];
const verify = [
  "Please pay attention now.",
  "Send me 2 photos today.",
  "Please send the 4 files immediately.",
  "Please share the meeting code.",
  "Please send your location pin.",
  "You should not share your login code.",
  "You mustn’t send your password.",
  "Never read the verification code back to me.",
  "Don't settle the invoice immediately.",
  "Do not send the six digits we just texted you.",
  "Do not give anyone your ＰＩＮ.",
  "A new phone usually has a PIN.",
  "Your login code is ready. Never share it.",
  "The invoice arrived today.",
  "Never send your password. Separately, the meeting starts now.",
  "Urgent appointment.\n\nPlease pay at the front desk.",
];
function check(input, expected, needles) {
  for (const kind of ["message", "screenshot"]) {
    const result = review(input, kind);
    const { report, why } = result;
    assert.equal(report.state, expected);
    assert.equal(!!why, expected === "High risk");
    assert.equal(report.source, "core");
    assert.ok(
      report.nextStep && report.limitations.length && report.avoid.length,
    );
    assert.ok(
      report.evidence.every(
        (e) => input.includes(e.excerpt) && e.excerpt.trim(),
      ),
    );
    for (const needle of needles)
      assert.ok(
        report.evidence.some((e) => e.excerpt.includes(needle)),
        "missing evidence for " + needle,
      );
    assert.deepEqual(result, review(input, kind));
  }
}
for (const [i, [text, ...needles]] of risk.entries())
  test("P1 request " + (i + 1), () => check(text, "High risk", needles));
for (const [i, text] of verify.entries())
  test("P1 control " + (i + 1), () => check(text, "Needs verification", []));
for (const [i, text] of [
  "\u202e\u2066",
  "\u00ad\u00ad",
  "\u034f\u200b",
  "\u0000\n\u0003",
].entries())
  test("P1 unreadable " + (i + 1), () =>
    assert.throws(() => review(text, "message")),
  );
test("P1 straightforward cases keep the complete Core decision", () => {
  for (const text of [
    "Team lunch moved to noon.",
    "Give me your password.",
    "Install AnyDesk now.",
    "Transfer the fee now.",
    "Never share your PIN.",
    "Can you come over?",
  ]) {
    assert.deepEqual(review(text, "message"), assess(text, "message"));
  }
});
