import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// Resolve from the package that declares the dependency. pnpm may give each
// consumer its own installation, with no top-level dependency directory.
export function dependencyDir(consumer, dependency) {
  const require = createRequire(import.meta.resolve(consumer));
  return dirname(require.resolve(dependency + "/package.json"));
}

export const ocrCore = dependencyDir("tesseract.js", "tesseract.js-core");

export function noticePath(file) {
  if (file === "tesseract.js-core/LICENSE") return join(ocrCore, "LICENSE");
  if (file === "scheduler/LICENSE")
    return join(dependencyDir("react-dom", "scheduler"), "LICENSE");
  return join("node_modules", file);
}
