# Rick and Morty Explorer

[![CI](https://github.com/algisbernatovics/rick-and-morty-nextjs/actions/workflows/ci.yml/badge.svg)](https://github.com/algisbernatovics/rick-and-morty-nextjs/actions/workflows/ci.yml)

A statically exported Next.js guide to 826 characters, 51 episodes and 126 locations — **1,056 crawlable pages**, one design system, one lazy search index.

Live: [rickmorty-hub.vercel.app](https://rickmorty-hub.vercel.app)

---

## Why this exists

I wanted a project where the interesting problems are the ones a content site actually has: generating a thousand pages without a server, keeping list pages light while search needs the whole dataset, and making SEO claims that survive an audit rather than a checklist.

It is also the rewrite of an earlier [PHP MVC version](https://github.com/algisbernatovics/rick-and-morty-api-client) I built during Codelex — same idea, different stack, useful before/after.

## Numbers

Measured on the **deployed site** with Lighthouse 12, mobile preset, **median of three runs** (13 Dec 2026). The range in brackets is the run-to-run spread — single-run Lighthouse scores move by a few points.

| | Home (list) | Character (detail) |
|---|---|---|
| Performance | **89** (84–93) | **90** (81–94) |
| Accessibility | **100** | **100** |
| Best practices | **100** | **100** |
| SEO | **100** | **100** |
| FCP / LCP | 0.9 s / 2.3 s | 0.9 s / 2.5 s |
| TBT / CLS | 274 ms / 0 | 320 ms / 0 |

Reproduce:

```bash
npx lighthouse https://rickmorty-hub.vercel.app/ \
  --only-categories=performance,accessibility,best-practices,seo
```

Static export, measured locally:

| | Value |
|---|---|
| Pages | 1,058 HTML files · 1,056 sitemap URLs |
| List page | 84 KiB HTML → **10 KiB gzipped** |
| Detail page | 75 KB HTML → **9 KB gzipped** |
| Search index | 290 KiB raw → **22 KiB gzipped**, fetched on first search only |
| Tests | 20 unit tests · 9 browser smoke checks, both gating CI |

## Architecture

```text
scripts/generate-rick-and-morty-data.mjs   build-time API snapshot (retries, rate limit)
        │
        ▼
src/generated/rick-and-morty-data.json     committed snapshot → reproducible builds
        │
        ├─ scripts/build-search-index.mjs  slim client index → public/data/search-index.json
        │
        ▼
src/lib/static-data.ts                     maps + pagination helpers (server)
src/app/**                                 App Router pages, generateStaticParams, dynamicParams=false
        │
        ▼
out/                                       static export (Vercel / any static host)
```

## Design decisions

**Static export instead of a server.** Every page is generated at build time with `generateStaticParams` and `dynamicParams = false`, so unknown IDs return a real 404 instead of an empty page. A CDN can serve the whole site; there is nothing to scale and nothing to keep awake.

**A committed API snapshot.** The data comes from the public Rick and Morty API, but the build reads a committed JSON snapshot and only refreshes it through an explicit script with retries and rate limiting. A throttled or offline API can never break a deploy.

**Search without shipping the dataset.** Search needs all 826 characters; the list pages do not. The full snapshot carries every episode URL per character and would add ~500 KB to each list page. Instead a build step emits a slim index (id, name, status, species, image, origin, location) that is fetched **only on the first search or filter** — list pages stay at ~10 KB gzipped.

**Facets run client-side against that index.** Status, species and season filters combine with the text query, paginate locally, and never touch the server. The trade-off is a one-time index fetch; the alternative — 1,056 pre-filtered pages — would multiply thin URLs for no SEO value.

**Design tokens, not one-off styles.** Colours, spacing, radii and type live in `src/app/globals.css` and are documented in [`docs/design/DESIGN-SYSTEM.md`](docs/design/DESIGN-SYSTEM.md). Depth comes from surface tints rather than borders and shadows, and the component layer was verified against the reference designs with computed-style probes rather than eyeballing.

**SEO that is checkable.** Canonical URLs are absolute and trailing-slashed, and internal links match them, so each page has exactly one live URL. Open Graph uses a generated 1200×630 PNG (not an SVG, which social crawlers ignore). `lastModified` in the sitemap is the snapshot date, not 2017 entity creation dates.

## Testing

| Layer | What it covers |
|---|---|
| `npm test` (Vitest, 20 tests) | pagination clamping, search matching/paging, SEO summary builders, search-index widening |
| `npm run smoke` (Playwright, 9 checks) | list renders, live search, facet filter, clear, detail page, real 404, sitemap completeness, canonical URL |
| CI | lint → typecheck → unit tests → static build → export assertions → smoke test |

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Production export:

```bash
npm run build        # refreshes the snapshot, builds the search index, exports to out/
npm start            # dependency-free static server with gzip
npm run smoke        # browser checks against out/
```

| Script | Purpose |
|---|---|
| `npm run generate:data` | Refresh `src/generated/rick-and-morty-data.json` from the API |
| `npm run build:search-index` | Rebuild `public/data/search-index.json` |
| `npm run typecheck` / `npm run lint` | `tsc --noEmit` / ESLint |

## Limits and next steps

- **No runtime API.** The site is a snapshot; new episodes appear only after a rebuild. That is deliberate for a fan guide, and it is the first thing I would change for a product with fresh data.
- **Images are unoptimised.** `output: "export"` cannot use the Next image optimiser, so avatars are served as-is from the API. A production version would mirror them through a CDN with `srcset`.
- **Pagination is the SEO boundary.** 20 items per page keeps the sitemap at ~1,000 pages; going to 8 (as the visual design suggests) would create ~1,300 thin pages for no benefit.
- **Client-side filtering.** Fine at 826 rows; at 50,000 it would need a server or a prebuilt search index (Pagefind, Orama).

## Credits

Data from the [Rick and Morty API](https://rickandmortyapi.com/) by Axel Fuhrmann. Unofficial fan project, not affiliated with Adult Swim.

## License

MIT — see [LICENSE](LICENSE).
