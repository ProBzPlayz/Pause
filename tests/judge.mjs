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
