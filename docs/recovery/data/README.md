# Raw extracts

Every figure in the recovery documents is taken from a file here.

> **This repository is public.** These files contain the site's own Google Search
> Console figures — daily and weekly clicks, impressions, average position, and in
> `gsc-query-change-prepost.csv` the individual search queries the site ranks for.
> Aggregate figures of this kind are already published in `main` (see
> `docs/releases/WS-W50-02.md`), but the per-query export is new in kind. **Decide
> whether to keep, trim or redact `gsc-query-change-prepost.csv` and
> `gsc-page-change-prepost.csv` before merging.** The analysis documents quote the
> rows that matter, so deleting the full exports costs little, and the complete data
> stays available locally through the analytics archive.

## Search Console

Local verified archive of the `ilovewordsearch` property. Property totals cover
2025-07-23 → 2026-12-06; page, query, device and country detail covers 2025-09-30 →
2026-12-06. Two limits apply to every file: Google omits anonymized queries from
detail rows, so detail never sums to the property total; and the archive has a
collection gap from 2026-05-12 to 2026-06-28 where missing rows are not zero traffic.

| File | Contents |
| --- | --- |
| `gsc-web-weekly-total.csv` | Weekly property totals, full history |
| `gsc-web-daily-oct13-dec06.csv` | Daily property totals across the break |
| `gsc-hard-printable-daily.csv` | Daily figures for `/collections/hard-printable-word-searches` |
| `gsc-page-weekly-matrix.csv` | Weekly clicks for the top 22 pages |
| `gsc-page-peak-by-version.csv` | Each top page's peak week mapped to the production version live that week |
| `gsc-page-change-prepost.csv` | Page click/impression change, 2026-10-30…11-12 vs 2026-11-16…11-29 |
| `gsc-query-change-prepost.csv` | Query click/impression change over the same periods |
| `gsc-device-country-change.csv` | Device and country change over the same periods |
| `bing-weekly-total.csv` | Bing Webmaster weekly clicks and impressions |

## Deployment and external events

| File | Contents |
| --- | --- |
| `production-deploys-netlify.csv` | Netlify production deploys, retrieved 2026-12-10. The API retains 35 deploys, so rows before 2026-11-06 are unavailable |
| `google-ranking-updates.csv` | `status.search.google.com` ranking-update history, transcribed 2026-12-10 |

## Rendered-build comparison

Four production versions rebuilt in isolated worktrees with `npm ci` on Node 22.23.5
and `npm run build`: `1337c56` (peak), `471a118`, `39cfb5e`, `7ba3688`. `<noscript>`
content is excluded from body-text measurements.

| File | Contents |
| --- | --- |
| `rendered-route-comparison.csv` | All 331 routes: title/description/canonical/robots/H1/JSON-LD changed flags, ad units, body words, internal links, bytes, peak vs current |
| `crawl-reachability.csv` | Strict BFS depth histograms and unreachable counts per build, including this branch |
| `editorial-directive-occurrences.csv` | Internal editorial directive phrasing in indexable body copy per build |
| `duplication-similarity.csv` | Pairwise 4-gram Jaccard bands over indexable body text per build |
| `payload-by-version.csv` | Per-build averages: HTML bytes, inline script bytes, script tags, ad units, links, body words |
| `layout-stack-390px.csv` | Vertical layout of the top collection page at 390 × 844 per build |

## Validation

| File | Contents |
| --- | --- |
| `lighthouse-repo-gate.txt` | `npm run audit:lighthouse` output on this branch, 3 runs per route |
| `lighthouse-by-version.csv` | Single-run cross-version Lighthouse comparison, 3 routes × 2 form factors × 4 builds |
| `browser-review-peak-vs-recovery.csv` | 24 page loads at 390 px and 1280 px: status, overflow, main text, first-card position, ad units, links, errors |
| `clickpath-recovery-branch.txt` | Real Chromium click-through from `/` to each previously orphaned route — 16/16 pass |
| `clickpath-baseline-7ba3688.txt` | The same paths on unmodified production — 0/16 pass |
