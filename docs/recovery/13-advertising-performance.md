# Advertising and performance investigation

Measured 2026-12-11 against **production** `https://www.ilovewordsearch.com`, page
`/collections/hard-printable-word-searches`, in Chromium 154.

**No advertising behaviour was changed by this investigation. No code on any protected
path was touched.** Google CMP, consent enforcement, ad policy compliance and revenue
potential are all intact. This document measures, names candidates, and hands the
decisions over.

This is an ad-first site. Nothing here proposes disabling ads or consent, blindly cutting
inventory, or introducing billing.

## The envelope, measured

Lighthouse mobile, simulated slow 4G, single runs. The only difference between the two
rows is Lighthouse's `blockedUrlPatterns`; **no code changed**.

| Scenario | Perf | FCP | LCP | Speed Index | TBT | KB | Requests | Third-party | Ad/CMP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **A — as served today** | **58** | 6,380 ms | 7,647 ms | 6,380 ms | 155 ms | 1,358 | 119 | 88 | 67 |
| **B — ad + CMP hosts blocked** | **95** | 1,696 ms | 2,768 ms | 1,696 ms | 70 ms | 345 | 29 | 2 | 1 |

So the advertising and consent stack currently costs, on mobile at slow 4G:

- **+4,684 ms first contentful paint**
- **+4,879 ms largest contentful paint**
- **+1,013 KB and +90 requests**
- **−37 Lighthouse performance points**

B is a **bound, not a proposal.** It is what the page would do with no ads at all, which
is not the business the site is in. The useful question is how much of that 4.7 s can be
recovered while still serving the same inventory.

## Where the requests actually go

One real mobile page load, by host, 93 responses and 973 KB of declared content:

| Responses | Declared KB | Category | Host |
| --- | --- | --- | --- |
| 30 | 245 | first party | `www.ilovewordsearch.com` |
| 15 | 0 | **consent (CMP)** | `fundingchoicesmessages.google.com` |
| 13 | 410 | advertising | `pagead2.googlesyndication.com` |
| 11 | 128 | advertising | `googleads.g.doubleclick.net` |
| 5 | 0 | fonts, **from inside ad iframes** | `fonts.googleapis.com` |
| 5 | 125 | fonts, **from inside ad iframes** | `fonts.gstatic.com` |
| 4 | 19 | advertising | `tpc.googlesyndication.com` |
| 3 + 2 | 27 | advertising | `ep1/ep2.adtrafficquality.google` |
| 2 + 1 | 18 | advertising support | `www.google.com`, `www.gstatic.com` |
| 1 | 0 | edge analytics | `static.cloudflareinsights.com` |
| 1 | 0 | advertising | `ad.doubleclick.net` |

**63 of 93 responses are advertising or consent.** First-party content is 30 responses
and 245 KB.

## Item by item

### Font self-hosting — **already done, nothing to change**

`app/layout.tsx:2` uses `next/font/google` for Inter, Source Serif 4 and Atkinson
Hyperlegible Next, which **self-hosts at build time**. The exported HTML references
`/_next/static/media/*.woff2` and contains **no** `fonts.googleapis.com` reference.

The 10 font requests and 125 KB in the table above are issued **from inside AdSense
creative iframes**, not by our page. They are not ours to self-host, and blocking them
would mean blocking ad creatives.

**Finding: no action available or needed.** This item is closed.

### Ad units that cannot be filled — **already gated, nothing to change**

`lib/monetization/adsense.ts:35` gates `sidebar-left` and `sidebar-right` to
`(min-width: 1600px)`, so a phone requests **4** units, not 6. Verified: 4 rendered
`ins.adsbygoogle` on the collection page at 390 px.

**Finding: already correct.** This item is closed.

### Unnecessary third-party requests — **one owner-side item**

Everything third-party except one beacon is advertising, consent or ad-creative fonts.
The exception is `static.cloudflareinsights.com` (1 request, 0 KB declared) — Cloudflare
Web Analytics. It is cheap, but it is a dashboard toggle rather than code, and the site
already has Search Console, Bing, AdSense and PostHog-era analytics in the owner's
stack.

**Candidate O-1 (owner, Cloudflare dashboard):** decide whether Cloudflare Web Analytics
is still wanted. Expected saving: one request. Listed for completeness, not impact.

### Above-fold advertising placeholder footprint — **108 px of chrome for 96 px of ads**

Measured at 390 px on production:

| Wrapper | Region height | Slot | Unit | Padding |
| --- | --- | --- | --- | --- |
| `.ad-top-region` | **94 px** | 50 px | 48 px | 20 px top / 24 px bottom |
| `.ad-below-header-region` | **114 px** | 50 px | 48 px | 30 px top / 34 px bottom |

