# Historical versus current rendered pages

Four production versions were rebuilt and statically exported, then every exported
HTML file was parsed and compared field by field. Per-route results:
[data/rendered-route-comparison.csv](data/rendered-route-comparison.csv) (331 rows).

| Build | SHA | Live window | Exported routes | Sitemap URLs | Indexable |
| --- | --- | --- | --- | --- | --- |
| peak | `1337c56` | 2026-10-15 → 11-06 | 329 | 217 | 217 |
| nov6 | `471a118` | 2026-11-06 → 11-18 | 329 | 217 | 217 |
| nov18 | `39cfb5e` | 2026-11-18 → 12-05 | 330 | 217 | 217 |
| current | `7ba3688` | 2026-12-10 → | 331 | 218 | 218 |

`<noscript>` content is excluded from body-text measurements. It is in the static HTML
but Googlebot renders JavaScript, so counting it would overstate both content volume
and cross-page duplication.

## Headline: the page that lost the traffic did not change

`/collections/hard-printable-word-searches`, peak versus current:

| Field | peak `1337c56` | current `7ba3688` |
| --- | --- | --- |
| `<title>` | Hard Printable Word Searches \| Challenging Free PDFs | **identical** |
| meta description | Print challenging word searches with larger grids, twenty-word lists, reverse and diagonal placements, and answer keys. | **identical** |
| canonical | `https://www.ilovewordsearch.com/collections/hard-printable-word-searches` | **identical** |
| robots | `index, follow` | **identical** |
| `og:title` | Hard Printable Word Searches \| Challenging Free PDFs | **identical** |
| H1 | Hard Printable Word Searches | **identical** |
| H2 sequence | Included word searches / How to choose / Related collections and categories / All tools / Find puzzles / Tools / Browse / Site | **identical** |
| JSON-LD types | BreadcrumbList, CollectionPage, ItemList, ListItem, Organization, WebSite | **identical** |
| Ad units | 4 `<ins class="adsbygoogle">` | **4, same slot IDs** |
| Ad DOM positions | before H1, after H1, mid-content, above footer | **identical** |
| Body words | 638 | 700 |
| Internal links in `<main>` | 28 | 29 |
| Inbound internal links | 6 | 7 |
| Crawl depth from `/` | 2 | 2 |
| HTML bytes | 51,027 | 73,736 |

Copy changes on the page, all from PR #118 and WS-W50-02, all reader-facing
improvements:

- Hero subtitle: "Every fully reviewed Hard puzzle is included; unfinished drafts are
  excluded." → "Choose a Hard puzzle to print or play online."
- "Choose and use": "Open one puzzle page to play online, print, download a PDF,
  reveal answers, share, or make a QR link." → "Choose a topic below, then select
  Print this puzzle or Download PDF on its puzzle page. Select Answer key page to
  include the matching solution."
- Card descriptions rewritten from editorial hedges to factual summaries, e.g.
  "The word list mixes political geography with broad regional vocabulary and should
  not be described as an exhaustive country list." → "This selection includes country
  and island names alongside regional terms such as Arctic and Caribbean."
- A client-side finder (search / order / reset) added above the card grid. The 16-card
  list remains server-rendered; a `<noscript>` block states that finding and sorting
  need JavaScript and that all puzzles are listed in editorial order below.

**There is nothing here to restore.** Recorded as a finding per the brief.

## Site-wide field comparison, peak → current

Across all 331 exported routes:

| Field | Routes changed |
| --- | --- |
| canonical | **0** |
| robots meta | **0** |
| JSON-LD types | **0** |
| `<title>` | 1 |
| meta description | 6 |
| H1 | 6 |
| Indexable pages that lost an ad unit | **0** |
| Indexable pages that lost an internal link | **0** |
| URLs removed | **0** |

The single title change is `/topics`: "150 Curated Printable Puzzles" → "151", from
the X02 route. Five of the six description changes are specialty generator pages
(binary, braille, emoji, Morse, and the hub); the sixth is `/topics`. The six H1
changes are all on noindex utility shells (`/play`, `/print`, `/pdf`, `/answer-key`,
`/embed`, `/custom`), which gained an explicit "JavaScript is required for a shared
puzzle" heading.

