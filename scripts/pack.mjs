import { build } from "esbuild";
import {
  copyFileSync as copy,
  cpSync,
  readFileSync,
  writeFileSync as write,
  readdirSync,
  mkdirSync,
  mkdtempSync,
} from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const read = (file) => readFileSync(file, "utf8");
const id = read(".next/BUILD_ID").trim();
if (!/^[\w-]+$/.test(id)) throw Error("Invalid build id");
mkdirSync("dist", { recursive: true });
const dir = mkdtempSync("dist/preview-");
const site = join(dir, "site");
const include = (path) => !path.endsWith(".map");
cpSync(".next/static", join(site, "_next/static"), {
  recursive: true,
  filter: include,
});
cpSync("public/ocr", join(site, "ocr"), { recursive: true });
copy(".next/server/app/index.html", join(site, "index.html"));
copy("app/icon.svg", join(site, "icon.svg"));
const assets = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) =>
    join(f.parentPath, f.name)
      .slice(site.length + 1)
      .replaceAll("\\", "/"),
  );
write(join(dir, "files.json"), JSON.stringify(assets.sort()));
await build({
  entryPoints: ["scripts/serve.mjs"],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node24",
  outfile: join(dir, "start.mjs"),
});
copy("LICENSE", join(dir, "LICENSE"));
const texts = [
  "next/license.md",
  "react/LICENSE",
  "react-dom/LICENSE",
  "scheduler/LICENSE",
  "zod/LICENSE",
  "@fontsource-variable/manrope/LICENSE",
  "@fontsource-variable/newsreader/LICENSE",
  "tesseract.js/LICENSE.md",
  "tesseract.js-core/LICENSE",
  "tesseract.js/dist/worker.min.js.LICENSE.txt",
].map((path) => path + "\n" + read("node_modules/" + path));
texts.push(
  "English trained data from @tesseract.js-data/eng (MIT package), generated from Tesseract English language data. See https://github.com/tesseract-ocr/tessdata_best and the Apache 2.0 text above.",
);
write(join(dir, "NOTICES.txt"), texts.join("\n\n"));
write(join(dir, "START-HERE.txt"), read("scripts/quickstart.txt"));
write(
  join(dir, "revision.txt"),
  (process.env.PAUSE_REVISION ||
    execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim()) +
    "\nBuild " +
    id +
    "\n",
);
console.log("Packaged " + dir);
write("dist/latest.txt", dir);