The two regions above the puzzle cards occupy **208 px** to present **96 px** of actual
advertising. **112 px is wrapper padding.**

**Candidate P-1:** reduce the mobile padding on these two wrappers. It changes no fill
detection, no suppression, no overlay and no placeholder policy — but the release
directive protects "wrappers" explicitly, so it is **owner-decision only**. Expected
gain: up to ~110 px of vertical space above the puzzle cards at 390 px, with no change to
ad size, count, position or viewability.

### An Auto-ads unit nobody placed

A third `ins.adsbygoogle` with the class `adsbygoogle-noablate` appears at **y = 720 px,
124 px tall**, between the hero and the card grid. It is **not** one of the six
placements in `ADSENSE_UNITS` — it is injected by AdSense Auto ads.

**Candidate O-2 (owner, AdSense console):** decide whether Auto ads should keep placing
units on collection pages. It adds 124 px above the puzzle cards and is invisible to the
codebase, so no code change can control it. This is worth a deliberate decision either
way: it may be earning well, and it may also be the single largest piece of
above-the-cards furniture that nobody chose.

### Main-thread blocking — **small, and not the problem**

Total blocking time is **155 ms** as served and **70 ms** with ads blocked. The ad and
CMP stack adds ~85 ms of main-thread work. That is minor and not worth optimising.

**The cost is network, not CPU:** +1,013 KB and +90 requests competing for a throttled
connection during first paint. Any intervention should target *when* those requests
start, not how much script executes.

### Below-fold loading and request prioritisation — **the one with real headroom**

`components/layout/AdSense.tsx:137-160` injects the AdSense loader in a `useEffect` on
mount, so roughly 67 ad and consent requests begin the moment React hydrates — directly
competing with the page's own CSS, JS and fonts for a throttled connection.

**Candidate P-2:** start the loader on the first of: `requestIdleCallback`, first user
scroll or interaction, or a hard timeout cap so it always loads. Units below the fold
would additionally wait for an `IntersectionObserver`. Consent must still be resolved
before personalised ads, so the CMP keeps its current ordering relative to the ad loader.

**This is protected advertising behaviour and is not implemented here.**

**Honest limitation on sizing it.** The 58 → 95 envelope is reliable. An attempt to size
deferral by delaying the ad responses with CDP interception produced **untrustworthy
numbers** — that run measured FCP 1,064 ms as served, against Lighthouse's 6,380 ms,
because real CDP throttling with an early `commit` wait does not reproduce Lighthouse's
simulated dependency graph. The honest statement is:

> Deferral lands somewhere between 58 and 95, and **the only way to size it is to build
> a variant that defers the loader and run the same Lighthouse configuration against it.**

That requires implementing a change to protected behaviour, which needs approval first.
That is the decision this document is asking for.

## Candidate summary

| ID | Candidate | Owner / code | Expected effect | Measurable how | Status |
| --- | --- | --- | --- | --- | --- |
| **P-2** | Defer the ad loader to idle / first interaction, with a timeout cap; `IntersectionObserver` for below-fold units | Code, **protected** | The large one. Recovers part of 4.7 s FCP without reducing inventory | Build the variant, re-run the exact Lighthouse configuration in the table above, and compare fill rate against a production-equivalent real-network check | **Needs approval before implementation** |
| **P-1** | Reduce mobile padding on the two above-fold ad wrappers | Code, **protected** (wrappers) | Up to ~110 px of vertical space above the puzzle cards; no change to ad size, count or position | Re-run the 390 px geometry measurement in this document | **Needs approval** |
| **O-2** | Decide whether Auto ads should place units on collection pages | Owner, AdSense console | Removes or keeps a 124 px unit above the cards | Re-run the geometry measurement | **Owner decision** |
| **O-1** | Decide whether Cloudflare Web Analytics is still wanted | Owner, Cloudflare dashboard | One request | Host census in this document | **Owner decision** |
| — | Self-host fonts | — | **Already done** via `next/font/google`; remaining font requests come from ad iframes | — | **Closed** |
| — | Stop requesting unfillable units | — | **Already done**; sidebars gate to ≥ 1600 px, phones request 4 units | — | **Closed** |

## What this does not claim

- **It does not explain the ranking loss.** That was desktop-concentrated and mobile
  impressions fell only 16%, and three of the competitors measured in
  [10-competitive-analysis.md](10-competitive-analysis.md) rank with worse mobile
  performance than ours. This is a product-quality finding.
- **It does not estimate a revenue impact**, in either direction. Deferral can reduce
  impressions from very short sessions and can raise viewability; neither can be
  established from here. A production-equivalent real-network check with real fill data
  is the only honest way to find out, as the protected directive already requires.
- Single Lighthouse runs are noisy. The 37-point gap is far larger than run-to-run
  variance, but the individual millisecond figures are indicative.