Two routes were added: `/pack-builder` (Nov 18, noindex) and
`/word-searches/holidays/easy-christmas-word-search` (Dec 5, indexable, +1 sitemap).

## Titles, H1s and metadata

No indexable page lost unique metadata. `tests/seo/seo-architecture.test.ts` already
enforces unique titles, descriptions and canonicals across the indexable registry, and
it passes on every build. The independent check here found zero duplicate titles and
zero duplicate descriptions among the 218 current indexable pages.

## Main content and search-intent alignment

Body-word counts (excluding `<noscript>`), averaged over indexable pages: 398 (peak),
398 (nov6), 395 (nov18), 396 (current).

156 indexable pages have fewer body words than at peak — median −24, worst −40
(`/word-searches/animals/dog-word-search`, 350 → 310) — and 57 have more, totalling
−3,579 and +3,415 words. The reduction is deliberate de-duplication. PR #118 added
suppression logic to `components/page/CuratedPuzzlePage.tsx` that hides
`editorial.puzzleNote` and `editorial.wordListContext` when they repeat the page's own
description or introduction.

Verified on `/word-searches/geography/africa-word-search`: the sentence "The puzzle
represents several African regions and does not imply that the selected countries form
a complete list." appeared **six times** in the peak HTML, including twice inside a
single "Puzzle details" section. It appears **twice** in the current HTML and is still
present once in the visible body under the H1. The text was not removed; the
repetition was.

### The editorial-copy finding

The largest content difference is not volume, it is truthfulness. Internal editorial
directives were rendering as visitor-facing copy on the peak build:

| Build | Indexable pages containing internal-directive phrasing | Total occurrences |
| --- | --- | --- |
| peak `1337c56` | 46 | 157 |
| nov6 `471a118` | 46 | 157 |
| nov18 `39cfb5e` | **19** | **30** |
| current `7ba3688` | **19** | **30** |

Measured by matching `must not`, `should not be described/presented/treated`,
`avoid presenting/implying/promising/describing`, `should avoid`, `does not imply`,
`unfinished drafts`, `reviewed, published records` and `the count is derived` in
indexable body text. Examples live on the peak build:

- `/categories/books-and-reading-word-searches` — "Reading Word Search  The page is a
  general reading-themed activity and must not promise literacy or academic
  improvement."
- `/categories/math-word-searches` — "Money Word Search  The puzzle is a terminology
  activity and must not provide financial advice."
- `/categories/history-word-searches` — "Medieval Times Word Search  Avoid presenting
  fictional castle stories or unsupported dates."

These are notes to the editor, published as product copy on indexable category pages.
PR #118 removed 127 of 157 occurrences. **Restoring the peak build would put them
back**, which the brief forbids and which is a real quality liability under any core
update that weighs page quality.

