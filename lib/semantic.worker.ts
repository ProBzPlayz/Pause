import { encoder, similarities } from "./encoder.ts";

declare const __INTEGRITY__: Record<string, string>;
async function asset(name: string) {
  const response = await fetch(new URL(name, self.location.href), {
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
  });
  if (!response.ok) throw Error("Local asset unavailable");
  const bytes = await response.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  if (
    Array.from(new Uint8Array(hash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("") !== __INTEGRITY__[name]
  )
    throw Error("Local asset mismatch");
  return bytes;
}
const json = async (name: string) =>
  JSON.parse(new TextDecoder().decode(await asset(name)));

self.onmessage = async ({ data }) => {
  try {
    if (
      !Array.isArray(data) ||
      data.length < 1 ||
      data.length > 5 ||
      data.some((s) => typeof s !== "string" || s.length > 240)
    )
      throw Error("Invalid passages");
    const [bytes, tokens, config, bankBytes, runtime] = await Promise.all([
      asset("model_quint8_avx2.onnx"),
      json("tokenizer.json"),
      json("tokenizer_config.json"),
      asset("bank.bin"),
      asset("runtime.wasm"),
    ]);
    const bank = new Float32Array(bankBytes);
    const model = await encoder(new Uint8Array(bytes), tokens, config, runtime);
    try {
      const scores = [];
      for (const text of data)
        scores.push(similarities(await model.embed(text), bank));
      self.postMessage(scores);
    } finally {
      await model.close();
    }
  } catch {
    self.postMessage(null);
  }
};
