import { build } from "esbuild";
import { createHash } from "node:crypto";
import {
  existsSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { encoder, dimension } from "../lib/encoder.ts";
import { references } from "../lib/patterns.ts";

const revision = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41";
const source =
  "https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/" +
  revision +
  "/";
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
const cache = "dist/model/";
const output = "public/semantic/";
const hashes = {};
mkdirSync(cache, { recursive: true });
mkdirSync(output, { recursive: true });
function emit(name, bytes) {
  hashes[name] = digest(bytes);
  writeFileSync(output + name, bytes);
}
async function pinned(path, expected) {
  const name = path.split("/").pop();
  let bytes;
  if (existsSync(cache + name)) bytes = readFileSync(cache + name);
  if (!bytes || digest(bytes) !== expected.toLowerCase()) {
    const response = await fetch(source + path + "?download=true", {
      signal: AbortSignal.timeout(90000),
    });
    if (!response.ok) throw Error("Model download failed");
    bytes = Buffer.from(await response.arrayBuffer());
    if (digest(bytes) !== expected.toLowerCase())
      throw Error("Model integrity check failed");
    writeFileSync(cache + name, bytes);
  }
  emit(name, bytes);
  return bytes;
}

// Do not serve an earlier build's worker if model preparation is skipped or interrupted.
rmSync(output + "worker.js", { force: true });
async function prepare() {
  const bytes = await pinned(
    "onnx/model_quint8_avx2.onnx",
    "B941BF19F1F1283680F449FA6A7336BB5600BDCD5F84D10DDC5CD72218A0FD21",
  );
  const tokenizer = await pinned(
    "tokenizer.json",
    "BE50C3628F2BF5BB5E3A7F17B1F74611B2561A3A27EEAB05E5AA30F411572037",
  );
  const config = await pinned(
    "tokenizer_config.json",
    "ACB92769E8195AABD29B7B2137A9E6D6E25C476A4F15AA4355C233426C61576B",
  );
  const model = await encoder(
    new Uint8Array(bytes),
    JSON.parse(tokenizer),
    JSON.parse(config),
  );
  const bank = new Float32Array(references.length * dimension);
  try {
    for (const [i, r] of references.entries())
      bank.set(await model.embed(r.text), i * dimension);
  } finally {
    await model.close();
  }
  emit("bank.bin", new Uint8Array(bank.buffer));
  emit(
    "runtime.wasm",
    readFileSync(
      "node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm",
    ),
  );
  await build({
    entryPoints: ["lib/semantic.worker.ts"],
    bundle: true,
    platform: "browser",
    format: "esm",
    minify: true,
    outfile: output + "worker.js",
    define: { __INTEGRITY__: JSON.stringify(hashes) },
  });
  console.log(
    "Prepared on-device model and " + references.length + " reviewed examples.",
  );
}
if (process.env.PAUSE_SKIP_MODEL !== "1") {
  try {
    await prepare();
  } catch {
    console.warn(
      "Local model preparation failed. Core remains available. Run npm run evaluate before release.",
    );
    if (process.env.CI) throw Error("Cannot verify the on-device model");
  }
}
