# Restoration matrix

Classification of every material difference between the peak production build
(`1337c56`, live 2026-10-15 → 11-06, under which every meaningful page peaked) and
current production (`7ba3688`).

- **RESTORE** — the historical implementation is materially preferable.
- **RETAIN** — the current implementation provides a demonstrated benefit.
- **HYBRID** — restore the historical search-facing element, keep the newer function.
- **INVESTIGATE** — evidence insufficient or conflicting; no change made.

Nothing here claims a ranking effect.

## Summary

| Class | Items | Implemented on this branch |
| --- | --- | --- |
| RESTORE | 1 | 1 (crawl reachability — a standing defect, not a reversion) |
| RETAIN | 9 | — |
| HYBRID | 0 | — |
| INVESTIGATE | 5 | 0 |

**No historical implementation was found to be materially preferable to the current
one on any search-facing dimension.** That is the central result. The one item filed
under RESTORE restores a property (full crawl reachability) that no examined build
ever had, rather than reverting a change.

## Page-level matrix, by historical traffic contribution

| Page | Share of lifetime clicks | Peak week | Change since peak | Class |
| --- | --- | --- | --- | --- |
| `/collections/hard-printable-word-searches` | 3,571 (82%) | 2026-10-19 | Metadata, H1, H2s, JSON-LD, canonical, robots, ad slots all identical. Copy clarified; finder added; +1 inbound link | **RETAIN** |
| `/` | 143 (3.3%) | 2026-03-30 | Metadata identical; body 1,655 → 1,684 words; HTML 89 KB → 129 KB | **RETAIN** |
| `/large-print-word-searches` | 91 | 2026-10-26 | Gained an "All tools" and FAQ block, +5 internal links | **RETAIN** |
| `/collections/medium-word-searches` | 62 | 2026-11-09 | Finder added; metadata identical | **RETAIN** |
| `/categories/geography-word-searches` | 56 | 2026-11-02 | Card copy corrected (internal directives removed); +1 internal link | **RETAIN** |
| `/categories/history-word-searches` | 56 | 2026-09-28 | Card copy corrected (4 directive sentences removed) | **RETAIN** |
| `/word-search-generator` | 37 | 2026-11-02 | +137 unique 4-grams of body copy | **RETAIN** |
| `/word-search-pdf`, `/free-printable-word-searches`, `/online-word-search`, `/word-searches-for-teachers` | 16, 16, 4, — | Oct–Nov | Each gained 107–122 unique 4-grams and 5–6 internal links; FAQ blocks added | **RETAIN** |
| `/hard-word-searches` | 1 | — | Unchanged, and orphaned in every build | **RESTORE** (reachability) |
| `/easy-word-searches` | 0 | — | Unchanged, and orphaned in every build | **RESTORE** (reachability) |
| 6 orphaned `/collections/*` | 25 combined | — | Unchanged, and orphaned in every build | **RESTORE** (reachability) |
| 5 `/specialty/*` pages | 1 combined | — | Descriptions rewritten to drop unsupported capability claims | **RETAIN** |
| 151 `/word-searches/*` leaf pages | 197 combined (4.5%) | Aug–Nov | Duplicated editorial sentences suppressed; `<noscript>` fallback and pack-builder link added; +493 KB, +197 ms TBT | **RETAIN** / see INVESTIGATE-4 |
| 112 noindex utility and draft pages | 0 | — | Ad units removed from 12; explicit no-JS headings added | **RETAIN** |

## RESTORE

### R-1 — Crawl reachability for eight indexable sitemap routes

Eight `index, follow` sitemap URLs had no crawl path from the home page, identically
in `1337c56`, `471a118`, `39cfb5e` and `7ba3688`. `/hard-word-searches` has four
lifetime impressions despite being titled "Hard Word Searches | Challenging Printable
Puzzles" on a site whose organic business is hard printable word searches.

`AGENTS.md` already requires "logical internal linking, breadcrumbs, sitemap coverage,
and crawlable navigation". Nothing enforced it, and `lib/content/audit.ts` only
checked orphaning for puzzle records, not hubs or collections.

