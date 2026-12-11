# Validation results

Branch `release/2026-W50-recovery-reachability`, head `09d0ee8` plus this
documentation commit. Environment: NixOS, Node **22.23.5**, Chromium **154** from
`/run/current-system/sw/bin/chromium`.

Nothing here is marked passed that was not run. Two suites fail for environment
reasons and both are demonstrated to fail identically on unmodified `main`.

## Node and Chromium notes for anyone re-running this

Node 22 is not on `PATH` on this machine:

```
nix build nixpkgs#nodejs_22 --no-link --print-out-paths
export PATH=<that>/bin:$PATH
```

Playwright's downloaded Chromium cannot execute on NixOS ("cannot run dynamically
linked executables intended for generic linux environments"). The harnesses that call
`chromium.launch({ headless: true })` with no `executablePath` were run under a loader
that injects the system binary:

```
NODE_OPTIONS="--import file:///…/pwshim.mjs" npm run test:a11y
```

The shim resolves `playwright` from the current working directory, sets
`executablePath` to `/run/current-system/sw/bin/chromium` and appends `--no-sandbox`.
It changes nothing about what the suites assert. Harnesses that already honour
`CHROME_PATH` (`audit:lighthouse`, `audit-chrome`) need only that variable.

## Required gates

| Gate | Result |
| --- | --- |
| `npm ci` (Node 22.23.5) | **pass** — 498 packages |
| `npm run audit:content` | **pass** — 1 file, 1 test |
| `npm run lint` | **pass** — eslint, no output |
| `npm run typecheck` | **pass** — `tsc --noEmit` clean |
| `npm test` | **pass — 758/758 tests across 94 files** (752 on `7ba3688`, plus 2 clue-mode/sentinel tests and 4 hygiene rules) |
| `npm run build` | **pass** — warning-free static export |
| `npm run audit:static-host` | **pass** — 218 sitemap pages, 35 permanent redirects, 6 utility shells, **and all 218 routes reachable from the home page** |
| `npx vitest run tests/unit/repository-hygiene.test.ts` | **pass** — and verified against negative controls: a restored export by name, the same bytes renamed, four credential shapes, and a private-state path each trip it |
| `npm run test:instructions` | **pass** — shared easy, medium, hard and custom directions, authored text, print media and answer key |
| `git diff --check` | **pass** — no whitespace errors |

The reachability line is new on this branch and is the gate the fix was written
against. On `7ba3688` the same gate reports eight unreachable routes.

## Served-export gates

Served with `npm run start` (`tests/e2e/static-export-server.mjs`) on
`http://localhost:3000`.

| Gate | Result |
| --- | --- |
| `npm run audit:routes` | **pass** — 218 canonical sitemap URLs; 22 consolidation redirects and 13 legacy aliases validated as permanent single-hop; 11 noindex states, 4 invalid content routes, no runtime API endpoints; 234 unique internal link targets, rendered SEO, JSON-LD, breadcrumbs, social metadata, headers, robots and the social image |
| `npm run test:preview` | **pass** — replace-in-place answers, separated output composition, Share and keyboard access, 1- and 2-page PDFs, object-URL cleanup, 8 responsive viewports |
| `npm run test:a11y` | **pass** — 14 archetypes at mobile and desktop, no serious or critical axe violations, no undersized controls, no runtime errors, no document overflow; skip-link, reduced-motion and 200% zoom checks pass |
| `npm run audit:pdf` | **pass** — two A4 landscape pages, real PDF signature, safe filename, title and word text, answer page, embedded QR images |
| `npm run test:directions` | **pass** — mobile and desktop, keyboard, repeated toggles, persistence, share replay, invalid builder state, all utility routes |
| `npm run test:navigation` | **pass** — menu, search, keyboard, focus, outside-click, no-JS, crawlable destinations, mobile and desktop, header axe, no ad-geometry overlap (6 viewports: 320, 390, 768, 1100, 1280, 1600) |
| `npm run test:ads` | **pass** — monetization enabled mode on 9 eligible routes at 5 viewports plus 14 ad-free routes |
| `npm run test:route-ad-contract` | **pass** |
| `npm run test:e2e` → `monetization-placeholders.mjs` | **pass** |
| `npm run test:e2e` → `direction-validation.mjs` | **pass** |
| `npm run test:e2e` → `request-validation.mjs` | **pass** (fixed 2026-12-11; see below) |
| `npm run test:e2e` → `browser-smoke.mjs` | **pass** (fixed 2026-12-11; see below) |
| `npm run audit:lighthouse` | See below |

