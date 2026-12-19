// These inputs are intentionally small. Reject ambiguous objects, including
// escaped spellings of an earlier key, before applying the boundary's schema.
export function parseUnique(text: string): unknown {
  let parsedKeys = 0;
  const value = JSON.parse(text, (_, item) => {
    if (item && typeof item === "object" && !Array.isArray(item))
      parsedKeys += Object.keys(item).length;
    return item;
  });
  // Count property tokens only after validating JSON syntax. Skip quoted values
  // in their entirety so key-like strings inside an explanation do not count.
  let wireKeys = 0;
  for (const token of text.matchAll(/"(?:[^"\\]|\\.)*"\s*(:)?/g))
    if (token[1]) wireKeys++;
  if (parsedKeys !== wireKeys) throw Error("Ambiguous JSON");
  return value;
}

export async function readJSON(
  input: Request | Response,
  limit: number,
  signal: AbortSignal,
) {
  const reader = input.body?.getReader();
  if (!reader) throw Error("Missing body");
  const cancel = () => {
    void reader.cancel().catch(() => {});
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    if (
      !/^application\/json(?:\s*;|$)/i.test(
        input.headers.get("content-type") || "",
      )
    )
      throw Error("Unexpected response type");
    if (Number(input.headers.get("content-length")) > limit)
      throw RangeError("Too large");
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "",
      size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw RangeError("Too large");
      text += decoder.decode(value, { stream: true });
    }
    return parseUnique(text + decoder.decode());
  } catch (error) {
    cancel();
    throw error;
  } finally {
    signal.removeEventListener("abort", cancel);
    reader.releaseLock();
  }
}
