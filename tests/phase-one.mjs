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

const followUp = [
  ["I will send your login code.", "Needs verification", "unknown"],
  [
    "We will send you a verification code now.",
    "Needs verification",
    "unknown",
  ],
  [
    "I will send you a code. Now send me your password.",
    "High risk",
    "share a private sign-in detail",
    "password",
  ],
  [
    "Never give me your PIN. What’s your password?",
    "High risk",
    "share a private sign-in detail",
    "password",
  ],
  [
    "Urgent! Send your bank card details.",
    "Needs verification",
    "provide personal information",
    "card details",
  ],
  [
    "Let me control your computer.",
    "High risk",
    "give someone control of your device",
    "control your computer",
  ],
  ["Don't let anyone control your device.", "Needs verification", "unknown"],
  [
    "Please let us control your laptop now.",
    "High risk",
    "give someone control of your device",
    "control your laptop",
  ],
  ["Pay\n\nwithin 5 minutes.", "High risk", "make a payment", "5 minutes"],
  [
    "The lunch starts within 5 minutes.\n\nPlease pay at reception.",
    "Needs verification",
    "make a payment",
  ],
  ["P\u0430y the fee now.", "High risk", "make a payment", "P\u0430y"],
  [
    "Never send your p\u0430ssword.",
    "Needs verification",
    "unknown",
    "p\u0430ssword",
  ],
  [
    "Please pay attention. Then send 3 files now.",
    "Needs verification",
    "unknown",
  ],
  [
    "Send 3 photos and transfer $10 now.",
    "High risk",
    "make a payment",
    "transfer",
  ],
  ["Send me 4 gift cards today.", "High risk", "make a payment"],
  ["Send the 4-digit PIN.", "High risk", "share a private sign-in detail"],
  [
    "Never pay. Settle your invoice now.",
    "High risk",
    "make a payment",
    "Settle",
  ],
  [
    "Pay the bill, but do not send your login code.",
    "Needs verification",
    "make a payment",
  ],
  [
    "Never send me your verification code, instead send me the source code.",
    "Needs verification",
    "unknown",
  ],
  ["\u2066Meeting reminder\u2069", "Needs verification", "unknown"],
];
for (const [i, [text, state, action, needle]] of followUp.entries())
  test("P1 follow-up " + (i + 1), () => {
    check(text, state, needle ? [needle] : []);
    assert.equal(review(text, "message").report.requestedAction, action);
  });

for (const warning of [
  "Don't tell anyone your password.",
  "Don't tell anyone the code.",
  "Tell nobody your PIN",
  "Do not tell anyone your PIN.",
  "No need to pay now.",
  "Don't let us control your computer.",
]) {
  test("P1 scoped warning - " + warning, () =>
    check(warning, "Needs verification", []),
  );
}
test("P1 inserting a formatting mark inside a cue cannot lower the risk", () => {
  for (const [left, right] of [
    ["Send your pa", "ssword."],
    ["P", "ay now."],
    ["Grant rem", "ote access."],
    ["Keep this sec", "ret. Emergency!"],
  ]) {
    for (const mark of [
      "\u00ad",
      "\u200B",
      "\ufeff",
      "\u202e",
      "\u2066",
      "\u034f",
      "\uFE0F",
      "\u0000",
    ]) {
      check(left + mark + right, "High risk", []);
    }
  }
});
test("P1 a report never invents normalized text as evidence", () => {
  const text = "Don’t tell anyone, settle the bill within 2 minutes.";
  const { report } = review(text, "message");
  assert.equal(report.state, "High risk");
  assert.ok(report.evidence.some((e) => e.excerpt === "settle"));
  assert.ok(report.evidence.every((e) => text.includes(e.excerpt)));
});
test("P1 limit before normalization and hidden URL controls", () => {
  for (const text of ["\u00ad".repeat(10001) + "Pay now", "x".repeat(10001)])
    assert.throws(() => review(text, "message"));
  assert.throws(() => review("https://example.inva\u202elid/path", "url"));
});
test("P1 sweep internal positions for invisible formatting in six requests", () => {
  const prompts = [
    ["Send", " me your password."],
    ["Transfer", " the fee immediately."],
    ["Install", " AnyDesk."],
    ["Verify", " your identity now."],
    ["Emergency", "! Keep it secret."],
    ["Provide", " your login code."],
  ];
  const marks = [
    "\u00ad",
    "\u200b",
    "\u202e",
    "\u2066",
    "\u034f",
    "\ufeff",
    "\u0000",
    "\ufe0f",
  ];
  let total = 0;
  for (const [first, tail] of prompts)
    for (const kind of ["message", "screenshot"])
      for (const mark of marks)
        for (let i = 1; i < first.length; i++) {
          const input = first.slice(0, i) + mark + first.slice(i) + tail;
          const { report: r } = review(input, kind);
          assert.equal(r.state, "High risk");
          assert.ok(r.evidence.every((e) => input.includes(e.excerpt)));
          assert.ok(r.nextStep && r.avoid.length && r.limitations.length);
          total++;
        }
  assert.equal(total, 560);
});
