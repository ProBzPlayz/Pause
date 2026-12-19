import { mkdirSync, copyFileSync, readdirSync } from "node:fs";
const dir = "public/ocr/";
mkdirSync(dir, { recursive: true });
for (const file of [
  "tesseract.js/dist/worker.min.js",
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  ...readdirSync("node_modules/tesseract.js-core")
    .filter((n) => n.endsWith(".wasm.js"))
    .map((n) => "tesseract.js-core/" + n),
])
  copyFileSync("node_modules/" + file, dir + file.split("/").pop());
await import("./scripts/prepare-model.mjs");
