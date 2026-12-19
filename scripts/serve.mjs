import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHandler } from "../lib/provider.ts";
import { headers } from "../headers.mjs";

// Bundle this entry point only. No source checkout, arbitrary paths or service credentials in the package.
const port = Number(process.env.PORT || 3434);
const host = "127.0.0.1:" + port;
const origin = "http://" + host;
const handle = createHandler({ ...process.env, APP_ORIGIN: origin });
const assets = new Set(
  JSON.parse(readFileSync(new URL("./files.json", import.meta.url), "utf8")),
);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".gz": "application/gzip",
  ".wasm": "application/wasm",
  ".json": "application/json",
};
const server = createServer(async (req, res) => {
  function finish(status, body = "", type = "text/plain") {
    res.writeHead(status, {
      ...headers,
      "Cache-Control": "no-store",
      "Content-Type": type,
    });
    res.end(body);
  }
  try {
    if (req.headers.host !== host) return finish(403);
    const path = req.url.split("?")[0];
    if (path === "/api/explain") {
      if (req.method !== "POST" || req.headers.origin !== origin)
        return finish(403);
      const size = Number(req.headers["content-length"]);
      if (!size || size > 1024) return finish(413);
      const ac = new AbortController();
      res.on("close", () => ac.abort());
      const response = await handle(
        new Request(origin + path, {
          method: "POST",
          headers: req.headers,
          signal: ac.signal,
          body: req,
          duplex: "half",
        }),
      );
      return finish(response.status, await response.text(), "application/json");
    }
    if (!["GET", "HEAD"].includes(req.method)) return finish(405);
    const name = path === "/" ? "index.html" : path.slice(1);
    if (!assets.has(name)) return finish(404);
    finish(
      200,
      readFileSync(fileURLToPath(new URL("./site/" + name, import.meta.url))),
      types[extname(name)] || "application/octet-stream",
    );
  } catch {
    if (!res.headersSent) finish(500);
  }
});
server.requestTimeout = 12000;
server.listen(port, "127.0.0.1", () => console.log("Pause ready at " + origin));
