# Competitive search-intent analysis — the hard printable cluster

Date of all measurements: **2026-12-11**. Target intent: the 112 losing
difficulty-intent query rows identified in
[02-search-console-analysis.md](02-search-console-analysis.md), 86% of the
query-attributed loss. Our page under examination:
`/collections/hard-printable-word-searches`.

This document separates three things and never mixes them:

- **Objective** — measured directly, reproducible from the data files.
- **Plausible** — a reasonable reading of objective findings, not proven.
- **Not establishable** — named explicitly rather than guessed at.

**Nothing here claims to identify a Google ranking signal.** The purpose is to find
where competitors serve the searcher better, so the product can be made better.

## Method and its limits

Result sets came from six searches on the cluster's phrasings, run through the
assistant's US web search. **This is a sample of what a search engine returns, not a
verified Google organic ranking for a given locale, device or signed-in state**, and
it cannot show AI Overviews, People-Also-Ask or ad blocks. Treat the competitor *set*
as reliable and any implied *order* as not.

Each page was then loaded once per viewport in Chromium 154 through Playwright, at
390 × 844 with a Pixel 7 user agent and at 1280 × 900, and measured. Domain ages come
from RDAP. Inventory counts come from each site's own sitemap.

Evidence files: `data/competitive-page-measurements.csv`,
`data/competitive-lighthouse-mobile.csv`, `data/competitive-domain-age.csv`,
`data/competitive-inventory.csv`, `data/pdf-and-answer-key-access.csv`,
`data/our-page-performance-isolation.csv`, `data/our-page-request-breakdown.csv`.

## Who ranks — objective

Twenty distinct domains appeared across the six searches. Appearance counts:

| Domain | Appearances | Domain | Appearances |
| --- | --- | --- | --- |
| wordsearchzen.com | 5 | printablegen.com | 2 |
| jigsawmake.com | 5 | 101planners.com | 2 |
| modernwordsearch.com | 3 | largeprintwordsearches.com | 2 |
| printpuzzlelab.com | 3 | wordsearchprints.com | 2 |
| brightsprout.com | 3 | armchairpuzzles.com | 2 |
| craftandsolve.com | 3 | printablee.com | 2 |
| rapidwordsearch.com | 3 | brainzilla.com | 2 |
| thedigitalprinties.com | 3 | elitewordsearch.com | 2 |
| | | marysprintables.com, wordmint.com, growingplay.com, crayonsandcravings.com | 1 each |

**`ilovewordsearch.com` appeared in none of the six result sets.** Consistent with an
impression-weighted position of 9.0 and a page-one tail placement, but not proof of it.

Two of the pages the search engine returned do not work:

| URL | State on 2026-12-11 |
| --- | --- |
| `rapidwordsearch.com/printable/hard-word-search-puzzles/` | **HTTP 404** |
| `elitewordsearch.com/hard-word-search` | **DNS does not resolve** (`ERR_NAME_NOT_RESOLVED`) |

That is objective and worth stating plainly: the index for this cluster contains dead
pages, so the bar being cleared is not uniformly high.

## Domain age — objective, and it falsifies the easy explanation

| Registered | Domain |
| --- | --- |
| 2014-09-10 | wordmint.com |
| 2015-04-02 | 101planners.com |
| 2015-11-26 | brainzilla.com |
| 2016-04-25 | printablee.com |
| 2021-07-16 | brightsprout.com |
| 2023-06-14 | marysprintables.com |
| 2024-08-20 | wordsearchzen.com |
| 2024-09-10 | craftandsolve.com |
| 2024-12-27 | jigsawmake.com |
| 2025-09-07 | elitewordsearch.com |
| **2025-09-28** | **ilovewordsearch.com** |
| 2025-09-30 | wordsearchprints.com |
| 2026-03-20 | printablemake.com |
| 2026-04-23 | printablegen.com |
| 2026-05-09 | thedigitalprinties.com |
| 2026-05-16 | rapidwordsearch.com |
| 2026-05-29 | printpuzzlelab.com |
| 2026-05-30 | armchairpuzzles.com |
| 2026-08-02 | modernwordsearch.com |
| 2026-08-08 | largeprintwordsearches.com |

**Nine of the nineteen other domains are younger than ours.** `modernwordsearch.com`
was registered **four months** before this measurement and ranks for the cluster's
core phrasings with 276 sitemap URLs. `largeprintwordsearches.com` is younger still.

