import * as ort from "onnxruntime-web/wasm";
import { Tokenizer } from "@huggingface/tokenizers";

export const dimension = 384;
export async function encoder(
  bytes: Uint8Array,
  tokenizer: object,
  config: object,
  runtime?: ArrayBuffer,
) {
  ort.env.wasm.numThreads = 1;
  if (runtime) ort.env.wasm.wasmBinary = runtime;
  const tokenizerImpl = new Tokenizer(tokenizer, config);
  const session = await ort.InferenceSession.create(bytes, {
    executionProviders: ["wasm"],
  });
  async function embed(text: string) {
    const { ids } = tokenizerImpl.encode(text);
    if (ids.length > 96) throw Error("Long input");
    const tensor = (values: number[]) =>
      new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [
        1,
        ids.length,
      ]);
    const result = await session.run({
      input_ids: tensor(ids),
      attention_mask: tensor(ids.map(() => 1)),
      token_type_ids: tensor(ids.map(() => 0)),
    });
    const hidden = result.last_hidden_state;
    if (
      hidden.dims.length !== 3 ||
      hidden.dims[0] !== 1 ||
      hidden.dims[1] !== ids.length ||
      hidden.dims[2] !== dimension ||
      hidden.type !== "float32" ||
      hidden.data.length !== ids.length * dimension
    )
      throw Error("Unexpected model output");
    const pooled = new Float32Array(dimension);
    for (let j = 0; j < hidden.data.length; j++)
      pooled[j % dimension] += Number(hidden.data[j]);
    const norm = Math.hypot(...pooled);
    if (!(norm > 0) || !Number.isFinite(norm)) throw Error("Invalid embedding");
    return pooled.map((x) => x / norm);
  }
  return { embed, close: () => session.release() };
}

export function similarities(vector: Float32Array, bank: Float32Array) {
  if (vector.length !== dimension || bank.length % dimension !== 0)
    throw Error("Shape mismatch");
  return Array.from({ length: bank.length / dimension }, (_, i) =>
    vector.reduce((sum, n, j) => sum + n * bank[i * dimension + j], 0),
  );
}
