# Implemented changes and their evidence

Branch `release/2026-W50-recovery-reachability`, cut from production `7ba3688`.
Two behaviour commits plus this documentation, under review as draft [PR #124](https://github.com/suhas-sunder/wordsearch/pull/124).
**Not approved for production.**

| Commit | Subject | Files |
| --- | --- | --- |
| `b2cf9cd` | test(seo): detect indexable sitemap routes with no crawl path | `tests/e2e/static-export-audit.mjs` |
| `09d0ee8` | fix(seo): restore crawl paths to eight orphaned indexable routes | `content/collections.ts`, `content/guides.ts` |
| (this commit) | docs(recovery): search-performance recovery evidence pack | `docs/recovery/**` |

Failing test first, then the fix — the convention the release README sets for defect
packages.

## `b2cf9cd` — the detector

### What it does

Adds a reachability assertion to `tests/e2e/static-export-audit.mjs`, which is already
a required release gate (`npm run audit:static-host`) and already enumerates the
sitemap and resolves each URL to its exported HTML file.

Starting at `/`, it follows crawlable `<a href="/…">` links between exported sitemap
routes and fails for any sitemap URL it cannot reach. `_next/` asset links, fragments
and query strings are excluded; trailing slashes are normalized.

The invariant is deliberately strict: traversal moves only between indexable sitemap
routes, so discovery for an indexable page must flow through other indexable pages, not
through a noindex utility shell. Those shells are `noindex, follow` and do pass
discovery in practice, but depending on one for a commercial page's only inbound link
is fragile.

### Why it belongs here

`AGENTS.md` requires "logical internal linking, breadcrumbs, sitemap coverage, and
crawlable navigation". Nothing enforced the first and last of those.
`lib/content/audit.ts:150` emits an `orphan-puzzle` warning for puzzle records with no
inbound related-content reference, but hubs, collections and guides were never checked,
which is exactly where the orphans were.

### Evidence that it detects a real, standing defect

Run against each rebuilt production export:

| Build | SHA | Sitemap URLs | Unreachable |
| --- | --- | --- | --- |
| peak | `1337c56` | 217 | **8** |
| nov6 | `471a118` | 217 | **8** |
| nov18 | `39cfb5e` | 217 | **8** |
| current | `7ba3688` | 218 | **8** |

The same eight routes in every build. This is a standing defect, not a regression, and
it was present throughout the successful August–November period:

```
/easy-word-searches
/hard-word-searches
/collections/animal-word-search-printables
/collections/seasonal-word-searches
/collections/geography-word-search-worksheets
/collections/math-word-search-worksheets
/collections/history-word-search-worksheets
/collections/travel-word-search-printables
```

Independently confirmed by direct grep of the 331 exported HTML files: zero occurrences
of `href="/hard-word-searches"`, `href="/easy-word-searches"` or
`href="/collections/seasonal-word-searches"` anywhere in the export.

Corroborating Search Console data, from the local archive:

| Route | Days with data | Lifetime clicks | Lifetime impressions |
| --- | --- | --- | --- |
| `/hard-word-searches` | 4 | 1 | 4 |
| `/easy-word-searches` | 0 | 0 | 0 |
| `/collections/animal-word-search-printables` | 7 | 0 | 12 |
| `/collections/history-word-search-worksheets` | 7 | 1 | 9 |
| `/collections/geography-word-search-worksheets` | 33 | 2 | 41 |
| `/collections/math-word-search-worksheets` | 48 | 3 | 87 |
| `/collections/seasonal-word-searches` | 56 | 11 | 141 |
| `/collections/travel-word-search-printables` | 57 | 8 | 153 |

For scale, `/collections/hard-printable-word-searches` has 118 days with data, 3,571
clicks and 32,757 impressions. `/hard-word-searches` — "Hard Word Searches |
Challenging Printable Puzzles" — has four impressions in its life.

**What this does not establish:** that linking these pages will earn traffic. Low
inbound linking is one of several reasons a page can stay invisible, and thin or
overlapping intent is another. The defect is that the site asks Google to index eight
pages it never links to; fixing that is correct regardless of outcome.

## `09d0ee8` — the fix

### `content/collections.ts` — six reciprocal entries

```
easy-printable-word-searches     += animal-word-search-printables
                                    seasonal-word-searches
classroom-word-search-worksheets += language-arts-word-search-worksheets
                                    math-word-search-worksheets
                                    geography-word-search-worksheets
                                    history-word-search-worksheets
```

Every one of the six is **reciprocal**: the destination already declared the source in
its own `relatedCollections`, so no new editorial relationship is invented. Before this
change, fifteen such pairs were one-directional and six of the thirteen published
collections had zero or orphan-only inbound references.

`/collections/travel-word-search-printables` needs no direct entry — it already has a
reciprocal pair with `geography-word-search-worksheets`, so it becomes reachable at
depth 4 through `classroom → geography → travel`.

### `content/guides.ts` — two new entries

```
word-search-difficulty-guide.relatedTools += /easy-word-searches
                                             /hard-word-searches
```

These two are **not** reciprocal: neither difficulty hub links the guide, and nothing
on this branch makes them. They are justified on topical grounds instead. The guide is
titled "Word Search Difficulty Guide | Easy, Medium, and Hard", has sections headed
"Easy preset", "Medium preset" and "Hard preset", and already lists
`/collections/easy-printable-word-searches` and
`/collections/hard-printable-word-searches` under Related tools. The two difficulty
hubs are the missing members of that set.

Anchor text is derived from the slug by the existing renderer in
`app/guides/[slug]/page.tsx:102`, as it is for every other entry: "easy word searches"
and "hard word searches". Deliberately distinct from the "hard printable word searches"
anchor the same page already uses for the collection, so the two destinations are not
competing for one anchor.

### Cannibalization check

`/hard-word-searches` targets generator-shaped intent ("Create hard word searches with
backward, upward, and diagonal directions for experienced solvers") while
`/collections/hard-printable-word-searches` owns the print intent and the entire
"hard word search printable" query cluster. One link from one guide, with distinct
anchor text, does not put them in competition. Zero duplicate titles and zero duplicate
descriptions exist across the 218 indexable pages.

### What was deliberately not touched

`/collections/hard-printable-word-searches` — 82% of lifetime clicks — is unchanged:
crawl depth 2 and 7 inbound internal links before and after. No title, H1, canonical,
metadata, puzzle membership, seed, print safeguard, ad slot, CMP behaviour or sitemap
entry changes anywhere on the site.

### Measured effect

| Metric | `7ba3688` | this branch |
| --- | --- | --- |
| Sitemap URLs | 218 | 218 |
| Unreachable from `/` | 8 | **0** |
| Depth histogram | 0:1, 1:61, 2:146, 3:2, unreachable:8 | 0:1, 1:61, 2:146, 3:9, 4:1 |
| Indexable → indexable link edges | 7,515 | 7,523 |
| `/collections/hard-printable-word-searches` depth / inbound | 2 / 7 | **2 / 7** |
| Internal links in `<main>`, `/guides/word-search-difficulty-guide` | 16 | 19 |
| Internal links in `<main>`, `/collections/classroom-word-search-worksheets` | 75 | 80 |

## Changes considered and rejected

| Candidate | Why not |
| --- | --- |
| Revert the collection finder's layout cost on the top page | No evidence of harm: mobile Lighthouse improved 80 → 86, CLS 0, mobile was 13% of pre-break impressions, and the loss predates the change by five days. Measurements recorded as INVESTIGATE-1 for an owner UX decision. |
| Restore keyword phrasing in the five specialty descriptions | 1 click and 38 impressions combined across their whole history. The current copy exists because the old copy overstated what the feature does. Speculative, and risks restating unsupported claims. |
| Revert `471a118` (footer / brand marks) | The only deploy inside a plausible recrawl lag, but it changed no title, metadata, canonical, robots, content, link or ad unit. Its measurable effect is +7 KB of inline SVG per page, and the top page's mobile score improved with it. Reverting a released, owner-approved package on no evidence. |
| Trim the shared footer and "All tools" text that lifted the duplication metric | Isolated to about ten words of navigation across 209 pages. Total unique 4-grams site-wide is flat (16,637 → 16,642). Removing navigation to improve a similarity statistic would be optimizing the metric. |
| Add new content targeting the lost query cluster | New pages on the winning intent would compete with the one URL that still holds the rankings. The brief rules out unnecessary new pages, and so does the weekly-cadence instruction. |
| Change canonicals, noindex or the sitemap | Nothing is wrong with any of them in any build. |
| Touch anything about advertising | Protected by directive; density and placement are identical to the peak build, and no indexable page lost a unit. |