**Objective conclusion: domain age cannot be the differentiator in this SERP.** Pages
on four-month-old domains are outranking a fifteen-month-old domain. That makes
"build authority and wait" a weak plan and page-level quality a strong one.

## Inventory and topical breadth — objective

| Domain | Sitemap URLs | Hard puzzles the landing page offers |
| --- | --- | --- |
| wordsearchzen.com | 3,107 | 26 |
| 101planners.com | 1,237 | generator-driven |
| wordsearchprints.com | 794 | collection |
| modernwordsearch.com | 276 | **230** |
| **www.ilovewordsearch.com** | **218** | **16** |
| thedigitalprinties.com | 142 | 15 |
| jigsawmake.com | 119 | **100** (4 PDF volumes) |
| printablegen.com | 103 | 1 + generator |
| largeprintwordsearches.com | 98 | 2 |
| craftandsolve.com | 39 | 3 |
| brightsprout.com | 20 counted (15-sitemap index, undercount) | 32 |

We sit mid-pack on site size and **near the bottom on puzzles offered for the
intent**: 16, against 230, 100, 32 and 26 above us. Two sites rank with 2 and 3
puzzles, so count alone is not decisive — but a searcher comparing "16 hard puzzles"
with "230 hard puzzles, answer key on page 2" has an obvious reason to prefer the
latter.

## The first screen — objective, and this is the finding that matters most

Full above-the-fold text at 390 × 844, verbatim, in document order.

**Ours (687 characters):**

> i 💚 WordSearch Search from the menu Search Find a puzzle Home Printable Play Online
> Generator Categories Large Print Teachers Guides Formats and audiences Kids Adults
> Worksheets PDF puzzles Discover more Word Searches **Advertisements** Home Categories
> Hard Printable Word Searches Reviewed collection · 16 puzzles Hard Printable Word
> Searches Choose a Hard puzzle to print or play online. A focused set of larger, denser
> puzzles with twenty terms, reverse paths, diagonals, and solutions. Choose and use
> Choose a topic below, then select Print this puzzle or Download PDF on its puzzle
> page. Select Answer key page to include the matching solution. Browse 16 puzzles
> Create a custom puzzle

**armchairpuzzles.com (405 characters):**

> A A A Play Hard word searches to print S O A D C C A U O E E D L R O W V S H A E T U H
> A H L I R A D O A R C O H S B N R L D E C E M B E R … Today's hard sheet The Nobel
> Peace Prize Ceremony in Oslo **Print this puzzle** Or play it online **Answer key on
> page two** Large print Challenging & Expert **Free, no sign-up**

**modernwordsearch.com (524 characters):**

> Free printable puzzles / PDF + answer key Home Hard Word Searches Printable Hard Word
> Search Puzzles **230 puzzles at this level · Last updated: November 18, 2026** These
> hard word search printables are built for experienced solvers: larger grids, words
> running in all eight directions (reversed ones included) and word lists with dense
> overlaps, so there are no easy giveaways. **Every puzzle is a free PDF for A4 or US
> Letter, with the answer key on page 2.**

**largeprintwordsearches.com (409 characters):**

> Large Print WordSearches Seasonal Months Themes For Seniors Make Your Own Large print
> word searches › Hard Hard Large Print Word Search Long words hidden in all eight
> directions — including backwards and diagonal — in 18×18 grids. Challenging, but still
> set in big, clear type. **2 puzzles · 44 words · 18 × 18 grids · Free to print and
> photocopy, with every answer key included as page two of its PDF. Puzzle 1**

Measured differences, all objective:

| Measure | ilovewordsearch | armchair | modernws | largeprint |
| --- | --- | --- | --- | --- |
| Above-fold characters | 687 | 405 | 524 | 409 |
| Characters of site navigation before any page content | **231 (34%)** | ~30 | ~45 | ~60 |
| The word "Advertisement(s)" appears above the fold | **yes, before the H1** | no | no | no |
| A puzzle is visible in the first screen | **no** | **yes, the grid itself** | no | **yes, "Puzzle 1"** |
| Grid size stated above the fold | no | no | **yes** | **yes (18×18)** |
| Word count stated above the fold | "twenty terms" | no | no | **yes (44 words)** |
| Where the answer key is, stated above the fold | no | **yes** | **yes (page 2)** | **yes (page two)** |
| "Free" / "no sign-up" stated above the fold | no | **yes** | **yes** | **yes** |
| Puzzle count stated above the fold | yes (16) | no | **yes (230)** | yes (2) |
| First print/PDF control, document Y at 390px | **1,529 px** | 652 px | 55,447 px | **16 px** |
| First print/PDF control, document Y at 1280px | 22 px | 10 px | 53 px | 16 px |