Implemented in commits `b2cf9cd` (detector) and `251e002` (fix). Details in
[05-implemented-changes.md](05-implemented-changes.md).

This is the only item on this branch that changes behaviour.

## RETAIN

### T-1 — The top page's search-facing surface (highest priority)
`/collections/hard-printable-word-searches` is identical in title, description,
canonical, robots, `og:title`, H1, every H2, all JSON-LD types, and all four ad slots
and their DOM positions. Its CTR held at 10–12% straight through the decline while
position moved 5.8 → 9.0. **Explicitly recorded as materially unchanged.** No
restoration was manufactured for it.

### T-2 — PR #118's editorial corrections
Internal editorial directives rendering as public copy fell from 157 occurrences on 46
indexable pages to 30 on 19. Reverting would republish "must not promise literacy or
academic improvement" and similar on category pages. The brief forbids reintroducing
misleading copy, and this is a quality liability under any core update.

### T-3 — Context de-duplication on puzzle pages
`CuratedPuzzlePage` now suppresses `puzzleNote` / `wordListContext` when they repeat
the page's own description or introduction. On
`/word-searches/geography/africa-word-search` the same sentence appeared six times in
the peak HTML, twice within one section; it appears twice now and is still present in
the visible body. Fewer body words, same information, less repetition.

### T-4 — Ad units removed from noindex pages
Twelve pages lost their AdSense units; all twelve are `noindex, follow` thin or
unpublished surfaces. Zero indexable pages lost an ad unit, and average ad density is
3.85 units per indexable page in all four builds. Restoring units to thin noindex
pages would be an AdSense policy risk for no gain.

### T-5 — `<noscript>` fallbacks
PR #118 added "JavaScript is required…" blocks on 244 exported pages (152 indexable)
and explicit headings on the six utility shells. Googlebot renders JavaScript and
ignores them; they are pure accessibility and resilience gain. They are excluded from
every content measurement in this pack so they do not distort duplication figures.

### T-6 — The collection finder's existence
Search, order and reset over an existing server-rendered card list, with the full list
retained in HTML and a `<noscript>` statement. It does not own the content. Its layout
cost is filed as INVESTIGATE-1; its function is retained.

