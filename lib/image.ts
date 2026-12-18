// Inspect dimensions before allocating a decoded bitmap. Only PNG and JPEG are accepted.
export function dimensions(bytes: Uint8Array, type: string) {
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    type === "image/png" &&
    data.getUint32(0) === 0x89504e47 &&
    data.getUint32(4) === 0x0d0a1a0a &&
    data.getUint32(12) === 0x49484452
  ) {
    return [data.getUint32(16), data.getUint32(20)];
  }
  if (type === "image/jpeg" && data.getUint16(0) === 0xffd8) {
    let i = 2;
    while (i < bytes.length && bytes[i] === 255) {
      while (bytes[i] === 255) i++;
      const marker = bytes[i++];
      if (marker === 0xda || marker === 0xd9) break;
      const size = data.getUint16(i);
      if (size < 2 || size > bytes.length - i) break;
      if ([0xc0, 0xc1, 0xc2].includes(marker) && size >= 8)
        return [data.getUint16(i + 5), data.getUint16(i + 3)];
      i += size;
    }
  }
  throw Error("Invalid image");
}
export async function preflight(file: File) {
  if (!file.size || file.size > 5242880) throw Error("File size");
  const [w, h] = dimensions(
    new Uint8Array(await file.arrayBuffer()),
    file.type,
  );
  if (!w || !h || w * h > 12000000 || Math.max(w, h) > 16000)
    throw Error("Invalid dimensions");
}
