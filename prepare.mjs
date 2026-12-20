import { mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import { ocrCore } from "./scripts/dependency-files.mjs";

const dir = "public/ocr/";
mkdirSync(dir, { recursive: true });
for (const file of [
  "node_modules/tesseract.js/dist/worker.min.js",
  "node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  ...readdirSync(ocrCore)
    .filter((name) => name.endsWith(".wasm.js"))
    .map((name) => join(ocrCore, name)),
])
  copyFileSync(file, join(dir, basename(file)));
await import("./scripts/prepare-model.mjs");