## The two E2E failures — resolved, 2026-12-11

Both were root-caused and fixed. **`npm run test:e2e` now exits 0 with all four suites
passing.** Neither fix weakened an assertion; one of them made a dead assertion live.

My earlier label of "environment failure" was imprecise in both cases. Neither was
NixOS-specific — both would fail on any machine with a current Chromium and without
`prefers-reduced-motion: reduce`.

### `request-validation.mjs:34` — the test server now answers like a real host

Root cause: Node answers an over-long request line with a **bodyless** 431 and closes
the socket. Chromium cannot render an empty 4xx, so it fails the navigation and
`page.goto` throws instead of returning a response. The test's own branch —

```js
if ([400, 414, 431].includes(response?.status())) { … }
```

— was therefore **unreachable dead code**, not a passing assertion.

Fix, in `tests/e2e/static-export-server.mjs`: handle `clientError` and reply with the
correct status **and a minimal HTML body plus `X-Robots-Tag: noindex`**, which is what
Netlify and Cloudflare do. Verified at the HTTP level:

```
HTTP/1.1 431 Request Header Fields Too Large
Content-Type: text/html; charset=utf-8
Content-Length: 284
X-Robots-Tag: noindex
```

The request is still rejected before it reaches the application; the browser can now
read the result, so the 431 branch executes and its assertion — that no puzzle
hydrated — is actually checked. **Strictly more coverage than before.** The test file
itself is unchanged.

### `browser-smoke.mjs:435` — the test raced its own animation

Root cause: `app/globals.css:28` sets `html { scroll-behavior: smooth }`, overridden to
`auto` inside `@media (prefers-reduced-motion: reduce)` at line 2076. A plain
`window.scrollBy` therefore **animates**, and the synchronous `window.scrollY` read in
the same task still returns 0.

Proven by probing the same page under three motion preferences:

| `reducedMotion` | media query matches | computed `scroll-behavior` | sync read | after settling | with `behavior: "instant"` |
| --- | --- | --- | --- | --- | --- |
| default | false | smooth | **0** | 180 | 180 |
| `reduce` | true | auto | 180 | 180 | 180 |
| `no-preference` | false | smooth | **0** | 180 | 180 |

The page scrolls correctly in every case: `scrollHeight` 4,154 against a 850 px
viewport, `maxScroll` 3,304, `overflow-y: visible`, `touch-action: auto`,
`document.scrollingElement` is the root. Nothing is locked. **It is not a product
defect**, and whoever last saw this suite pass had reduced motion enabled.

Fix, in `tests/e2e/browser-smoke.mjs`: request `behavior: "instant"` for the two
programmatic scrolls, so the check measures whether the page can scroll rather than how
fast it animates. The assertion is unchanged and still fails if scrolling is genuinely
locked.

Result: `Browser smoke passed 53 routes x 9 viewports plus search, navigation, utility,
print, and pointer/touch/tap/keyboard solver checks.`

### Full chain

```
npm run test:e2e   ->   rc=0
  request-validation      PASS external input bounds, all utility shells, upload limits, saved state, explicit recovery
  direction-validation    PASS mobile/desktop, keyboard, repeated toggles, persistence, share replay, all utility routes
  browser-smoke           PASS 53 routes x 9 viewports plus solver pointer/touch/tap/keyboard checks
  monetization-placeholders  PASS 9 eligible routes at 5 viewports and 14 ad-free routes
```

## Browser review passes

### Pass 1 — field comparison, peak build versus this branch

Chromium 154 at exact viewports, six routes × two widths × two builds = 24 page loads.
Full table: [data/browser-review-peak-vs-recovery.csv](data/browser-review-peak-vs-recovery.csv).

All 24: HTTP 200, **horizontal overflow 0 px**, **no console or page errors**, five ad
units rendered on every page in both builds.

