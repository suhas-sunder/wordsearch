# WS-R01 — December 11 weekly release: crawl reachability, WS-A06 completion, hygiene guard

- **Issue IDs:** WS-O12 (contextual internal links on existing pages), WS-A06 completion
  (the WS-W50-01 package), a reachability gate in `audit:static-host`, and a repository
  hygiene guard
- **Status:** implemented → validated → owner-approved → **released**
- **Intended release:** Track B, **the replacement December 11 weekly package**. It takes
  the WS-W50-01 slot and consumes no future slot. Publication explicitly approved by the
  owner, together with the release-ledger reconciliation
- **Dependency:** none. **Supersedes WS-W50-01's stacked [PR #5](https://github.com/suhas-sunder/wordsearch/pull/5)**, whose implementation is already on `main`; that PR must not be merged
- **Starting SHA:** `7ba36888c6df34f2d3000514af26f0dcbbfa801b`
- **Production SHA:** `871ba58ac6077942a2c90270badbf1e436b45cae` (merge of [PR #124](https://github.com/suhas-sunder/wordsearch/pull/124))
- **Netlify deployment:** `6b1c7244880abcea1b523303`, production, state ready, published **2026-12-11T22:00:48.953Z**
- **Branch / PR:** `release/2026-W50-recovery-reachability`, [PR #124](https://github.com/suhas-sunder/wordsearch/pull/124). Replaces the superseded `recovery/2026-W50-search-performance` and [PR #122](https://github.com/suhas-sunder/wordsearch/pull/122), whose history contained raw provider exports — see [`docs/recovery/09-data-disclosure.md`](../recovery/09-data-disclosure.md)
- **Rollback target:** production `7ba36888c6df34f2d3000514af26f0dcbbfa801b`,
  Netlify deploy `6b1a456cb2ab90ea369762fd` (published 2026-12-10T06:24:34.814Z)

Full investigation, evidence and reasoning: [`docs/recovery/`](../recovery/README.md).

## Deployment verification — 2026-12-11T22:00:48.953Z

| Check | Result |
| --- | --- |
| Production SHA | `871ba58ac6077942a2c90270badbf1e436b45cae` |
| Netlify deploy ID | `6b1c7244880abcea1b523303`, context production, state ready |
| The eight previously orphaned routes | **200** each on `https://www.ilovewordsearch.com` |
| `/collections/hard-printable-word-searches` | 200, untouched |
| Host normalization | `https://ilovewordsearch.com/...` → 301 → `https://www.ilovewordsearch.com/...`, one hop |
| Live sitemap `<loc>` count | **218** |
| Live `robots.txt` | byte-identical to the exported file |
| `audit:routes` against the deployed Netlify origin | **pass** — 218 canonical URLs, 22 + 13 single-hop permanent redirects, 11 noindex states, 234 internal link targets |

`audit:routes` was run against the Netlify origin rather than the Cloudflare host, which
reports 218 false "nofollow internal link" findings from an edge injection. That is a
known edge artifact, not a regression — see
[`docs/recovery/08-monitoring-and-rollback.md`](../recovery/08-monitoring-and-rollback.md).

## Scope

Five things, each in its own commit so each can be reverted independently.

| # | Commit subject | What it does |
| --- | --- | --- |
| 1 | `test(seo): detect indexable sitemap routes with no crawl path` | Reachability assertion inside the existing `audit:static-host` gate. Fails on `7ba3688` by design |
| 2 | `fix(seo): restore crawl paths to eight orphaned indexable routes` | Eight link declarations, six reciprocal |
| 3 | `fix(test): make the two failing e2e suites pass without weakening them` | Server answers a rejected request line with a body; the solver scroll check stops racing a CSS animation |
| 4 | `test(print): complete WS-A06` | Covers main's clue-mode instruction branch; stops the derivation sentinel being restated |
| 5 | `test(hygiene): guard against committing provider exports, credentials or private state` | Four rules inside `npm test` |

## Why

Eight `index, follow` sitemap URLs had **no crawl path from the home page**, identically
on `1337c56`, `471a118`, `39cfb5e` and `7ba3688` — so throughout the site's successful
August–November period. `AGENTS.md` requires "logical internal linking, breadcrumbs,
sitemap coverage, and crawlable navigation"; nothing enforced it, and
`lib/content/audit.ts:150` only checked orphaning for puzzle records.

| Route | Inbound internal links | Lifetime clicks | Lifetime impressions |
| --- | --- | --- | --- |
| `/hard-word-searches` | 0 | 1 | 4 |
| `/easy-word-searches` | 0 | 0 | 0 |
| `/collections/animal-word-search-printables` | 0 | 0 | 12 |
| `/collections/seasonal-word-searches` | 0 | 11 | 141 |
| `/collections/math-word-search-worksheets` | 0 | 3 | 87 |
| `/collections/history-word-search-worksheets` | 0 | 1 | 9 |
| `/collections/geography-word-search-worksheets` | 2, both from orphans | 2 | 41 |
| `/collections/travel-word-search-printables` | 1, from an orphan | 8 | 153 |

This is **not** a fix for the November decline. That decline began 2026-11-13 with no
production deploy between 2026-11-06 13:36 UTC and 2026-11-18 05:33 UTC, and coincides
with the Google November 2026 core update (started 2026-11-10, ran 13 days 20 hours).
77% of the loss is one page whose every search-facing field is identical to the peak
build. See [`docs/recovery/02-search-console-analysis.md`](../recovery/02-search-console-analysis.md).

## Changed files

| File | Change |
| --- | --- |
| `tests/e2e/static-export-audit.mjs` | Reachability assertion: BFS from `/` over crawlable links between exported sitemap routes; fails for any unreachable sitemap URL |
| `content/collections.ts` | Six **reciprocal** `relatedCollections` entries. `easy-printable-word-searches` += `animal-word-search-printables`, `seasonal-word-searches`. `classroom-word-search-worksheets` += `language-arts-word-search-worksheets`, `math-word-search-worksheets`, `geography-word-search-worksheets`, `history-word-search-worksheets`. Each destination already declared the source |
| `content/guides.ts` | `word-search-difficulty-guide.relatedTools` += `/easy-word-searches`, `/hard-word-searches`. **Not reciprocal** — the hubs do not link back, and this package does not make them. Justified on topical grounds: the guide compares the Easy, Medium and Hard presets and already links both printable collections |
| `docs/recovery/**` | Durable investigation record: timeline, Search Console analysis, rendered comparison, restoration matrix, evidence, validation, revised roadmap, monitoring and rollback, plus 21 raw data extracts |

No title, H1, canonical URL, meta description, robots directive, structured data,
puzzle membership, seed, print safeguard, ad slot, CMP behaviour, sitemap entry or
scheduled release is changed.

## Measured effect

| Metric | `7ba3688` | this branch |
| --- | --- | --- |
| Sitemap URLs | 218 | 218 |
| Unreachable from `/` | **8** | **0** |
| Depth histogram | 0:1, 1:61, 2:146, 3:2, unreachable:8 | 0:1, 1:61, 2:146, 3:9, 4:1 |
| Indexable → indexable link edges | 7,515 | 7,523 |
| `/collections/hard-printable-word-searches` depth / inbound | 2 / 7 | **2 / 7** |
| Real-browser click-through to the 8 routes, 390 px and 1280 px | **0 / 16** | **16 / 16** |

## Test evidence

Node 22.23.5, Chromium 154 (`/run/current-system/sw/bin/chromium`).

| Command | Result |
| --- | --- |
| `npm ci` | pass, 498 packages |
| `npm run audit:content` | pass |
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | **pass, 758/758 across 94 files** |
| `npm run build` | pass, warning-free |
| `npm run audit:static-host` | pass — 218 sitemap pages, 35 redirects, 6 utility shells, all 218 routes reachable |
| `git diff --check` | pass |
| `npm run audit:routes` | pass — 218 canonical URLs, 22+13 single-hop permanent redirects, 234 internal link targets |
| `npm run test:preview` | pass |
| `npm run test:a11y` | pass — 14 archetypes, mobile and desktop, no serious or critical axe violations |
| `npm run test:navigation` | pass — 6 viewports, header axe, no ad-geometry overlap |
| `npm run test:ads` | pass — 9 eligible routes at 5 viewports, 14 ad-free routes |
| `npm run test:route-ad-contract` | pass |
| `npm run test:directions` | pass |
| `npm run audit:pdf` | pass — two A4 landscape pages, answer page, embedded QR |
| `npm run audit:lighthouse` | exit 0 — mobile 88–96, desktop 100, a11y 100, SEO 100, CLS 0 on all 11 route/mode pairs |
| `npm run test:e2e` | **pass, rc=0** — all four suites (fixed 2026-12-11, see below) |
| Browser review, 24 page loads at 390 px and 1280 px | pass — all 200, zero horizontal overflow, no console errors |
| Click-through validation, 8 routes × 2 viewports | **16/16 pass**; 0/16 on unmodified `7ba3688` |

## Limitations

- The two previously failing `test:e2e` suites are **fixed, not waived**, and the full
  chain now exits 0. Neither fix weakened an assertion:
  - `request-validation.mjs:34` — Node answered an over-long request line with a
    bodyless 431, which Chromium cannot render, so `page.goto` threw and the test's own
    `[400, 414, 431]` branch was unreachable dead code. `static-export-server.mjs` now
    replies with the same status plus a minimal body and `X-Robots-Tag: noindex`, as
    Netlify and Cloudflare do. The branch now executes and its assertion is checked for
    the first time. The test file is unchanged.
  - `browser-smoke.mjs:435` — `app/globals.css:28` sets `scroll-behavior: smooth`
    outside `prefers-reduced-motion`, so `scrollBy` animates and the synchronous
    `scrollY` read returned 0. Proven by probing three motion preferences; the page is
    fully scrollable in all of them. The two scrolls now ask for `behavior: "instant"`.
    Not a product defect, and not NixOS-specific — it would fail anywhere without
    reduced motion.
- `best practices 77` on every route is the pre-existing "Ordinary Lighthouse 77"
  blocker, caused by AdSense third-party cookies. Not resolved and not waived here.
- No field Core Web Vitals, no real devices, printers, assistive technology or genuine
  ad serving.
- **Linking these pages is not predicted to earn traffic.** Low inbound linking is one
  reason a page stays invisible; thin or overlapping intent is another. If any of the
  eight is still "Discovered – currently not indexed" 28 days after release, the
  constraint was not linking and the page needs an editorial decision, not another link.
- **No ranking recovery is claimed or implied.**

## Owner actions this package cannot take

1. **Search Console.** Confirm the Manual Actions and Security Issues reports are clean;
   neither is exposed by the available API scope. This is the strongest remaining
   unchecked possibility.
2. **Search Console → URL Inspection → View crawled page** on the top collection page,
   searching the HTML for `cdn-cgi`. Cloudflare's edge injects a hidden
   `rel="nofollow noopener"` anchor to a 404 `/cdn-cgi/content?id=…` URL for clients it
   classifies as unverified bots; a spoofed Googlebot user agent cannot show what
   verified Googlebot receives. **Already closed as a cause** — owner-verified
   2026-12-11 that Bot Management was last changed 2026-07-18 with no changes between
   2026-10-01 and 2026-12-09, and that the injection is AI Labyrinth behaviour.
3. **Raw provider data.** Nine row-level Search Console and Bing exports were pushed to
   this public branch and have been removed from its tip; the blobs remain in branch
   history. See [`docs/recovery/09-data-disclosure.md`](../recovery/09-data-disclosure.md)
   for what was exposed and the remediation options. **No history has been rewritten.**

## Rollback

Restore Netlify deploy `6b1a456cb2ab90ea369762fd` (`7ba3688`). The two behaviour
commits must be reverted together — reverting the content links alone leaves the
detector failing by design. Nothing persists, migrates or changes a URL, so the revert
is six `relatedCollections` strings and two `relatedTools` strings.
