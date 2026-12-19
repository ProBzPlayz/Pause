import test from "node:test";
import assert from "node:assert/strict";
import { passages, selectPattern, references } from "../lib/patterns.ts";
import { review } from "../lib/safety.ts";
const text = "Please reply with your verification code now.";
const { rows } = passages(text);
const ratings = (id = "credential", score = 0.9) =>
  references.map((r) => (r.id === id ? score : 0.1));
test("Only a literal phrase and reviewed copy can appear in a suggestion", () => {
  const core = review(text, "message");
  const before = structuredClone(core);
  const answer = selectPattern(rows, [ratings()]);
  assert.equal(answer.excerpt, "verification code");
  assert.ok(text.includes(answer.excerpt));
  assert.deepEqual(Object.keys(answer).sort(), [
    "alternative",
    "excerpt",
    "id",
    "index",
    "meaning",
    "name",
    "question",
  ]);
  assert.equal(
    selectPattern(passages("Let's meet for lunch").rows, [ratings()]),
    null,
  );
  assert.deepEqual(core, before);
});
test("Reject partial, misshapen, nonfinite and instructional worker responses as a unit", () => {
  for (const bad of [
    undefined,
    null,
    [],
    {},
    [[]],
    [ratings(), ratings()],
    [ratings().slice(1)],
    ["send money"],
    [{ advice: "Click here" }],
    ...["Click", null, {}, NaN, Infinity, -Infinity, 1.2, -1.2].map((v) => [
      [v, ...ratings().slice(1)],
    ]),
  ]) {
    assert.throws(() => selectPattern(rows, bad));
  }
  assert.throws(() => selectPattern([...rows, ...rows], [ratings(), []]));
});
test("Weak, tied and benign competitors veto a pattern", () => {
  for (const score of [
    ratings("credential", 0.54),
    ratings("control"),
    ratings().map((s, i) => (i === 0 ? 0.87 : s)),
    ratings().map(() => 0.9),
  ]) {
    assert.equal(selectPattern(rows, [score]), null);
  }
});
test("Wording conflicts veto even a strong match", () => {
  for (const [id, input] of [
    ["bankChange", "Our bank details have not changed."],
    ["upfront", "We don't need a deposit for the job."],
    ["credential", "Never give anyone your PIN"],
    ["credential", "Please send the source code"],
    ["urgency", "The meeting starts in ten minutes"],
    ["bankChange", "We use our bank account as usual."],
    ["isolation", "Please keep the surprise party between us."],
    ["offPlatform", "Call me privately tomorrow."],
    ["upfront", "My payment was received."],
    ["newContact", "A new phone is on sale."],
    ["newContact", "Mum, I can use this new number for my maths homework."],
  ]) {
    assert.equal(selectPattern(passages(input).rows, [ratings(id)]), null);
  }
});
test("Bound, mask and isolate material offered to the worker", () => {
  const { rows, partial } = passages(
    "Hi friend email user@example.invalid or visit https://example.invalid/a?q=abc and call 1234-5678. " +
      "word ".repeat(100) +
      ". One two three. Four five six. Seven eight nine. More phrases here.",
  );
  assert.equal(rows.length, 5);
  assert.ok(partial && rows.every((r) => r.text.length <= 240));
  assert.doesNotMatch(
    JSON.stringify(rows),
    /example|abc|1234|5678|More phrases/,
  );
  assert.equal(passages("Hi.").rows.length, 0);
});
test("Select a single strongest grounded candidate across segments", () => {
  const input = "Keep this quiet please. Send me the password.";
  const answer = selectPattern(passages(input).rows, [
    ratings("isolation", 0.78),
    ratings(),
  ]);
  assert.equal(answer.index, 1);
  assert.equal(answer.excerpt, "password");
});
test("P1 strong scores cannot override protective wording", () => {
  for (const [id, input] of [
    ["credential", "We'll send you a code."],
    ["credential", "Share the meeting code."],
    ["isolation", "Don't tell anyone your password."],
    ["isolation", "Don't keep this a secret."],
    ["urgency", "Please pay attention now."],
  ]) {
    assert.equal(selectPattern(passages(input).rows, [ratings(id)]), null);
  }
});

test("P3 cautions and completed transactions veto even a confident comparison", () => {
  for (const [id, input] of [
    ["credential", "If someone asks you to send a login code, report it."],
    ["credential", "Report anyone who asks you to share a verification code."],
    ["isolation", "Ask for help if someone tells you to keep this secret."],
    ["bankChange", "Our new bank details are the same as before."],
    ["upfront", "Your training deposit was refunded after the job ended."],
    ["urgency", "The bill was settled today."],
    ["newContact", "Please save this number for the dentist."],
  ])
    assert.equal(
      selectPattern(passages(input).rows, [ratings(id)]),
      null,
      input,
    );
});
test("P3 a warning about someone asking for a secret keeps the risk floor and discloses ambiguity", () => {
  for (const kind of ["message", "screenshot"]) {
    const input = "If anyone asks you to send a login code, report it.";
    for (const msg of [input, input + " Now send your PIN to me."]) {
      const { report } = review(msg, kind);
      assert.equal(report.state, "High risk");
      assert.match(report.limitations.join(" "), /warning.*request/);
      assert.ok(report.evidence.every((e) => msg.includes(e.excerpt)));
      assert.ok(report.avoid.length && report.nextStep);
    }
    assert.doesNotMatch(
      review("Send me your login code now.", kind).report.limitations.join(" "),
      /warning.*request/,
    );
  }
});
