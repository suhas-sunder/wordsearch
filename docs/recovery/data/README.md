# Extracts

Every figure in the recovery documents is taken either from a file here or from an
aggregate table quoted inline in the documents themselves.

## Provider data is not in this repository

**This repository is public, so the raw Google Search Console and Bing Webmaster
exports were removed from it.** They are row-level proprietary performance data —
daily and weekly clicks, impressions and average position, per page, and the
individual search queries the site ranks for.

They are preserved privately at:

```
~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/data/   (0700/0600)
```

| Private file | Contents |
| --- | --- |
| `gsc-web-weekly-total.csv` | Weekly property totals, full history |
| `gsc-web-daily-oct13-dec06.csv` | Daily property totals across the break |
| `gsc-hard-printable-daily.csv` | Daily figures for the top collection page |
| `gsc-page-weekly-matrix.csv` | Weekly clicks for the top 22 pages |
| `gsc-page-peak-by-version.csv` | Each top page's peak week mapped to the production version live then |
| `gsc-page-change-prepost.csv` | Page click/impression change, 2026-10-30…11-12 vs 2026-11-16…11-29 |
| `gsc-query-change-prepost.csv` | Query click/impression change over the same periods |
| `gsc-device-country-change.csv` | Device and country change over the same periods |
| `bing-weekly-total.csv` | Bing Webmaster weekly clicks and impressions |

All of them can be regenerated from the local verified analytics archive; see
`docs/recovery/02-search-console-analysis.md` for the exact periods and dimensions.

**Earlier commits on this branch did contain these files.** See
[the remediation note](../09-data-disclosure.md).

The aggregate evidence the conclusions rest on is retained inline in
[02-search-console-analysis.md](../02-search-console-analysis.md): weekly and daily
site totals, the top collection page's weekly arc, the page-concentration figures, the
device and country splits, and the query-cluster distribution statistics. Those are
summaries, not exports.

Two provider limits apply to every provider figure quoted anywhere in this pack:
Google omits anonymized queries from detail rows, so detail never sums to the property
total; and the archive has a collection gap from 2026-05-12 to 2026-06-28 where
missing rows are not zero traffic.

## Deployment and external events

| File | Contents |
| --- | --- |
| `production-deploys-netlify.csv` | Netlify production deploys, retrieved 2026-12-10. The API retains 35 deploys, so rows before 2026-11-06 are unavailable |
| `google-ranking-updates.csv` | `status.search.google.com` ranking-update history, transcribed 2026-12-10. Public information |

## Rendered-build comparison

Our own measurements of our own builds — no provider data. Four production versions
rebuilt in isolated worktrees with `npm ci` on Node 22.23.5 and `npm run build`:
`1337c56` (peak), `471a118`, `39cfb5e`, `7ba3688`. `<noscript>` content is excluded
from body-text measurements.

| File | Contents |
| --- | --- |
| `rendered-route-comparison.csv` | All 331 routes: title/description/canonical/robots/H1/JSON-LD changed flags, ad units, body words, internal links, bytes, peak vs current |
| `crawl-reachability.csv` | Strict BFS depth histograms and unreachable counts per build, including this branch |
| `editorial-directive-occurrences.csv` | Internal editorial directive phrasing in indexable body copy per build |
| `duplication-similarity.csv` | Pairwise 4-gram Jaccard bands over indexable body text per build |
| `payload-by-version.csv` | Per-build averages: HTML bytes, inline script bytes, script tags, ad units, links, body words |
| `advertising-experiment-geometry.csv` | P-1 against `main`: ad wrapper region heights, all six slot heights, minimum vertical gap from any ad slot to the nearest text-bearing element outside its wrapper, first card position and overflow, across 3 routes at 390 px and 1280 px. |
| `advertising-experiment-requests.csv` | Real Chromium request traces for `main` and P-2 at 390 px, for a visitor who never scrolls and one who scrolls to the bottom: ad request count and bytes, first ad request time, loader start time, units requested, consent requests. |
| `advertising-experiment-lighthouse.csv` | `main`, P-1 and P-2 across 2 routes, 3 runs each, identical mobileSlow4G simulated configuration: performance score, FCP, LCP, CLS, TBT, Speed Index, request count, ad request count, total bytes, time to first advertising request. |
| `layout-stack-390px.csv` | Vertical layout of the top collection page at 390 × 844 per build |

## Validation

| File | Contents |
| --- | --- |
| `lighthouse-repo-gate.txt` | `npm run audit:lighthouse` output on this branch, 3 runs per route |
| `lighthouse-by-version.csv` | Single-run cross-version Lighthouse comparison, 3 routes × 2 form factors × 4 builds |
| `browser-review-peak-vs-recovery.csv` | 24 page loads at 390 px and 1280 px: status, overflow, main text, first-card position, ad units, links, errors |
| `clickpath-recovery-branch.txt` | Real Chromium click-through from `/` to each previously orphaned route — 16/16 pass |
| `clickpath-baseline-7ba3688.txt` | The same paths on unmodified production — 0/16 pass |
