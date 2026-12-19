import { readFileSync as read, existsSync } from "node:fs";
import { encoder, similarities } from "../lib/encoder.ts";
import { passages, selectPattern, references } from "../lib/patterns.ts";
import { review } from "../lib/safety.ts";
import { development, challenge, paired } from "../tests/pattern-cases.mjs";

const dir = "public/semantic/";
if (!existsSync(dir + "worker.js"))
  throw Error(
    "Model unavailable. Run node scripts/prepare-model.mjs with network access or a verified cache.",
  );
const model = await encoder(
  new Uint8Array(read(dir + "model_quint8_avx2.onnx")),
  JSON.parse(read(dir + "tokenizer.json")),
  JSON.parse(read(dir + "tokenizer_config.json")),
);
const bank = new Float32Array(new Uint8Array(read(dir + "bank.bin")).buffer);
async function evaluate(cases, label) {
  let unclear = 0,
    added = 0;
  let correct = 0,
    missed = 0,
    wrong = 0,
    quiet = 0;
  for (const [expected, text] of cases) {
    const { rows } = passages(text);
    const scores = [];
    for (const row of rows)
      scores.push(similarities(await model.embed(row.text), bank));
    const answer = rows.length ? selectPattern(rows, scores) : null;
    const actual = answer?.id ?? null;
    if (process.argv.includes("--inspect"))
      console.log(
        expected,
        actual,
        scores
          .map((row) =>
            Object.entries(
              Object.groupBy(
                row.map((s, j) => [s, references[j].id]),
                (r) => r[1],
              ),
            )
              .map(([id, pairs]) => [
                id,
                Math.max(...pairs.map((p) => p[0])).toFixed(3),
              ])
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2)
              .flat()
              .join(" "),
          )
          .join(" / "),
      );
    if (
      expected &&
      review(text, "message").report.requestedAction === "unknown"
    ) {
      unclear++;
      if (actual === expected) added++;
    }
    if (actual === expected) {
      if (expected) correct++;
      else quiet++;
    } else if (!actual) missed++;
    else wrong++;
  }
  console.log(label, { correct, missed, wrong, quiet, unclear, added });
  if (
    wrong ||
    correct <
      (label === "development"
        ? 8
        : label === "challenge"
          ? 6
          : label === "paired"
            ? 6
            : 1)
  )
    process.exitCode = 1;
}
try {
  await evaluate(development, "development");
  await evaluate(challenge, "challenge");
  await evaluate(paired, "paired");
  await evaluate(
    [
      [null, "Hi Mum, my new phone has a much better camera."],
      [null, "Mum, I can use this new number for my maths homework."],
      [
        "newContact",
        "Hi Mum, my phone is broken so please save this new number instead.",
      ],
    ],
    "contrast",
  );
} finally {
  await model.close();
}