| Route | Width | Peak: main chars / first card / links | This branch: main chars / first card / links |
| --- | --- | --- | --- |
| `/collections/hard-printable-word-searches` | 390 | 3,813 / 1,046 px / 28 | 3,994 / 1,529 px / 29 |
| | 1280 | 3,813 / 872 px / 28 | 3,994 / 1,212 px / 29 |
| `/collections/classroom-word-search-worksheets` | 390 | 11,707 / 1,105 px / 75 | 12,514 / 1,105 px / **80** |
| | 1280 | 11,707 / 914 px / 75 | 12,514 / 914 px / **80** |
| `/guides/word-search-difficulty-guide` | 390 | 2,645 / 2,987 px / 16 | 2,714 / 3,063 px / **19** |
| | 1280 | 2,645 / 2,022 px / 16 | 2,714 / 2,072 px / **19** |
| `/hard-word-searches` | 390 | 2,737 / 466 px / 15 | 2,856 / 466 px / **20** |
| | 1280 | 2,737 / 488 px / 15 | 2,856 / 486 px / **20** |
| `/collections/seasonal-word-searches` | 390 | 2,938 / 1,076 px / 24 | 3,340 / 1,076 px / **26** |
| | 1280 | 2,938 / 872 px / 24 | 3,340 / 872 px / **26** |
| `/` | 390 | 10,043 / 1,421 px / 65 | 10,231 / 1,421 px / 65 |
| | 1280 | 10,043 / 1,029 px / 65 | 10,231 / 1,029 px / 65 |

Link counts rise exactly where the fix added links. First-card positions are unchanged
on every page except the top collection, where the +483 px is the PR #118 finder, not
anything on this branch — see INVESTIGATE-1 in
[04-restoration-matrix.md](04-restoration-matrix.md).

### Pass 2 — real click-through to every previously orphaned route

The strongest evidence on this branch. A real Chromium instance starts at `/` and
**clicks** through visible anchors to each previously orphaned route, at 390 px and
1280 px, asserting the resulting pathname and reading back the `<h1>`. Mobile runs open
the header disclosure when a link is not visible, exactly as a person would.

Evidence: [data/clickpath-recovery-branch.txt](data/clickpath-recovery-branch.txt) and
[data/clickpath-baseline-7ba3688.txt](data/clickpath-baseline-7ba3688.txt).

| Build | Result |
| --- | --- |
| this branch (`09d0ee8`) | **16 / 16 PASS** |
| unmodified `7ba3688` | **0 / 16 PASS** — the link does not exist to click |

| Target | Click path | H1 reached |
| --- | --- | --- |
| `/collections/animal-word-search-printables` | `/` → answer-keys → easy-printable → target | Animal Word Search Printables |
| `/collections/seasonal-word-searches` | `/` → answer-keys → easy-printable → target | Seasonal Word Searches |
| `/collections/math-word-search-worksheets` | `/` → teachers → classroom → target | Math Word Search Worksheets |
| `/collections/history-word-search-worksheets` | `/` → teachers → classroom → target | History Word Search Worksheets |
| `/collections/geography-word-search-worksheets` | `/` → teachers → classroom → target | Geography Word Search Worksheets |
| `/collections/travel-word-search-printables` | `/` → teachers → classroom → geography → target | Travel Word Search Printables |
| `/easy-word-searches` | `/` → guides → difficulty guide → target | Easy Word Searches |
| `/hard-word-searches` | `/` → guides → difficulty guide → target | Hard Word Searches |

On `7ba3688` every path dies at the last hop with "no visible link to …" — the parent
page renders, the destination simply is not linked from it.

### Pass 3 — layout stack on the top page across all four versions

Chromium 154 at 390 × 844, measuring the vertical position of each section of
`/collections/hard-printable-word-searches`:
[data/layout-stack-390px.csv](data/layout-stack-390px.csv).

| Build | H1 | Section start | Finder | First card | Doc height |
| --- | --- | --- | --- | --- | --- |
| `1337c56` | 256 px | 889 px | — | 1,046 px | 6,357 px |
| `471a118` | 256 px | 889 px | — | 1,046 px | 6,361 px |
| `39cfb5e` | 256 px | 939 px | 981 px | 1,504 px | 7,284 px |
| `7ba3688` | 256 px | 964 px | 1,006 px | 1,529 px | 7,308 px |

This branch does not change this page, so its numbers are `7ba3688`'s.

## Performance comparison across versions

Independent Lighthouse runs over the four rebuilt exports, three routes, both form
factors: [data/lighthouse-by-version.csv](data/lighthouse-by-version.csv). Local
Lighthouse is not field data, and it loads live AdSense, so `best-practices` moves a
few points between runs — a 73 observed once on the top page re-measured at 77, with
identical failing audits (third-party cookies from `googleads.g.doubleclick.net`) in
both the peak and current builds.

**SEO 100 and accessibility 100 on every route in every build. CLS 0 everywhere.**

### The repository's own Lighthouse gate

`npm run audit:lighthouse` on this branch, 3 runs per route, median reported,
`CHROME_PATH` pointed at the system Chromium. **Exit code 0.**

