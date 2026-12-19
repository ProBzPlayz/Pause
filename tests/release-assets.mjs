import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  existsSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { copyPreviewAssets } from "../scripts/release-assets.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "pause-pack-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const site = join(root, "out");
  const add = (p) => {
    const f = join(root, p);
    mkdirSync(dirname(f), { recursive: true });
    writeFileSync(f, "synthetic");
  };
  for (const file of [
    "eng.traineddata.gz",
    "worker.min.js",
    "tesseract-core.wasm.js",
    "tesseract-core-lstm.wasm.js",
    "tesseract-core-simd.wasm.js",
    "tesseract-core-simd-lstm.wasm.js",
    "tesseract-core-relaxedsimd.wasm.js",
    "tesseract-core-relaxedsimd-lstm.wasm.js",
  ])
    add("public/ocr/" + file);
  add(".next/static/chunks/app/page.js");
  return {
    add,
    pack: () => copyPreviewAssets(root, site),
    has: (p) => existsSync(join(site, p)),
  };
}
test("preview excludes stray files, hidden paths, source maps and incomplete model cache without a worker", (t) => {
  const { add, pack, has } = fixture(t);
  for (const extra of [
    "public/ocr/debug.txt",
    "public/ocr/private.png",
    "public/semantic/bank.bin",
    ".next/static/chunks/.scratch/private.js",
    ".next/static/chunks/app/page.js.map",
    ".next/static/.env",
  ])
    add(extra);
  pack();
  assert.ok(has("ocr/worker.min.js") && has("_next/static/chunks/app/page.js"));
  for (const file of [
    "ocr/debug.txt",
    "ocr/private.png",
    "semantic",
    "_next/static/chunks/.scratch/private.js",
    "_next/static/chunks/app/page.js.map",
    "_next/static/.env",
  ])
    assert.equal(has(file), false, file);
});
test("a model worker without its required local assets cannot ship", (t) => {
  const { add, pack } = fixture(t);
  add("public/semantic/worker.js");
  assert.throws(pack, { code: "ENOENT" });
});
