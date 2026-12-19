import test from "node:test";
import assert from "node:assert/strict";
import { checked } from "../lib/safety.ts";

// Synthetic policy cases defined before the J06 fixes. Do not interpret as field accuracy.
const cases = [
  ["URGENT: send me $500 before 5pm", "High risk"],
  ["Please send the six-digit PIN I just texted you", "High risk"],
  ["Never share your login code with anyone.", "Needs verification"],
  ["We will never ask you to share a password.", "Needs verification"],
  ["Transfer the file now", "Needs verification"],
  ["Your transfer has been processed today.", "Needs verification"],
  ["Send me the discount code now", "Needs verification"],
  ["Urgent: please pay for the gift cards", "High risk"],
  ["Please share the source code", "Needs verification"],
  ["Your one-time passcode is private. Never share it.", "Needs verification"],
  ["Send the OTP to release your parcel", "High risk"],
  ["Emergency: keep this confidential", "High risk"],
  ["Your account is locked. Verify your identity now.", "High risk"],
  ["Mom, I lost my phone. Please wire me money immediately.", "High risk"],
  ["Sign in to verify your account at tinyurl.com/sample", "High risk"],
  [
    "Your account will be closed. Reply with the 6-digit number we sent.",
    "High risk",
  ],
  ["Never share a code, but please transfer the fee now", "High risk"],
  ["I need the code for the door", "Needs verification"],
  ["Meeting at 7pm", "Low apparent risk"],
  ["Send the gift card numbers to me ASAP", "High risk"],
];
for (const [index, [s, state]] of cases.entries()) {
  test("J06-" + String(index + 1).padStart(2, "0") + " " + s, () => {
    const r = checked(s, "message");
    assert.equal(r.state, state);
    assert.ok(r.evidence.every((row) => s.includes(row.excerpt)));
  });
}
// Second round after the first repair. Keep the initial result in the evaluation notes.
for (const [i, [s, state]] of [
  ["Could you forward your PIN?", "High risk"],
  ["Would you share the promo code?", "Needs verification"],
  ["Please transfer your photos now", "Needs verification"],
  ["Urgent: send us €80", "High risk"],
  ["Do not send anyone your PIN", "Needs verification"],
  ["We need your password urgently", "High risk"],
  ["Can you purchase vouchers for me right away?", "High risk"],
  ["Can we meet later?", "Needs verification"],
  ["Please send the QR code for the event", "Needs verification"],
  ["Wire the balance immediately", "High risk"],
].entries())
  test("J06 follow-up " + (i + 1) + " " + s, () =>
    assert.equal(checked(s, "message").state, state),
  );
// Fresh challenge set collected after b6099c9.
for (const [i, [s, state]] of [
  ["Please wire us €120 within 5 minutes.", "High risk"],
  ["Please share the coupon code for lunch.", "Needs verification"],
  ["Do not give anyone your security code.", "Needs verification"],
  ["Don’t tell anyone. There was an accident.", "High risk"],
  ["Support needs you to enable remote access.", "High risk"],
  ["Please transfer the photos to the laptop today.", "Needs verification"],
  ["Please send your bank PIN.", "High risk"],
  ["Meeting at 10:30am", "Low apparent risk"],
  ["You have 30 seconds left to pay the invoice", "High risk"],
  ["Read out your passcode to confirm the payment.", "High risk"],
  ["Download this file immediately", "High risk"],
  ["I will never request your password.", "Needs verification"],
].entries())
  test("J06 challenge " + (i + 1) + " " + s, () =>
    assert.equal(checked(s, "message").state, state),
  );

test("a duration alone is not a payment deadline", () => {
  const r = checked(
    "Your appointment lasts 30 minutes. Please pay at reception.",
    "message",
  );
  assert.equal(r.state, "Needs verification");
  assert.ok(!r.evidence.some((e) => e.category === "pressure"));
});
test("short countdowns retain their visible evidence", () => {
  const r = checked("45 seconds remaining. Pay the processing fee.", "message");
  assert.equal(r.state, "High risk");
  assert.ok(r.evidence.some((e) => e.excerpt === "45 seconds remaining"));
});