| Route | Mode | Perf | A11y | Best practices | SEO | LCP ms | CLS | TBT ms | Transfer KB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | mobile | 96 | 100 | 77 | 100 | 2,553 | 0 | 130 | 627 |
| Generator | mobile | 92 | 100 | 77 | 100 | 2,403 | 0 | 281 | 676 |
| Easy puzzle | mobile | 90 | 100 | 77 | 100 | 2,402 | 0 | 337 | 700 |
| Hard puzzle | mobile | 88 | 100 | 77 | 100 | 2,402 | 0 | 396 | 698 |
| Category | mobile | 96 | 100 | 77 | 100 | 2,402 | 0 | 161 | 611 |
| Collection | mobile | 96 | 100 | 77 | 100 | 2,552 | 0 | 110 | 616 |
| Guide | mobile | 95 | 100 | 77 | 100 | 2,820 | 0 | 106 | 598 |
| Topics | mobile | 96 | 100 | 77 | 100 | 2,552 | 0 | 113 | 622 |
| Home | desktop | 100 | 100 | 77 | 100 | 592 | 0 | 0 | 646 |
| Generator | desktop | 100 | 100 | 77 | 100 | 568 | 0 | 0 | 673 |
| Topics | desktop | 100 | 100 | 77 | 100 | 592 | 0 | 0 | 741 |

The harness then prints "Lighthouse guardrails require investigation" for every
`best practices 77` and four mobile LCP values. **These are the pre-existing
"Ordinary Lighthouse 77" findings already recorded as unwaived external blockers in
`docs/releases/README.md`.** The only failing best-practices audits are
`third-party-cookies` and `inspector-issues`, both traced to
`googleads.g.doubleclick.net` — AdSense, not this codebase, and identical in the peak
build. They are **not resolved by this branch and are not waived by it.**

Note that the 3-run medians here are materially better than the single-run comparison
numbers above (mobile Collection 96 versus 86). Single-run local Lighthouse with live
AdSense is noisy; the cross-version comparison is directionally useful but the
guardrail table is the one to quote.

## Production-host checks, 2026-12-10

Against `https://www.ilovewordsearch.com` (current production `7ba3688`, before this
branch):

| Check | Result |
| --- | --- |
| `/collections/hard-printable-word-searches` | 200, title and H1 as expected |
| `https://ilovewordsearch.com/…` | 301 → `https://www.ilovewordsearch.com/…`, one hop |
| `http://www.ilovewordsearch.com/…` | 301 → `https://…`, one hop |
| `robots.txt` | matches the exported file |
| Cloudflare JS Detections script | present for all user agents |
| Cloudflare Bot Management last configuration change | **2026-07-18**; none between 2026-10-01 and 2026-12-09 (owner-verified 2026-12-11) |
| Hidden `rel="nofollow noopener"` anchor to `/cdn-cgi/content?id=…` | present as the first `<body>` child for `curl`, desktop Googlebot and smartphone Googlebot; absent for a desktop Chrome UA |
| `/cdn-cgi/content?id=test` | **404** |

The archived technical crawl of 2026-12-06 recorded 18 issues on 235 pages: 16
informational `noindex` (the utility shells), one informational `redirect`, one
low-severity `canonical-different`. No material technical defect.

## What was not validated

- **Field Core Web Vitals.** Only local simulated Lighthouse was available. Real-user
  data needs the Search Console Core Web Vitals report.
- **Real devices, real printers, assistive technology, genuine ad serving.** Headless
  Chromium only.
- **Production deployment of this branch.** Nothing on it has been deployed; there is
  no post-deployment evidence and cannot be until an owner releases it.
- **Historical indexing state.** Crawl and URL-inventory archives begin 2026-12-06, so
  no indexing snapshot exists from before or during the November break. The only
  indexing datapoint in the window is the "Submitted and indexed" inspection of the top
  page recorded on 2026-12-09 in the WS-W50-02 package record.
- **Search Console Manual Actions and Security Issues.** Not exposed by the available
  API scope. The owner should confirm both reports are clean.
- **What verified Googlebot actually fetches.** The available Cloudflare token is
  analytics-read-only (`/zones/{id}/bot_management` and `/accounts/{id}/audit_logs`
  both return `Authentication error`), and a spoofed user agent cannot stand in for a
  verified crawler. The owner has since verified the configuration history
  independently — Bot Management last changed 2026-07-18, no changes 2026-10-01 to
  2026-12-09 — which closes the timing question. Confirming the fetched bytes needs
  Search Console → URL Inspection → View crawled page.