### T-7 — Specialty generator descriptions
Five descriptions were rewritten from capability claims ("Generate word searches using
real Unicode braille cells with larger print spacing") to accurate previews ("Preview
visual Unicode Braille letter patterns in a word-search grid"). The rewrite does drop
primary keyword phrasing, which is an SEO cost — but these five pages have **1 click
and 38 impressions combined across their entire history**, and the old copy was part
of the ISSUE117 truth corrections. Rewriting them for keywords now would be
speculative and risks restating claims the product does not support.

### T-8 — Added routes
`/pack-builder` (noindex) and `/word-searches/holidays/easy-christmas-word-search`
(indexable, +1 sitemap URL). Neither displaces or duplicates an existing URL. The
sitemap went 217 → 218 with no removals.

### T-9 — The November 6 footer and brand change (`471a118`)
The only deploy inside a plausible recrawl lag of the break. It changed `SiteFooter`,
`SiteHeader`, `BrandIdentity`, `globals.css` and one e2e test. No page's title,
description, canonical, robots, content, internal links or ad units changed. Its only
measurable effect is +7 KB of inline SVG per page (3 → 8 `<svg>` on the top page), and
the top page's mobile Lighthouse score *improved* 80 → 89 with it. Reverting it would
undo a released, owner-approved Track A package (WS-O08 / WS-W51-01) on no evidence.

## HYBRID

None. No case was found where a historical search-facing element was preferable and
separable from a newer function.

## INVESTIGATE

Recorded with measurements. **None is actioned on this branch.**

### I-1 — Finder push-down on the top page
First puzzle card: 1,046 px → 1,529 px at 390 px wide; 872 px → 1,212 px at 1,280 px.
The 387 px fieldset plus 27 px count plus 54 px hint sit between the section intro and
the first card.

Against acting: this page's mobile performance improved (80 → 86), CLS is 0, mobile is
13% of pre-break impressions and desktop 86%, and the traffic loss began five days before
the change shipped. There is no evidence of harm, and the brief rules out speculative
changes.

A bounded future package could keep the controls and recover 100–150 px by letting
Order and Reset share a row below 520 px (`CollectionFinder.module.css` currently
forces `flex-direction: column`) and putting the live-region count inline. Recovering
the full 480 px needs a disclosure pattern, which is a UX decision requiring owner
review and fresh accessibility validation. **Owner call. Not made here.**

### I-2 — Cloudflare Bot Fight Mode / JS Detections
Confirmed live on 2026-12-10: Cloudflare injects a hidden `rel="nofollow noopener"`
anchor to a unique, 404-returning `/cdn-cgi/content?id=…` URL as the first `<body>`
child of every page served to Googlebot, plus a JS Detections script for all agents.
`robots.txt` allows `/cdn-cgi/`. The static export contains zero `cdn-cgi` references.

**This is the only unexcluded site-side suspect**, and the critical fact — when it was
switched on — cannot be established. The available Cloudflare token is
analytics-read-only; `/zones/{id}/bot_management` and `/accounts/{id}/audit_logs` both
return `Authentication error`. Cloudflare's own analytics retention is 30 days and the
archive's first row is 2026-11-07, which is the retention edge rather than an
activation date, and it shows ~10,000 requests/day already flowing through the edge on
that date.

**Owner action, two steps, neither of which this branch can take:**

1. Cloudflare dashboard → the account's audit log → find when **Bot Fight Mode** and
   **JS Detections** were enabled on zone `7a5ac57115e4a2eda771100f3b554afb`. If either
   date lands on or just before 2026-11-13, this moves from INVESTIGATE to a leading
   explanation and the November core update becomes a confound rather than the answer.
2. Regardless of date, consider turning Bot Fight Mode off, or excluding verified
   search-engine crawlers. It serves a hidden nofollow link to a 404 on every crawled
   page for no benefit on a static site with no login or form submission.

Whether real browsers are affected is unverified. The nofollow link is served to
crawlers, which is what matters on an SEO-sensitive site.

### I-3 — Bing's separate, earlier decline
Bing impressions peaked in the week of 2026-10-12 (3,529) and fell steadily to 1,333
by 2026-11-30, with clicks peaking back in the week of 2026-09-28. No step change, and
it starts roughly four weeks before Google's break. Production AdSense went live
2026-10-08/09, which is suggestively close to the Bing turn, but a single coincidence
across one engine is not evidence, and Google kept climbing for another four weeks on
the same ad configuration. Worth watching in Bing Webmaster Tools; not actionable.

### I-4 — Leaf puzzle page weight
`/word-searches/*` pages gained 493 KB of total bytes and 197 ms of mobile total
blocking time between peak and current. Real, but these pages carry almost no organic
traffic, and the additions that caused it (pack-builder entry point, no-JS fallbacks,
richer related-content blocks) are the ones classified RETAIN. A performance package
scoped to the leaf template would be a reasonable future candidate on its own merits,
not as recovery work.

### I-5 — Residual caveat phrasing
Thirty occurrences of "must not"-style phrasing remain on 19 indexable pages. They read
as legitimate reader-facing safety caveats ("must not replace official airport,
customs, or security information") rather than notes to the editor. A human editorial
pass could confirm each one. This is WS-O03 territory, not recovery work.

## Pages explicitly recorded as materially unchanged

Per the brief, rather than manufacturing restorations:

- `/collections/hard-printable-word-searches` — 82% of lifetime clicks. Every
  search-facing field identical to the peak build.
- `/collections/medium-word-searches`, `/collections/word-searches-with-answer-keys`,
  `/large-print-word-searches` — metadata identical; changes are additive.
- All 15 `/categories/*` pages — titles, descriptions, canonicals and robots
  identical; only card copy corrected.
- All 151 `/word-searches/*` leaf pages — titles, descriptions, canonicals, robots and
  JSON-LD identical.
- `robots.txt` — byte-identical.
- Canonicals and robots meta — unchanged on all 331 routes.