The 30 remaining occurrences read as legitimate reader-facing caveats ("must not
replace official airport, customs, or security information") and are left alone.

## Content hierarchy and page layout

Measured in Chromium 154 at a 390 × 844 viewport on
`/collections/hard-printable-word-searches`:

| Build | H1 top | "Included word searches" top | First puzzle card top | Document height |
| --- | --- | --- | --- | --- |
| peak `1337c56` | 256 px | 889 px | **1,046 px** | 6,357 px |
| nov6 `471a118` | 256 px | 889 px | 1,046 px | 6,361 px |
| nov18 `39cfb5e` | 256 px | 939 px | 1,504 px | 7,284 px |
| current `7ba3688` | 256 px | 964 px | **1,529 px** | 7,308 px |

At 1,280 px the first card moved 872 px → 1,212 px.

The +483 px on mobile comes from the finder: a 387 px `<fieldset>` (legend, two stacked
73 px labelled controls, a 44 px reset button), a 27 px live-region count, and a 54 px
hint paragraph, inserted between the section intro and the first card. On a 844 px
viewport the first puzzle is now roughly 1.8 screens down.

This is a genuine layout regression on the site's highest-traffic page, and it is also
**not supported as a cause of anything**: this page's mobile Lighthouse performance
*improved* from 80 to 86 across the same change, CLS is 0 in every build, mobile is
only 13% of this site's impressions, and the traffic loss began five days before the
change shipped. It is classified INVESTIGATE, not actioned. See
[04-restoration-matrix.md](04-restoration-matrix.md).

## Internal links, anchor text and crawl depth

Breadth-first traversal of the exported HTML, following only links between sitemap
routes:

| Build | Depth histogram (from `/`) | Unreachable | Indexable → indexable edges |
| --- | --- | --- | --- |
| peak `1337c56` | 0:1, 1:61, 2:146, 3:2 | **8** | — |
| nov6 `471a118` | 0:1, 1:61, 2:146, 3:2 | **8** | — |
| nov18 `39cfb5e` | 0:1, 1:61, 2:146, 3:2 | **8** | — |
| current `7ba3688` | 0:1, 1:61, 2:146, 3:2 | **8** | 7,515 |
| this branch | 0:1, 1:61, 2:146, 3:9, 4:1 | **0** | 7,523 |

Average internal links per indexable page rose 24.3 → 27.0 between peak and current.
No indexable page lost a link.

The eight unreachable routes, identical in every build examined:

| Route | Inbound internal links | Lifetime clicks | Lifetime impressions |
| --- | --- | --- | --- |
| `/hard-word-searches` | 0 | 1 | 4 |
| `/easy-word-searches` | 0 | 0 | 0 |
| `/collections/animal-word-search-printables` | 0 | 0 | 12 |
| `/collections/seasonal-word-searches` | 0 | 11 | 141 |
| `/collections/math-word-search-worksheets` | 0 | 3 | 87 |
| `/collections/history-word-search-worksheets` | 0 | 1 | 9 |
| `/collections/geography-word-search-worksheets` | 2 (both from orphans) | 2 | 41 |
| `/collections/travel-word-search-printables` | 1 (from an orphan) | 8 | 153 |

All eight are in the sitemap and all eight are `index, follow`. `/hard-word-searches`
is titled "Hard Word Searches | Challenging Printable Puzzles" and has four lifetime
impressions, on a site whose entire organic business is hard printable word searches.
This is the one defect on this branch that got fixed.

## Navigation, collections and category architecture

`content/navigation.ts` is byte-identical across all four builds: eight primary links,
four secondary, six help. Neither difficulty hub (`/easy-word-searches`,
`/hard-word-searches`) has ever been in it — the proximate cause of their orphaning.

Collection relationships are declared in `content/collections.ts` as
`relatedCollections`, and they were almost entirely one-directional. Fifteen asymmetric
pairs existed where A declared B but B did not declare A. Six of the thirteen published
collections had zero or orphan-only inbound references.

## Server-rendered HTML and JavaScript dependencies

Scripts per indexable page went 9 → 11; inline script bytes 28.7 KB → 37.6 KB; JS
chunk payload 1.7 MB → 1.8 MB.

The content that matters stayed server-rendered. The 16 puzzle cards on the top page
are in the static HTML in every build; the finder reorders and hides existing
server-rendered nodes rather than owning the list. `AGENTS.md` requires the builder to
be the only broadly hydrated surface, and that still holds.

## Canonicals, redirects, robots directives and sitemaps

- `robots.txt` is byte-identical peak → current.
- Sitemap: 217 → 218 URLs; the only diff is the added easy-christmas route.
- Canonical and robots meta changed on **zero** routes.
- 111 (peak) and 112 (current) routes are noindex; none of them is in the sitemap, and
  no indexable route is missing from the sitemap, in either build.
- Production checks on 2026-12-10: `https://ilovewordsearch.com/...` → 301 →
  `https://www.ilovewordsearch.com/...` in one hop; `http://` → 301 → `https://` in
  one hop. `npm run audit:routes` validates 22 consolidation redirects and 13 legacy
  aliases as permanent single-hop redirects.
- One historical artefact: 17 clicks were recorded against `https://ilovewordsearch.com/`
  in January 2026, before host normalization. It is correctly redirected now.

## Structured data

JSON-LD types are unchanged on every route. `tests/seo/seo-architecture.test.ts`
forbids `AggregateRating`, `Review`, `FAQPage`, `QAPage`, `HowTo` and `datePublished`,
and requires `dateModified`; that test passes on every build. No fabricated review,
rating or publication metadata exists in any version.

## Advertisement placement, density and intrusive behaviour

Average `<ins class="adsbygoogle">` per indexable page: **3.85 in all four builds**.

On the top page, both builds render four units in identical DOM positions with
identical slot IDs and identical `aria-label`s ("Top banner", "Below header",
"Left sidebar", "Right sidebar", "Supporting content", "Above footer"
wrappers; four actually carry units). One unit sits before the H1 — a pre-existing
condition that was in place throughout the peak period.

Twelve pages did lose their ad units between peak and current:
`/categories/faith-word-searches`, `/categories/health-and-wellness-word-searches`,
eight `/collections/*` pages and two `/guides/*` pages. **All twelve are
`noindex, follow`** — thin or unpublished surfaces. Removing AdSense units from
noindex pages is policy hygiene, not a loss. No indexable page lost an ad unit.

`npm run test:ads` / `monetization-placeholders.mjs` passes on this branch: enabled
mode verified on 9 eligible routes at 5 viewports plus 14 ad-free routes.

## Mobile usability and performance

Local Lighthouse, Chromium 154, simulated throttling (mobileSlow4G / desktopDense4G).
Local Lighthouse is not field data and AdSense network variance moves
`best-practices` by a few points between runs.

| Route | Form factor | peak | nov6 | nov18 | current |
| --- | --- | --- | --- | --- | --- |
| `/collections/hard-printable-word-searches` | mobile perf | 80 | 89 | 87 | **86** |
| | mobile LCP | 4,766 ms | 3,602 ms | 3,902 ms | 3,902 ms |
| | desktop perf | 99 | 99 | 99 | 99 |
| `/` | mobile perf | 81 | 81 | 78 | **79** |
| | mobile LCP | 4,916 ms | 4,843 ms | 5,360 ms | 5,222 ms |
| `/word-searches/geography/africa-word-search` | mobile perf | 82 | 81 | 75 | **79** |
| | mobile TBT | 144 ms | 135 ms | 463 ms | **341 ms** |
| | total bytes | 1,251 KB | 1,297 KB | 1,683 KB | 1,744 KB |

SEO 100 and accessibility 100 on every route in every build. CLS 0 everywhere.

The top page got **faster** on mobile. Leaf puzzle pages got slower: +493 KB and
+197 ms of total blocking time. Those pages carry almost no organic traffic
(`/word-searches/geography/africa-word-search` has two lifetime impressions and no clicks; all 151 leaf pages together account for 197 of 4,530 page-attributed clicks, 4.3%), so the
regression is real but low-value, and reverting the additions that caused it would
also remove the pack-builder entry point and the no-JS fallbacks.

## Puzzle accessibility, printing and download workflows

Run on this branch against the local static export:

- `npm run test:a11y` — passes: 14 archetypes at mobile and desktop, no serious or
  critical axe violations, skip-link, reduced-motion and 200% zoom checks pass.
- `npm run test:preview` — passes: replace-in-place answers, separated output
  composition, Share and keyboard access, 1- and 2-page PDFs, object-URL cleanup,
  8 responsive viewports.
- `npm run audit:pdf` — passes: two A4 landscape pages, real PDF signature, safe
  filename, title and word text, answer page, embedded QR images.
- `npm run test:directions` / `direction-validation.mjs` — passes: mobile and desktop,
  keyboard, repeated toggles, persistence, share replay, invalid builder state and all
  utility routes.

Unchanged by this branch, and unchanged between peak and current other than the
`<noscript>` fallbacks PR #118 added.

## Content duplication and overlap between indexed pages

Pairwise 4-gram Jaccard similarity over indexable body text, excluding `<noscript>`:

| Build | Pairs > 0.55 | >0.80 | 0.70–0.80 | 0.60–0.70 | 0.55–0.60 |
| --- | --- | --- | --- | --- | --- |
| peak `1337c56` | 172 | 0 | 0 | 71 | 101 |
| nov6 `471a118` | 172 | 0 | 0 | 71 | 101 |
| nov18 `39cfb5e` | 1,043 | 0 | 2 | 135 | 906 |
| current `7ba3688` | 1,042 | 0 | 2 | 135 | 905 |

A sixfold rise looks alarming and mostly is not. Isolating the 6-grams that became
shared across ≥100 indexable pages while appearing on <10 before yields exactly two
phrases, both navigation:

- `word search pdfs worksheet pack builder` — 209 pages (footer additions)
- `editorial and puzzle standards search the puzzle catalog search all tools word search generator`
  — 152 pages (the "All tools" block gained a catalog-search entry)

About ten words of new footer and nav text, added to thin leaf pages, pushed ~870
pairs from just under 0.55 to just over it — 906 of the 1,043 pairs sit in the
0.55–0.60 band. Total unique 4-grams across the site is essentially flat
(16,637 → 16,642) and average body length is unchanged. Intra-page repetition fell.

**This is not a duplicate-content regression**, and the metric is recorded here with
its explanation so it is not misread later. The underlying template similarity
(~70% between sibling puzzle pages) is a pre-existing property of the leaf-page
template that was present throughout the successful period.

Separately, no cannibalization pair was found on the winning intent.
`/hard-word-searches` ("Hard Word Searches | Challenging Printable Puzzles") and
`/collections/hard-printable-word-searches` overlap in theme, but the former has four
lifetime impressions and the latter owns the whole query cluster — overlap without
competition. Zero duplicate titles and zero duplicate descriptions across the 218
current indexable pages.

## Production-host observations, 2026-12-10

Checked directly against `https://www.ilovewordsearch.com`:

- The page is served through Cloudflare (`server: cloudflare`, `cf-cache-status: DYNAMIC`).
- Cloudflare injects a JS Detections script (`/cdn-cgi/challenge-platform/scripts/jsd/main.js`)
  into every page for all user agents.
- For clients Cloudflare classifies as unverified bots — plain `curl`, and requests
  carrying desktop or smartphone Googlebot **user-agent strings** from an ordinary
  residential IP — it also injects, as the **first child of `<body>`**, a hidden
  anchor:

  ```html
  <a href="https://www.ilovewordsearch.com/cdn-cgi/content?id=…"
     aria-hidden="true" rel="nofollow noopener" style="display: …">
  ```

  The `id` is unique per request and the URL returns **404**. A real-browser Chrome
  user agent received a page 307 bytes smaller without this anchor.
- `robots.txt` allows `/`, so `/cdn-cgi/` is crawlable.
- The static export in this repository contains **zero** `cdn-cgi` references. This is
  entirely an edge injection and cannot be fixed in the codebase.

**Read this carefully, because the first version of this pack overstated it.**
Cloudflare verifies crawlers by address and signature, not by user-agent string, so a
spoofed Googlebot UA from a residential IP is correctly classified as an impostor —
precisely what AI Labyrinth exists to trap. A desktop Chrome UA from the same address
received a page 307 bytes smaller, without the anchor. **What real, verified Googlebot
receives is unknown, and most likely does not include the anchor.**

The owner verified on 2026-12-11 that Bot Management was last changed 2026-07-18 with
no changes between 2026-10-01 and 2026-12-09, which excludes this on timing regardless.
The one check that would settle what Google actually fetched is Search Console → URL
Inspection → **View crawled page**. See
[04-restoration-matrix.md](04-restoration-matrix.md#i-2--cloudflare-edge-injection--closed-as-a-cause-2026-12-11).