Two things stand out.

**Our first screen is one third navigation and contains an advertising label before
the page's own heading.** No competitor in the set does that.

**Our page tells the visitor to go somewhere else to get what they came for**: "Choose
a topic below, then select Print this puzzle or Download PDF on its puzzle page."
That sentence is accurate and was a deliberate clarity improvement in WS-W50-02, but it
describes a two-step journey where competitors describe a one-step one.

## Access to printable puzzles and PDFs — objective

| Site | Direct `.pdf` links on the landing page | Interactions to a PDF |
| --- | --- | --- |
| thedigitalprinties | **30** | 1 |
| wordsearchzen | **26** | 1 |
| jigsawmake | 4 | 1 |
| craftandsolve | 3 | 1 |
| modernwordsearch | 0 (per-puzzle page links) | 1 |
| largeprintwordsearches | 0 (per-puzzle page links) | 1 |
| armchairpuzzles | 0 ("Print this puzzle") | 1 |
| **ilovewordsearch** | **0** | **2, then client-side generation** |

Measured on our own site: from the collection page a visitor must click a puzzle card,
then scroll to **1,079 px** on the puzzle page to reach "Download PDF", which then
generates the file in the browser. There is no static PDF anywhere on the path.

Consequences that have nothing to do with ranking:

- The PDF cannot be linked, bookmarked or shared.
- It cannot be fetched without JavaScript, which matters on locked-down school and
  library machines.
- It costs a generation step on a slow device.
- Nothing is cacheable by the CDN.

## Answer-key accessibility — objective

Every competitor measured bundles the answer key into the same PDF, by default, and
says so in the first screen: "answer key on page 2", "answer key on page two", "every
answer key included as page two of its PDF", "answer key for every sheet".

Ours is **opt-in and off by default** — `lib/puzzle/output-options.ts:33` sets
`includeAnswerKey: false`, and the visitor must find the "Answer key page" checkbox in
the output options on the puzzle page.

The codebase already treats bundled keys as the sensible default elsewhere:
`lib/pdf/create-puzzle-pack-pdf.ts:58` and `lib/content/staged-output.ts:15` both pass
`includeAnswerKey: true`. The interactive default is the outlier.

For an intent that explicitly includes "with answers" and "with answer key" phrasings,
this is a straightforward product gap.

## Mobile and desktop experience — objective, with an important correction

Lighthouse mobile, simulated slow 4G, live hosts with each site's real advertising,
single runs (noisy; treat as indicative):

| Site | Perf | A11y | Best practices | SEO | LCP | CLS | TBT | KB |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| armchairpuzzles | **97** | 96 | 100 | 100 | 2,420 ms | 0 | 67 ms | 598 |
| jigsawmake | 92 | 96 | 100 | 100 | 2,280 ms | 0.156 | 20 ms | 487 |
| largeprintwordsearches | 87 | 100 | 77 | 100 | 3,801 ms | 0 | 110 ms | 876 |
| modernwordsearch | 86 | 100 | 77 | 100 | 2,713 ms | 0.021 | 297 ms | 1,808 |
| **ilovewordsearch** | **57** | **100** | **58** | **100** | **10,071 ms** | **0.005** | 31 ms | 1,142 |
| 101planners | 56 | 91 | 54 | 100 | 2,551 ms | 0.003 | 3,205 ms | 7,470 |
| wordsearchzen | 54 | 98 | 77 | 100 | 9,879 ms | 0.034 | 508 ms | 1,256 |
| thedigitalprinties | 38 | 96 | 77 | 100 | 11,418 ms | 0 | 1,799 ms | 1,205 |

We have the best accessibility score in the set and the near-worst performance score.

### Where the 10 seconds comes from

An earlier reading of this blamed the Cloudflare edge. **That was wrong, and the
isolation experiment shows why.** Same URL, same browser, same throttling:

| Scenario | Perf | FCP | LCP | KB | Requests |
| --- | --- | --- | --- | --- | --- |
| Production host, as served | **58** | 7,237 ms | 9,991 ms | 1,148 | 94 |
| Production host, ad + consent hosts blocked | **91** | 1,693 ms | 3,314 ms | 344 | 30 |
| Netlify origin, as served | 97 | 1,020 ms | 2,307 ms | 613 | — |

Blocking only `googlesyndication`, `doubleclick`, `fundingchoicesmessages`,
`adtrafficquality` and `googletagservices` — changing no code — moves the page from 58
to 91 and cuts 5.5 seconds off first paint.

Per-host breakdown of one real mobile load of the production page:

| Host | Responses | Declared KB | Category |
| --- | --- | --- | --- |
| www.ilovewordsearch.com | 31 | 260 | first party |
| pagead2.googlesyndication.com | 20 | 593 | advertising |
| fundingchoicesmessages.google.com | 16 | 0 | consent |
| googleads.g.doubleclick.net | 13 | 152 | advertising |
| tpc.googlesyndication.com | 10 | 49 | advertising |
| fonts.gstatic.com + fonts.googleapis.com | 12 | 162 | fonts |
| adtrafficquality + gstatic + google.com | 7 | 63 | advertising |
| static.cloudflareinsights.com | 1 | 0 | edge analytics |

**Advertising and consent account for roughly 69 of 112 responses and about 820 KB.**
Cloudflare contributes one beacon. Unthrottled, the production host paints in 232–560 ms
for both a Pixel and a Lighthouse user agent, so there is no constant edge penalty.

**This does not explain the ranking loss** — the loss was desktop-concentrated and
mobile fell only 16% — and three competitors rank with worse performance than ours. It
is recorded because it is the largest measured deficiency in the product itself.

### Also objective

- Horizontal overflow at 390 px: ours **0 px**. `modernwordsearch` overflows by 77 px.
- `jigsawmake` has CLS 0.156 at mobile; ours is 0.005.
- Accessibility: ours 100, the set ranges 91–100.

## Advertising friction — objective

Distinct advertising hosts contacted on one mobile load:

| Site | Ad hosts | Third-party hosts | Requests | On-page `ins.adsbygoogle` |
| --- | --- | --- | --- | --- |
| 101planners | **54** | 174 | 611 | 1 |
| wordsearchprints | 34 | 110 | 458 | 0 |
| craftandsolve | 3 | 13 | 34 | 0 |
| **ilovewordsearch** | **2** | **9** | **73** | **5** |
| modernwordsearch | 2 | 14 | 50 | 4 |
| thedigitalprinties | 2 | 26 | 76 | 0 |
| wordsearchzen | 1 | 24 | 58 | 0 |
| brightsprout | 1 | 6 | 30 | 0 |
| **jigsawmake** | **0** | **0** | 37 | 0 |
| **armchairpuzzles** | **0** | **0** | 45 | 0 |

We are mid-pack on ad-host count and among the highest on *visible units on the page*
(five rendered slots). Two of the strongest performers in the set carry **no
third-party requests at all**.

**Objective:** this SERP rewards both extremes — the heaviest page in the set
(101planners, 611 requests) and two completely ad-free pages both rank. Ad density is
therefore not a credible ranking discriminator here. **Plausible:** an ad label
appearing above our own H1 on mobile is a real friction cost for a visitor who came to
print a puzzle.

Advertising is protected by directive. Nothing in this analysis changes ad behaviour,
and the roadmap treats every ad-related option as owner-decision-only.

## Originality and differentiation — objective facts, our reading

What we have that nobody in the set has:

- **Deterministic seeded generation** across preview, online play, print, PDF, answer
  key, share links, QR links and utility routes — the same seed reproduces the same
  grid everywhere. Competitors serve fixed PDFs or re-randomise.
- **Online play on the same grid as the printable**, with keyboard support, pointer and
  touch solving, found-word persistence and a completion state.
- **A custom generator** that reuses the same engine as the curated puzzles.
- **Measured print fidelity** — `audit:pdf` verifies two A4 landscape pages, a real PDF
  signature, word text, the answer page and embedded QR images on every release.
- **Accessibility 100** with reduced-motion and 200%-zoom checks in the release gates.
- An **editorial review pipeline** with publication states and provenance.

Competitors in the set offering online play: 101planners, brightsprout, armchairpuzzles
("Or play it online"), brainzilla, wordmint. Offering a generator: 101planners,
jigsawmake, printablegen, wordmint, wordsearchzen ("Word Search Maker").

