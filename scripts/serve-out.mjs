#!/usr/bin/env node
/**
 * Dependency-free static server for the exported site.
 *
 * Serves `out/` with gzip, immutable caching for hashed assets and a 404 page,
 * so `npm start` and local Lighthouse runs match what a CDN would do.
 *
 * Usage: node scripts/serve-out.mjs [port]
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const outDir = join(root, "out");
const port = Number(process.argv[2] ?? process.env.PORT ?? 3000);

if (!existsSync(join(outDir, "index.html"))) {
  console.error("out/index.html missing — run `npm run build` first");
  process.exit(1);
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const compressible = new Set([".html", ".css", ".js", ".json", ".xml", ".txt", ".svg"]);

createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = join(outDir, urlPath);

  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;

  if (!existsSync(file)) {
    const notFound = join(outDir, "404.html");
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    if (existsSync(notFound)) createReadStream(notFound).pipe(res);
    else res.end("Not found");
    return;
  }

  const ext = extname(file);
  const headers = {
    "content-type": types[ext] ?? "application/octet-stream",
    "cache-control": urlPath.startsWith("/_next/static/")
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, must-revalidate",
  };

  const acceptsGzip = (req.headers["accept-encoding"] ?? "").includes("gzip");

  if (acceptsGzip && compressible.has(ext)) {
    headers["content-encoding"] = "gzip";
    headers["vary"] = "Accept-Encoding";
    res.writeHead(200, headers);
    createReadStream(file).pipe(createGzip({ level: 9 })).pipe(res);
    return;
  }

  headers["content-length"] = String(statSync(file).size);
  res.writeHead(200, headers);
  createReadStream(file).pipe(res);
}).listen(port, "127.0.0.1", () => {
  console.log(`serving out/ on http://127.0.0.1:${port}`);
});
