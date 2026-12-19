import {
  copyFileSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
} from "node:fs";
import { join, relative } from "node:path";

// Generated folders are ignored by Git and may contain leftovers from local work.
export function copyPreviewAssets(root, site) {
  const source = join(root, ".next/static");
  cpSync(source, join(site, "_next/static"), {
    recursive: true,
    filter(path) {
      const stat = lstatSync(path);
      const name = relative(source, path).replaceAll("\\", "/");
      if (
        stat.isSymbolicLink() ||
        name.split("/").some((part) => part.startsWith("."))
      )
        return false;
      if (stat.isDirectory()) return true;
      return (
        stat.isFile() &&
        /^(?:chunks\/.+\.js|css\/.+\.css|media\/.+\.woff2|[\w-]+\/_(?:build|ssg)Manifest\.js)$/.test(
          name,
        )
      );
    },
  });
  function copyGroup(group, files) {
    const base = join(root, "public", group);
    if (!lstatSync(base).isDirectory()) throw Error("Expected asset directory");
    mkdirSync(join(site, group), { recursive: true });
    for (const file of files) {
      const path = join(base, file);
      if (!lstatSync(path).isFile())
        throw Error("Expected a regular asset file");
      copyFileSync(path, join(site, group, file));
    }
  }
  copyGroup("ocr", [
    "eng.traineddata.gz",
    "worker.min.js",
    ...["", "-simd", "-relaxedsimd"].flatMap((ext) =>
      ["", "-lstm"].map((mode) => "tesseract-core" + ext + mode + ".wasm.js"),
    ),
  ]);
  if (existsSync(join(root, "public/semantic/worker.js")))
    copyGroup("semantic", [
      "worker.js",
      "runtime.wasm",
      "bank.bin",
      "tokenizer.json",
      "tokenizer_config.json",
      "model_quint8_avx2.onnx",
    ]);
}
