# Post-deployment monitoring and rollback plan

For the two behaviour commits on `release/2026-W50-recovery-reachability`
(`b2cf9cd`, `09d0ee8`). **No ranking recovery is claimed or predicted.** This plan
exists to detect harm and to make a rollback cheap, not to measure a win.

## Measurement conditions

Three overlapping Google updates sit inside the available window:

| Update | Started | Duration |
| --- | --- | --- |
| November 2026 core update | 2026-11-10 | 13 days 20 hours |
| December 2026 core update | 2026-11-24 | in progress at time of writing |
| December 2026 spam update | 2026-12-08 | 1 day 4 hours |

**Any before/after comparison in this period is confounded.** The December core update
had not completed as of 2026-12-10, so site-wide movement in the next few weeks should
be read as algorithmic by default. The eight affected routes have a combined 26
lifetime clicks, so their own movement will never be statistically distinguishable from
noise at a site level either.

Two separate baselines have already been consumed by other releases: `32e06b2` went
live 2026-12-05 and `7ba3688` on 2026-12-10. Attribution before roughly 2026-12-24 is
not credible for anything.

## Pre-deployment record

Before any merge, capture:

| Item | Value |
| --- | --- |
| Last known-good production SHA | `7ba36888c6df34f2d3000514af26f0dcbbfa801b` |
| Last known-good Netlify deploy ID | `6b1a456cb2ab90ea369762fd` (published 2026-12-10T06:24:34.814Z) |
| Netlify site ID | `66aedb4c-b210-45ca-b775-d338d4077dc6` |
| Rollback target named in WS-W50-02 | `471a118` — **do not use.** That record predates this investigation; `7ba3688` is the correct target now |
| Candidate SHA | the exact merge commit, recorded after the fact |

## What to watch, and for how long

### Immediate, within one hour of deployment

Run against the production host and against the Netlify origin. Cloudflare breaks two
of these checks on the production host — see "Known edge artifacts" below.

| Check | Expected |
| --- | --- |
| `BASE_URL=<netlify-origin> npm run audit:routes` | exit 0, "Route audit passed 218 canonical sitemap URLs" |
| `npm run audit:static-host` on the deployed artifact | all 218 routes reachable from `/` |
| `curl -sI https://ilovewordsearch.com/` | 301 to `https://www.ilovewordsearch.com/` in one hop |
| `curl -s https://www.ilovewordsearch.com/sitemap.xml \| grep -c '<loc>'` | 218 |
| `curl -s https://www.ilovewordsearch.com/robots.txt` | byte-identical to the current file |
| `/collections/hard-printable-word-searches` | 200; title, H1, canonical, four ad units unchanged |
| The eight previously orphaned URLs | 200 each |
| Browser console on the home page, the top collection, one puzzle page | no errors at 390 px and 1280 px |

### Days 1–7

| Signal | Source | Act if |
| --- | --- | --- |
| Site clicks and impressions, daily | `search_trend` on `ilovewordsearch`, dimension `total` | Impressions fall below 350/day for three consecutive days (current floor is 366) |
| `/collections/hard-printable-word-searches` daily position | `search_trend`, dimension `page` | Impression-weighted position exceeds 12 for three consecutive days (current band 8.3–9.2) |
| That page's CTR | same | Falls below 8% for three consecutive days (stable at 10–12% through the whole decline) |
| Crawl errors / soft 404s | Search Console Pages report | New "Not found" or "Soft 404" cluster, especially anything under `/cdn-cgi/` |
| Netlify deploy state | Netlify dashboard | Any failed production build |

The CTR trigger is the most informative one on the list. CTR held at 10–12% through a
50% traffic loss, which is what made the ranking diagnosis possible. If CTR moves after
this deployment, something about the snippet or the page's search presentation changed,
and the cause is far more likely to be in the deployment than in an algorithm.

### Days 7–28

| Signal | Source | Expected |
| --- | --- | --- |
| Indexed status of the eight previously orphaned URLs | URL Inspection, one at a time | Each should reach "Submitted and indexed". If any is "Discovered – currently not indexed" after 28 days, linking was not the binding constraint and the page needs an editorial decision, not another link |
| Impressions on the eight URLs | `search_trend`, dimension `page` | Combined baseline is 447 lifetime impressions. Any increase is a weak positive; no increase is **not** evidence of failure |
| Site position | `search_trend`, dimension `total` | Currently 20.0 weekly. Improvement here is far more likely to be the December core update settling than this change |
| Device split | `search_top`, dimension `device` | Desktop share was 86% before the break and 78% after. A further large shift would indicate something new |
| Bing | `search_trend` on the Bing property | Bing's gradual decline predates the Google break by four weeks and is unexplained; watch whether it continues |

### Quarterly

Re-run the comparison in this pack after any large release. The method is reproducible:
build the old and new SHAs in worktrees, export both, and diff the rendered routes. The
scripts used are described in [06-validation.md](06-validation.md).

## Known edge artifacts — do not mistake these for regressions

`www.ilovewordsearch.com` is fronted by Cloudflare with Bot Fight Mode, JavaScript
detections and crawler protection enabled — owner-verified 2026-12-11, last configured
2026-07-18, unchanged between 2026-10-01 and 2026-12-09. Two checks fail against the
production host and pass against the Netlify origin for the same artifact:

1. `BASE_URL=https://www.ilovewordsearch.com npm run audit:routes` fails with **218
   issues, one per page**, all "normal internal link is nofollow" pointing at
   `/cdn-cgi/content`. The static export contains zero `cdn-cgi` references.
