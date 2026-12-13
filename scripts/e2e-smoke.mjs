#!/usr/bin/env node
/**
 * End-to-end smoke test against the exported site.
 *
 * Serves `out/` with a dependency-free static server, then drives a real Chrome
 * through the critical paths: list → search → filter → detail → 404 → sitemap.
 *
 * Usage: node scripts/e2e-smoke.mjs   (requires `npm run build` first)
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "out");
const PORT = Number(process.env.SMOKE_PORT ?? 4173);
const BASE = `http://127.0.0.1:${PORT}`;

if (!existsSync(path.join(outDir, "index.html"))) {
  console.error("out/index.html missing — run `npm run build` first");
  process.exit(1);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url ?? "/").split("?")[0]);
  let file = path.join(outDir, url);

  if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!existsSync(file) && existsSync(`${file}.html`)) file = `${file}.html`;

  if (!existsSync(file)) {
    const notFound = path.join(outDir, "404.html");
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    if (existsSync(notFound)) createReadStream(notFound).pipe(res);
    else res.end("not found");
    return;
  }

  res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
});

await new Promise((resolve) => server.listen(PORT, "127.0.0.1", resolve));

const browser = await chromium.launch({ channel: process.env.SMOKE_CHANNEL ?? "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

const failures = [];
const check = (name, condition, detail = "") => {
  if (condition) {
    console.log(`  ok   ${name}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
};

try {
  // 1. List page renders with a full page of cards
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const cards = await page.locator('[data-testid="character-card"]').count();
  check("home renders 20 cards", cards === 20, `found ${cards}`);
  check("home has the right title", (await page.title()).includes("Rick and Morty"));

  // 2. Live search narrows the list without pressing Enter
  await page.fill('input[type="search"]', "rick");
  // Wait for a settled "x–y of N" count, not the transient "Filtering" label.
  await page.waitForFunction(
    () => {
      const text = document.querySelector("form p.mono")?.textContent ?? "";
      return /of \d+/.test(text) && !text.includes("826");
    },
    { timeout: 15000 }
  );
  const countText = (await page.locator("form p.mono").first().textContent()) ?? "";
  check("search narrows results", /of \d+/.test(countText) && !countText.includes("826"), countText);

  // 3. Facet filter applies on top of the query
  await page.selectOption('select[id$="status-select"]', "dead");
  await page.waitForFunction(
    (previous) => {
      const text = document.querySelector("form p.mono")?.textContent ?? "";
      return /of \d+/.test(text) && text !== previous;
    },
    countText,
    { timeout: 15000 }
  );
  const filtered = (await page.locator("form p.mono").first().textContent()) ?? "";
  check("status facet narrows further", filtered !== countText, filtered);

  // 4. Clear resets everything
  await page.click("button:has-text('Clear')");
  await page.waitForTimeout(400);
  const cleared = (await page.locator("form p.mono").first().textContent()) ?? "";
  check("clear resets the list", cleared.includes("826"), cleared);

  // 5. Detail page renders the entity
  await page.goto(`${BASE}/character/1/`, { waitUntil: "networkidle" });
  check("character page shows the name", (await page.locator("h1").first().textContent())?.includes("Rick Sanchez"));

  // 6. Unknown entity is a real 404
  const response = await page.goto(`${BASE}/character/99999/`);
  check("unknown id returns 404", response?.status() === 404, String(response?.status()));

  // 7. Sitemap is complete
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const urls = (sitemap.match(/<loc>/g) ?? []).length;
  check("sitemap lists every page", urls > 1000, `${urls} urls`);

  // 8. Canonical URL uses the production host and a trailing slash
  await page.goto(`${BASE}/character/1/`, { waitUntil: "networkidle" });
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  check(
    "canonical is absolute and trailing-slashed",
    Boolean(canonical?.startsWith("https://") && canonical.endsWith("/character/1/")),
    canonical ?? "missing"
  );
} catch (error) {
  failures.push(`exception: ${error.message}`);
  console.error(error);
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

if (failures.length > 0) {
  console.error(`\n${failures.length} smoke check(s) failed`);
  process.exit(1);
}

console.log("\nall smoke checks passed");