**Objective:** our differentiation is real but almost none of it is visible in the
first screen of the page that carries the traffic, and the one differentiator the
intent actually asks for — a printable PDF with the answer key — is the slowest to
reach of any page measured.

## Internal linking and topical authority — objective

- 218 indexable URLs, now **all reachable** from the home page after WS-R01 (8 were
  orphaned, identically on every build back to 2026-10-14).
- Max crawl depth 4; the money page sits at depth 2 with 7 inbound internal links.
- Zero duplicate titles and zero duplicate descriptions across 218 indexable pages.
- Average 27 internal links per indexable page.

Competitor internal-link graphs were not crawled: measuring them properly means
fetching every page of ten third-party sites, which is disproportionate. **Not
establishable here.**

## Domain authority and backlink profiles — not establishable

The available analytics archive exposes referring domains **for our own properties
only**, from Search Console Links exports and Bing snapshots, and explicitly provides
no authority metrics. No third-party authority tool is connected.

So this dimension cannot be compared. Two things can be said instead: domain age is
measured above and does not favour the winners, and nine of the pages ranking are on
domains too young to have accumulated much of a link profile.

## Search-result presentation and competing features — not establishable

Whether these queries show AI Overviews, People-Also-Ask, image packs or ad blocks,
and how much space those take on US desktop, cannot be observed with the available
tools. This matters because the loss was **US and desktop concentrated** while our CTR
held steady — a pattern consistent with organic results being pushed down by
non-organic blocks, with ranking loss, or with both. Confirming it needs a SERP feature
source we do not have, or manual US-desktop screenshots by the owner.

## Which competitors gained visibility around the November core update

**Not establishable.** The Wayback Machine has 0–3 captures for each competitor URL and
nothing after mid-August 2026, including nothing at all for our own page:

| URL | First capture | Last capture | Captures |
| --- | --- | --- | --- |
| jigsawmake.com/hard-word-search-puzzles | 2026-04-19 | 2026-08-12 | 3 |
| wordsearchzen.com/free-hard-word-searches/ | 2026-07-15 | 2026-08-18 | 3 |
| printablegen.com/word-search/hard | 2026-07-12 | 2026-07-12 | 1 |
| www.modernwordsearch.com/hard/ | 2026-08-06 | 2026-08-06 | 1 |
| largeprintwordsearches.com, armchairpuzzles.com, thedigitalprinties.com, printpuzzlelab.com | — | — | 0 |
| www.ilovewordsearch.com/collections/hard-printable-word-searches | — | — | 0 |

What *can* be said: four pages now ranking existed by mid-August 2026, and three
display freshness dates inside or immediately after the November core-update window —
`modernwordsearch` "Last updated: November 18, 2026", `101planners` "Last updated:
November 30, 2026", `brightsprout` "Last updated: December 9, 2026". That is an on-page
claim, not evidence of a visibility gain.

## Interpretation

**Objective, and the basis for the roadmap:**

1. Our first screen on mobile is one third site navigation and carries an advertising
   label before the H1. No competitor does this.
2. No puzzle, no PDF link and no answer-key statement appears in our first screen.
3. A PDF takes two interactions plus client-side generation; every competitor needs one,
   and four link static PDFs directly.
4. The answer key is off by default for us and bundled by default for all of them.
5. We offer 16 puzzles for this intent; the leaders offer 230 and 100.
6. Our production page scores 57 on mobile, and blocking ad and consent hosts alone
   takes it to 91 — about 820 KB and 69 of 112 requests are advertising and consent.
7. Domain age does not favour the winners; nine are younger than us.
8. The SERP contains a 404 and a domain that does not resolve.

**Plausible, not proven:** that an above-the-fold dominated by navigation and an ad
label, with the printable itself two steps away, reads as a worse answer to "hard word
search printable pdf" than a page that shows a grid and a download link immediately.

**Not establishable:** any specific ranking factor; competitor backlink authority; SERP
feature composition on US desktop; whether any competitor gained visibility
specifically during the November update.

**Explicitly ruled out as discriminators** by the measurements: domain age, ad density
(both extremes rank), mobile performance (three competitors rank with worse scores than
ours), accessibility (ours is the best in the set) and page word count (pages with 577
and 804 words rank alongside pages with 7,877 and 14,937).
