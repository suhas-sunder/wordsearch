# Search Console performance analysis

Source: the local verified archive of the `ilovewordsearch` Google Search Console
property. **The row-level exports are not in this public repository**; they are kept
privately in `~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/data/` and listed in [data/README.md](data/README.md). The aggregate
tables below are the retained evidence. Property totals cover 2025-07-23 → 2026-12-06; page, query, device and
country detail covers 2025-09-30 → 2026-12-06. 382 days carry data. Raw extracts are
in [data/](data/).

Two provider limits apply throughout: Google omits anonymized queries from detail
rows, so query and page tables never sum to the property total; and the archive has a
collection gap from **2026-05-12 to 2026-06-28** where absence of rows is not zero
traffic.

## Site-wide arc

Full weekly series: private `gsc-web-weekly-total.csv`.

| Week starting | Clicks | Impressions | CTR | Avg position |
| --- | --- | --- | --- | --- |
| 2026-08-31 | 46 | 2,116 | 2.17% | 36.6 |
| 2026-09-14 | 281 | 3,909 | 7.19% | 14.7 |
| 2026-10-12 | 454 | 5,687 | 7.98% | 11.5 |
| 2026-10-19 | 520 | 6,919 | 7.52% | 11.3 |
| 2026-10-26 | 522 | 6,799 | 7.68% | 10.9 |
| **2026-11-02** | **534** | **7,864** | 6.79% | 11.3 |
| 2026-11-09 | 400 | 6,598 | 6.06% | 13.2 |
| 2026-11-16 | 211 | 3,801 | 5.55% | 18.1 |
| 2026-11-23 | 226 | 4,323 | 5.23% | 19.6 |
| 2026-11-30 | 213 | 4,088 | 5.21% | 20.0 |

The site peaked in the week of **2026-11-02** and has sat at roughly 40% of peak
clicks since the week of 2026-11-16. Average position moved 11.3 → 20.0.

The longer history matters for one reason: this is a **new site climbing**, not a
mature site plateauing. From launch (2026-07-26) to the peak, clicks went 2 → 534 per
week in fifteen weeks. There is no earlier successful period to restore — the only
successful period is August to early November 2026.

## The break is a single day

Daily series: private `gsc-web-daily-oct13-dec06.csv`.

| Date | Day | Clicks | Impressions | Avg position |
| --- | --- | --- | --- | --- |
| 2026-11-11 | Wed | 88 | 1,168 | 10.1 |
| 2026-11-12 | Thu | 92 | 1,292 | 9.9 |
| **2026-11-13** | **Fri** | **53** | **1,028** | **16.0** |
| **2026-11-14** | **Sat** | **15** | **434** | **28.4** |
| 2026-11-15 | Sun | 14 | 366 | 21.9 |
| 2026-11-16 | Mon | 28 | 571 | 16.5 |

Compare the equivalent weekdays one week earlier: Nov 6 (Fri) 97 clicks / 1,319
impressions, Nov 7 (Sat) 41 / 650. The Friday–Saturday pair halves.

Average position is the tell. It jumps 9.9 → 16.0 → 28.4 in 48 hours and never
returns below 13. A code or indexing defect would normally show as lost impressions
at a stable position, or lost clicks at stable impressions. This is a position move.

## Concentration: one page

Per-page weekly matrix and pre/post comparison: private
`gsc-page-weekly-matrix.csv` and `gsc-page-change-prepost.csv`.

Lifetime clicks by page, top five of 245 pages that have ever had a click:

| Page | Lifetime clicks |
| --- | --- |
| `/collections/hard-printable-word-searches` | 3,571 |
| `/` | 143 |
| `/large-print-word-searches` | 91 |
| `/collections/medium-word-searches` | 62 |
| `/categories/geography-word-searches` | 56 |

Comparing 2026-10-30…11-12 against 2026-11-16…11-29, the site lost 566 clicks.
**438 of them (77%) are from `/collections/hard-printable-word-searches`**, which also
accounts for 3,792 of the 6,800 lost impressions. No other page lost more than 16
clicks. This site is, for search purposes, one page.

That page's own arc:

| Week starting | Clicks | Impressions | CTR | Avg position |
| --- | --- | --- | --- | --- |
| 2026-10-12 | 399 | 3,375 | 11.8% | 5.9 |
| **2026-10-19** | **454** | **3,747** | 12.1% | **5.8** |
| 2026-10-26 | 429 | 3,335 | 12.9% | 5.7 |
| 2026-11-02 | 427 | 4,041 | 10.6% | 6.7 |
| 2026-11-09 | 317 | 3,092 | 10.3% | 7.2 |
| 2026-11-16 | 175 | 1,657 | 10.6% | 8.6 |
| 2026-11-23 | 189 | 1,993 | 9.5% | 9.2 |
| 2026-11-30 | 170 | 1,672 | 10.2% | 9.0 |

**CTR is flat at 10–12% throughout.** Impressions and position moved; the snippet's
ability to earn a click from the positions it holds did not change. That rules out
title, description and structured-data regressions as the mechanism, independently of
the rendered comparison in [03-rendered-comparison.md](03-rendered-comparison.md).

## Did different pages peak under different versions?

Private `gsc-page-peak-by-version.csv` maps each top page's best week onto the version
that was live that week. Every page with meaningful
volume peaked under `1337c56` or `471a118` — the pre-break code:

| Page | Lifetime clicks | Peak week | Peak clicks | Version live |
| --- | --- | --- | --- | --- |
| `/collections/hard-printable-word-searches` | 3,571 | 2026-10-19 | 454 | `1337c56` |
| `/large-print-word-searches` | 91 | 2026-10-26 | 17 | `1337c56` |
| `/collections/medium-word-searches` | 62 | 2026-11-09 | 10 | `471a118` |
| `/categories/geography-word-searches` | 56 | 2026-11-02 | 11 | `1337c56` |
| `/word-search-generator` | 37 | 2026-11-02 | 5 | `1337c56` |

Three low-volume pages nominally peak under `39cfb5e` or the July launch build
(`/categories/books-and-reading-word-searches` at 3 clicks, `/word-search-pdf` at 3,
`/categories/travel-word-searches` at 3). At that volume the "peak" is noise. **No
page shows a version-specific peak that would justify a targeted restoration.**

## Query cluster

Row-level query data is private (`gsc-query-change-prepost.csv`). The aggregate
distribution is the evidence, and it is stronger than any individual row.

Comparing 2026-10-30…11-12 against 2026-11-16…11-29 across 1,357 distinct query rows
present in either period:

| Measure | Value |
| --- | --- |
| Query rows that lost clicks | 152 |
| Query rows that gained clicks | 47 |
| Query-attributed click loss | −342 (the site total is −566; the gap is Google's anonymized queries) |
| Query-attributed click gain | +58 |
| Largest single-query loss | 18 clicks, **5.3%** of the query-attributed loss |
| Top 10 losing queries combined | **31%** of the query-attributed loss |
| Median loss among losing rows | 1 click |
| Rows losing ≥4 clicks | 22 |
| Rows losing ≥2 clicks | 62 |
| Losing rows whose query contains *hard*, *difficult*, *challenging* or *tough* | **112 of 152**, accounting for **86%** of the query-attributed loss |

Token frequency across those 112 losing difficulty-intent variants:

| Token | Rows | Token | Rows |
| --- | --- | --- | --- |
| word | 109 | difficult | 27 |
| printable | 99 | pdf | 21 |
| hard | 81 | adults | 20 |
| search | 78 | puzzles | 15 |
| searches | 29 | extremely | 5 |
| free | 28 | challenging | 3 |

Three things follow.

**There is no collapsed head term.** The worst single query is 5.3% of the loss and the
top ten together are under a third of it. A snippet, title or indexing failure on one
URL produces a concentrated loss; this is diffuse.

**The loss is one intent, not the whole site.** 86% of the query-attributed loss sits
on queries combining a difficulty word with *printable*, *word search* and often *pdf*
or *adults* — the exact intent `/collections/hard-printable-word-searches` was built
for. The other 40 losing rows are small and scattered.

**It is reshuffling, not removal.** 47 rows gained, on the same theme — including an
adults-plus-PDF phrasing that gained 5 clicks and a short `word search pdf` phrasing
that gained 2. Queries the page still ranks for kept their CTR. Nothing disappeared
from the index.

For the competitive investigation, the affected cluster is defined as those 112 losing
difficulty-intent rows, of which 22 lost four or more clicks. The owner's brief refers
to "approximately 40 query variants"; that corresponds to the rows with a material
loss plus their close permutations, and the 22-row and 62-row thresholds above bound
it from either side.

## Device and country

Private `gsc-device-country-change.csv`.

| Device | Clicks before → after | Impressions change |
| --- | --- | --- |
| Desktop | 913 → 395 | **−50%** |
| Mobile | 82 → 38 | −16% |
| Tablet | 8 → 4 | −3% |

| Country | Clicks before → after | Impressions change |
| --- | --- | --- |
| USA | 694 → 216 | **−65%** |
| United Kingdom | 51 → 15 | −46% |
| Canada | 58 → 23 | −22% |
| Australia | 34 → 19 | −23% |
| Philippines | 21 → 20 | **+23%** |
| Malaysia | 19 → 33 | **+94%** |
| New Zealand | 9 → 12 | **+36%** |
| Ireland | 5 → 8 | **+48%** |

This is the most diagnostic cut in the whole dataset. A deployed defect, a broken
canonical, a crawl block or an ad-layout problem degrades every market and every
device roughly equally, because every visitor gets the same static HTML from the same
CDN. A loss of 65% in the United States and 50% on desktop, while four other
English-speaking markets *grow*, is a ranking change in one market's results.

Desktop carried **86%** of this site's impressions in the pre-break window
(12,796 of 14,869) and **78%** after (6,366 of 8,124), so a desktop-weighted change
dominates the site total.

## Other search surfaces

**Bing** (private `bing-weekly-total.csv`) declined on a
different schedule: impressions peaked in the week of 2026-10-12 at 3,529 and fell
gradually — 2,606, 2,159, 2,886, 2,019, 1,813, 1,546, 1,333 by 2026-11-30. Clicks
peaked earlier still, in the week of 2026-09-28 at 144. Bing's decline starts about
four weeks before Google's and has no step change. The two engines are not reacting to
the same event, which further weakens any single site-side explanation.

**Image search**: 0 clicks in every week on record, 18–49 impressions per week, flat
through the break. Not a factor.

**Discover, News, Google News, Video**: no rows.

## Seasonality

Year-on-year comparison is unavailable in any useful form. In November 2025 the site
had 0–2 clicks per week and 3–21 impressions; there was no content to compare. The
seasonal hypothesis also fails on internal grounds: the lost queries are evergreen
difficulty terms ("hard word search printable"), not seasonal ones, and genuinely
seasonal demand in mid-November would be rising into the Christmas window, not halving.

## What the data supports

Established:

1. The break is 2026-11-13, not a gradual slide, and not November 6.
2. No production deploy occurred between 2026-11-06 13:36 UTC and 2026-11-18 05:33 UTC.
3. 77% of the loss is one URL; its CTR is unchanged; its position moved ~3 places.
4. The loss is US- and desktop-concentrated with several markets growing.
5. Google's November 2026 core update began 2026-11-10 and ran 13 days 20 hours; the
   December 2026 core update began 2026-11-24 and the December spam update ran 2026-12-08.

Plausible but not established:

6. That the November and December core updates are the cause. The timing, shape,
   market concentration and position-only movement all fit, and no alternative on the
   deploy timeline does — but Google does not confirm per-site impact, and this
   remains an inference.

Excluded:

7. Cloudflare configuration. Owner-verified 2026-12-11: Bot Management was last changed
   **2026-07-18**, with **no** changes between 2026-10-01 and 2026-12-09, and the
   hidden-link injection is AI Labyrinth behaviour. It predates the successful period
   and did not change during it.

Not establishable from the data available to this pack:

8. Competitor gains or US desktop SERP-layout changes on these queries. This is what
   the competitive investigation in [10-competitive-analysis.md](10-competitive-analysis.md)
   addresses directly, with its own separate evidence standard.
9. What bytes verified Googlebot fetches, as distinct from what a spoofed user agent
   receives.