2. Headless Chromium receives a page whose print portal renders empty, so `page.pdf()`
   collapses the two-sheet answer-key output to one page.

**Validate these two against the Netlify origin host.** Treat production-host failures
of exactly these two checks as edge artifacts until proven otherwise.

This is also an open item in its own right: the injected hidden
`rel="nofollow noopener"` link to a 404 `/cdn-cgi/content?id=…` URL is served to
Googlebot on every page, and the date it started cannot be read with the available
token. See [04-restoration-matrix.md](04-restoration-matrix.md#i-2--cloudflare-bot-fight-mode--js-detections).

## Rollback

### When to roll back

Immediately, without further analysis, on any of:

- A route returning a non-200 that returned 200 before.
- A canonical, robots directive or sitemap entry differing from the pre-deployment
  capture.
- Ad units missing or overlapping puzzle interaction on any indexable page.
- Wrong grid, broken print, broken PDF, or a missing answer key.
- Widespread browser console errors.
- `/collections/hard-printable-word-searches` CTR below 8% for three consecutive days.

Not a rollback trigger: site-wide click or impression movement. Two core updates are
in flight and this branch does not touch the pages that carry the traffic.

### How

1. Restore Netlify deploy `6b1a456cb2ab90ea369762fd` (SHA `7ba3688`) through the
   Netlify dashboard. This is a provider-level restore and takes effect without a
   build.
2. Verify the eight routes return to their previous state and that
   `/collections/hard-printable-word-searches` is unchanged.
3. Record the incident time, symptoms and affected URLs outside the deployment.
4. Revert the isolated merge only through a reviewed follow-up branch. Per
   `docs/releases/README.md`: never force-push `main`, and never "repair" by changing
   canonicals, deleting content, weakening tests or altering ad safety.

### Reverting only part of it

The two commits are independent of each other in the revert direction:

- Reverting `09d0ee8` alone restores the eight orphans and makes `audit:static-host`
  fail by design, because `b2cf9cd` detects exactly that state. That is a legitimate
  intermediate state on a branch but must not ship.
- Reverting both returns the tree to `7ba3688` behaviour exactly.

So: if the link additions need to go, revert both commits together.

Reverting the content links is cheap — six `relatedCollections` strings and two
`relatedTools` strings. Nothing persists, nothing migrates, no URL changes, no puzzle
seed moves.

## What would change the diagnosis

Two findings would reopen the investigation. A third has been checked and closed.

1. **A manual action or security issue appears in Search Console.** The owner confirmed both reports were clear on 2026-12-11. Reopen the diagnosis if either report changes.
2. **The decline reverses without any deployment.** That would confirm the algorithmic
   reading, and nothing on this branch would deserve credit for it.

**Closed.** Cloudflare configuration. The owner verified on 2026-12-11 that Bot
Management was last changed 2026-07-18, with no changes between 2026-10-01 and
2026-12-09, and that the hidden-link injection is AI Labyrinth rather than Bot Fight
Mode itself. The configuration predates the successful period and did not change during
it, so it cannot explain a step change on 2026-11-13.


## Expedited UI baseline · December 13, 2026

Netlify identifies `160bb44c28198bf64ef65ab109ef048f1417d734`, deploy `6b1c80365ee56b543cc4fb15`, as the currently published commit. Use it as the immediate rollback reference for the expedited release. For each later weekly package, capture the deploy immediately preceding that package and keep the UI and advertising isolation fixes when reverting unrelated features.

The owner's Personal Web Analytics MCP verified the December 1–10 pre-release baseline from its Google Search Console archive. Cohort CTR uses clicks divided by impressions and position is impression weighted. The other-site-pages row is a residual estimate from the property total and the collection's exact-URL report. Google may aggregate property and page impressions differently.

| Google Web cohort | Clicks | Impressions | CTR | Avg. position |
| --- | ---: | ---: | ---: | ---: |
| Entire property | 297 | 5,922 | 5.02% | 19.98 |
| Hard Printable Word Searches | 235 | 2,405 | 9.77% | 9.06 |
| Other site pages, residual estimate | 62 | 3,517 | 1.76% | 27.45 |

The collection was submitted and indexed on the December 9 inspection in the recovery archive. The December 13 rolling sweep observed 249 of 256 inspectable URLs, of which 198 were indexed, 51 excluded, and 7 inspectable URLs had unknown status. Of the exclusions, 21 were intentional and 30 actionable in the archive's classification. The sitemap contained 218 entries. Use the exact canonical URL to monitor the collection and preserve the inspectable inventory denominator for the rest of the site.

AdSense archive data is hostname-level. Track actual impressions and page RPM for the approved production hostname and review preview-host observations alongside it. Keep collection-specific revenue and ad impressions marked unavailable until a separate page-level report supplies them. Store the private hostname revenue baseline outside Git. Collection traffic share cannot establish its revenue share.

Use the exact live deployment timestamp to start post-release observations at the existing 7- and 28-day checkpoints. Compare complete periods over matched weekdays and report device and query mix, seasonal demand and overlapping Google search updates before attributing movement to a release. Keep automated browsing intercepted at the context level and use passive AdSense data from real visits. The maintainers share a weekly maximum of five intentional ad checks for this site.

The expedited release published on December 13 at 7:06:08 p.m. Eastern at `c00d2771cfc8632a4e87be2d990f7a6d07683b29` (Netlify `6b1f32c7bb4b9ba17dece8da`). Use that timestamp to start the existing 7- and 28-day observations. Keep the baseline cohort definitions and note any overlap with the scheduled December 18 release.
