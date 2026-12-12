# 16 — Advertising experiments P-1 and P-2: implementation and measured results

Two candidates from [`13-advertising-performance.md`](https://github.com/suhas-sunder/wordsearch/blob/investigation/advertising-performance/docs/recovery/13-advertising-performance.md) (on `investigation/advertising-performance`), each
implemented on its own experimental branch and measured.

> **Owner decision, 2026-12-11: both are deferred indefinitely, pending stronger evidence.**
> Neither is scheduled and no pull request is open for either. These branches are retained
> so the implementations and their measurements are not lost.
>
> The deferral is consistent with what the measurements actually support. P-1 buys 36 px at
> no measured cost but no measured benefit either. P-2 shows a repeatable Speed Index gain
> on one route only, and its two most important questions — consent behaviour and fill
> rate — **cannot be answered without production serving.** Revisit only if that evidence
> becomes available.
>
> **Current Auto ads settings are retained**, also by owner decision. The console steps in
> the final section stay recorded for reference only; no change is requested.

- **P-1** — `experiment/ads-p1-wrapper-padding`
- **P-2** — `experiment/ads-p2-deferred-initiation`

Nothing here disables advertising or consent, reduces inventory, or changes a publisher
or slot identifier.

---

## Measurement conditions, stated before the numbers

Every figure below is from the **local static export**, served from `out/` on separate
ports so builds could be measured in the same browser session back to back. Lighthouse
used identical configurations throughout: `formFactor: mobile`,
`screenEmulationMetrics.mobile`, `throttling.mobileSlow4G`, `throttlingMethod: "simulate"`,
3 runs per build per route.

**These are not production-equivalent absolute numbers.** FCP here is 1,051 ms against the
4,700 ms measured on production in `13-advertising-performance.md`, because production
adds Cloudflare, the real network and Auto ads. Only the **difference between builds on
the same harness** is meaningful, and that is all that is claimed.

**Two things could not be measured locally at all:**

1. **Consent / CMP behaviour.** Across every run, `fundingchoicesmessages.google.com`
   requests were **zero**. Google's consent message is not served to a `127.0.0.1` origin.
   The consent claims below rest on code reasoning and on a test that fails if the loader
   waits for interaction — not on an observed consent dialog.
2. **Fill rate and revenue.** No production serving, so **no revenue claim is made in
   either direction.**

---

## P-1 — wrapper padding

### What it does

`.ad-top-region` 20/24 px → **16/20 px** and `.ad-below-header-region` 30/34 px →
**16/20 px**, mobile only.

A live slot carries `border-color: transparent` (`.ad-slot-live`), so **this padding is
the only thing separating the unit from page content.** That sets the floor: the padding
cannot go to zero without the ad becoming visually continuous with the page, which is both
a policy and a mis-click concern. The original estimate of "up to ~110 px" assumed removing
almost all of it. **That estimate was wrong**, and the honest recoverable figure is smaller.

Desktop is untouched: a `@media (min-width: 640px)` rule restores the original
below-header padding, so every measured desktop value is identical to `main`.

### Measured — [`data/advertising-experiment-geometry.csv`](data/advertising-experiment-geometry.csv)

Three routes, 390 px and 1280 px, real Chromium:

| Measure, 390 px | main | P-1 |
| --- | --- | --- |
| `.ad-top-region` height | 94 px | **86 px** |
| `.ad-below-header-region` height | 114 px | **86 px** |
| Both regions together | 208 px | **172 px (−36 px)** |
| Slot heights, all six positions | 50/0/50/250/0/50 | **identical** |
| First puzzle card, collection page | 1,529 px | **1,493 px** |
| Horizontal overflow | 0 | 0 |

| Measure, 1280 px | main | P-1 |
| --- | --- | --- |
| Both regions together | 300 px | **300 px — unchanged** |
| First puzzle card | 1,212 px | **1,212 px — unchanged** |

**Separation did not get worse anywhere.** Minimum vertical gap from any ad slot to the
nearest text-bearing element outside its wrapper:

| Route, 390 px | main | P-1 |
| --- | --- | --- |
| `/collections/hard-printable-word-searches` | 13 px | **15 px** |
| `/word-searches/science/biology-word-search` | 38 px | 32 px |
| `/` | 5 px | 5 px |

The tightest gap on the site (5 px, home page) is unchanged — it comes from a different
wrapper that P-1 does not touch.

### Performance: neutral, as expected

| Collection page, 3 runs | main | P-1 |
| --- | --- | --- |
| FCP | 1,051 ms ×3 | 1,051 ms ×3 |
| Speed Index | 1,760 / 1,760 / 1,801 | 1,737 / 1,742 / 1,753 |
| CLS | 0 | 0 |
| Requests | 45–47 | 44–45 |
| Total bytes | 617–621 KB | 614–617 KB |
| First ad request | 129–159 ms | 127–131 ms |

The Speed Index difference is inside run-to-run noise and LCP is bimodal (2,402 / 2,818 ms)
in **both** builds. **P-1 is a layout change, not a performance change.** Its entire value
is 36 px of mobile vertical space at no measured cost.

### Gates

`audit:content`, `lint`, `typecheck`, `test` (758/758), `build`, `test:route-ad-contract`,
`test:ads` (9 eligible routes × 5 viewports, 14 ad-free routes), `test:navigation`
(including no ad-geometry overlap), `test:a11y` — all pass.

---

## P-2 — deferred ad initiation and below-fold units

### What it does, and the constraint that shaped it

There is **no separate CMP script in this repository.** Google's consent message is
delivered by `adsbygoogle.js` itself. Deferring that script therefore defers consent, so
a design that waits for a user interaction would mean **a visitor who reads the page and
leaves is never offered a consent choice.** That is precisely the outcome the owner ruled
out, and it is why P-2 does not gate anything on interaction.

Two separate changes:

1. **The loader yields past first paint** — `requestIdleCallback` with a **1,500 ms
   timeout cap**, falling back to a plain `setTimeout(1500)` where `requestIdleCallback`
   is unavailable (Safari). It always loads. It never waits for input. The script also
   gets `fetchPriority = "low"`, a standard attribute, so it does not compete with the
   page's own critical CSS and JS.
2. **Below-fold units wait until they are near the viewport** — each unit's
   `adsbygoogle.push({})` is held behind an `IntersectionObserver` with a 600 px
   `rootMargin`. A unit already within a screen-and-a-bit of the viewport pushes
   immediately, so **the first screen is unaffected for a visitor who never scrolls**.
   Without `IntersectionObserver`, it pushes immediately.

On Google-supported mechanisms, stated plainly: AdSense publishes no lazy-load API for
manual `ins.adsbygoogle` units — `enableLazyLoad` belongs to GPT, which this site does not
use. Holding the `push` is a widely used pattern but it is **not** a documented AdSense
feature, and that is a genuine risk to weigh. `async` (already in place) and
`fetchpriority` are standard and documented.

### Measured — real browser request traces

[`data/advertising-experiment-requests.csv`](data/advertising-experiment-requests.csv),
390 px, collection page, requests counted from navigation start:

| Build | Scenario | Ad requests | Ad KB | First ad | Loader start | Units requested |
| --- | --- | --- | --- | --- | --- | --- |
| main | never scrolls | 11 | 264 | 197 ms | 197 ms | 4 of 4 |
| main | scrolls to bottom | 11 | 264 | 226 ms | 226 ms | 4 of 4 |
| **P-2** | never scrolls | **9** | 262 | 160 ms | 160 ms | **2 of 4** |
| **P-2** | scrolls to bottom | **13** | 264 | 168 ms | 168 ms | **4 of 4** |

Read honestly:

- **The below-fold deferral works.** A non-scrolling visitor triggers 2 units instead of 4.
- **It is a delay, not a drop.** Scrolling restores all 4.
- **A scrolling visitor makes slightly more requests** (13 vs 11), because deferred units
  request separately instead of batching. Total bytes are unchanged.
- **The loader idle-yield has no measurable timing effect on this harness.**
  `requestIdleCallback` fires almost immediately when the main thread is idle on a fast
  local page. The original hypothesis that deferral would recover part of the 4.7 s
  production FCP is **not demonstrated here** and remains unproven.

### Measured — Lighthouse, 3 runs per build per route

[`data/advertising-experiment-lighthouse.csv`](data/advertising-experiment-lighthouse.csv).

`/collections/hard-printable-word-searches`:

| Metric | main | P-2 |
| --- | --- | --- |
| **Speed Index** | 1,760 / 1,760 / 1,801 | **1,524 / 1,534 / 1,539** |
| FCP | 1,051 ×3 | 1,051 ×3 |
| LCP | 2,402 ×3 | 2,402 ×3 |
| CLS | 0 | 0 |
| TBT | 113 / 115 / 117 | 96 / 117 / 131 |
| Requests | 45 / 45 / 47 | 42 / 42 / 43 |
| Ad requests | 11 / 11 / 13 | 8 / 8 / 9 |
| Total bytes | 617 / 617 / 621 KB | 613 / 613 / 615 KB |
| First ad request | 129 / 129 / 159 ms | 154 / 158 / 158 ms |

**Speed Index improves by about 230 ms (−13%), with no overlap between the two sets of
runs.** FCP, LCP and CLS are unchanged. The first ad request lands about 25 ms later.

`/word-searches/science/biology-word-search`:

| Metric | main | P-2 |
| --- | --- | --- |
| Speed Index | 1,674 / 1,927 / 1,939 | 1,602 / 1,609 / 1,859 |
| TBT | 287 / 381 / 406 | 303 / 311 / 384 |
| Ad requests | 8 / 9 / 9 | 8 / 8 / 9 |

**The ranges overlap, so there is no clear win on this route.** The puzzle page has fewer
eligible below-fold units and is dominated by 287–406 ms of blocking time. **The benefit
is route-dependent and appears where several below-fold units exist** — which is also where
the original problem was measured.

### The gate was strengthened, not relaxed

`test:ads` failed on P-2 at first, correctly: it waited for every eligible unit to request
on load, which is exactly the contract P-2 changes. Rather than relax it,
`tests/e2e/monetization-placeholders.mjs` now asserts **more** than before:

1. **Before any scrolling or input** — at least one unit has requested **and**
   `adsbygoogle.js` has been requested. This is the consent guarantee in test form.
2. **After scrolling through the page** — every eligible unit has requested, proving
   deferral is a delay and not a silent drop.

**Verified that the new assertion bites.** A deliberately interaction-gated variant of the
loader was built and served, and the gate rejected it on every eligible route:

```
mobile /: the AdSense loader did not start without user interaction
mobile /word-search-generator: the AdSense loader did not start without user interaction
mobile /collections/hard-printable-word-searches: the AdSense loader did not start without user interaction
…
```

That variant was then discarded. The same updated gate also passes unchanged against
`main`, so it is not tailored to P-2.

### Gates

`audit:content`, `lint`, `typecheck`, `test` (758/758), `build`,
`test:route-ad-contract`, `test:ads` — all pass.

---

## What still needs production evidence before either ships

| Question | Why it cannot be answered here |
| --- | --- |
| Does the consent message still appear promptly, and before personalised ads? | No CMP is served to a localhost origin; zero consent requests in every run |
| Does fill rate change for below-fold units? | Requires real serving over days |
| Does revenue change? | Same. **No neutrality claim is made** |
| Does the Speed Index gain survive the real network and Cloudflare? | Local numbers are not production-equivalent in absolute terms |

A safe way to get that evidence is to ship **P-1 alone first** — it is layout-only,
measurably performance-neutral, and does not touch request timing — and keep P-2 on its
branch until its consent behaviour has been observed on the real domain.

---

## Auto ads: no code-side solution exists

`13-advertising-performance.md` found a sixth `ins.adsbygoogle` with class
`adsbygoogle-noablate` at **y = 720 px, 124 px tall** on production, between the hero and
the card grid. It is not one of the six placements in `ADSENSE_UNITS`.

Confirmed again here: the repository declares **four** slot ids on the collection page and
contains **no** Auto-ads page-level call, no `data-ad-frequency`, no
`enable_page_level_ads`. The extra unit is injected by AdSense itself and **cannot be
controlled from this codebase.** Locally it does not appear at all, because Auto ads only
inject on the verified domain.

### Exact dashboard steps

To review what Auto ads are doing:

1. AdSense → **Ads** → **By site** → `ilovewordsearch.com` → the pencil / **Edit** icon.
2. The **Auto ads** panel shows the master toggle and per-format switches (In-page,
   Anchor, Vignette, Side rail, In-article, In-feed).
3. **Ad load** sets how many Auto ads may appear. Lowering it reduces injected units
   site-wide without turning the feature off.

To stop Auto ads injecting on the collection pages only, without affecting the rest of the
site:

4. Same **Edit** screen → **Manage** (or **Exclusions**, depending on the current console
   wording) → **Add exclusion**.
5. Enter the page group `/collections/*` and save. AdSense will stop placing Auto ads on
   URLs matching it; the four manually placed units are unaffected because exclusions apply
   only to Auto ads.

Both are reversible and neither touches the manual units. Which to choose is a revenue
judgement: the injected unit sits above the puzzle cards and may be earning well. **It is
not recommended here either way** — the point is that it is 124 px of above-the-cards
furniture that nobody in the codebase chose, and the decision should be deliberate.

An alternative worth knowing: the `data-no-auto-ads` / `google-anno-skip` style page
attributes are **not** a supported way to exclude Auto ads from AdSense display; the
exclusion must be set in the console. There is no code change that achieves it.
