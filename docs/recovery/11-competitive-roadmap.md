# Competitive improvement roadmap

Derived from [10-competitive-analysis.md](10-competitive-analysis.md). Every item is
justified by a measurement, not by a ranking hypothesis.

**The test applied to each item: would this make the site better for someone who came
to print a hard word search, even if it changed nothing in search?** Items that only
make sense as a ranking bet are listed and rejected at the end.

**Nothing here is implemented on the WS-R01 branch.** WS-R01 stays what it is so it can
be released on its own. Prototypes live on a separate branch — see
[12-prototypes.md](12-prototypes.md).

## Priority order

| # | Item | Measured gap | Effort | Needs owner decision | Verdict |
| --- | --- | --- | --- | --- | --- |
| C1 | Static, linkable PDFs per curated puzzle | 0 direct PDF links vs 26 and 30 on two competitors; 2 interactions + client-side generation vs 1 | Medium — **prototype proven** | Yes (new static output) | **Build** |
| C2 | Bundle the answer key by default | `includeAnswerKey: false`; all competitors bundle it and say so above the fold | Small — **prototype proven** | Yes (changes default output) | **Build** |
| C3 | Make the first screen answer the query | 231 of 687 above-fold characters are navigation; no puzzle, PDF link, grid size, word count or answer-key statement in the first screen | Small–medium | Yes (money-page copy) | **Build** |
| C4 | Reduce the advertising and consent performance cost | Ads + CMP = 69 of 112 requests, ~820 KB; blocking them alone moves mobile Lighthouse 58 → 91 | Medium | **Yes — protected directive** | **Owner decision only** |
| C5 | Grow usable hard inventory without new pages | We offer 16 for this intent; leaders offer 230 and 100 | Medium | Yes (product decision) | **Design first** |
| C6 | State freshness honestly | Three competitors show "Last updated" dates in the first screen; we show none | Small | Yes (provenance policy) | **Investigate** |
| C7 | Second ad-free output path for classrooms | Not a competitor gap — an owner-value idea arising from C1 | Small once C1 exists | Yes | **Defer to after C1** |

## C1 — Static, linkable PDFs

**Measured gap.** `thedigitalprinties` exposes 30 direct `.pdf` links on its landing
page and `wordsearchzen` 26; `jigsawmake` links 4 volume PDFs; `craftandsolve` 3. We
expose **zero**, anywhere on the path. Reaching a PDF on our site takes a card click,
a scroll to 1,079 px, a button press, and then in-browser generation.

**Why it is better regardless of search.** A static PDF can be linked, bookmarked,
emailed to a class, and opened on a locked-down school machine with JavaScript
disabled. It is cacheable at the CDN. It does not cost a generation step on a cheap
phone. None of that is true of our current output.

**Feasibility: proven.** `lib/pdf/create-puzzle-pdf.ts` uses **pdf-lib**, which is pure
JavaScript, and `scripts/export-*.ts` already generate PDFs outside the browser. The
prototype generated all 16 hard puzzles at both paper sizes from the same registry
record and the same `generatePuzzle` request the site uses:

| Measure | Result |
| --- | --- |
| PDFs generated | 32 (16 puzzles × Letter and A4) |
| Total size | 1,252 KB |
| Average size | 39 KB |
| Time | 1,191 ms total, 74 ms per puzzle |
| Verification | **32/32** real `%PDF-` signature, exactly 2 pages, "Answer key" on page 2, puzzle text on page 1 |
| Extrapolated to all 151 published puzzles × 2 sizes | **11.5 MB** of static output, **~11 s** added to the build |

Because the generator request comes from the same registry record, the grid,
placements and answer cells are identical to the interactive output **by construction**
— not by coincidence that would need policing.

**Constraints to respect.** `AGENTS.md` forbids committing generated artifacts, so the
PDFs must be emitted into `out/` at build time, never into git. `audit:static-host`
counts sitemap URLs and exported files, so its manifest needs the new paths. PDFs must
not enter the sitemap as indexable documents without an explicit decision.

## C2 — Answer key bundled by default

**Measured gap.** `lib/puzzle/output-options.ts:33` sets `includeAnswerKey: false`.
Every competitor measured bundles the key as page 2 and states it in the first screen:
"answer key on page 2", "answer key on page two", "every answer key included as page
two of its PDF", "answer key for every sheet".

The intent itself asks for it. Phrasings in the affected cluster include "with
answers" and "with answer key".

**The codebase already agrees.** `lib/pdf/create-puzzle-pack-pdf.ts:58`,
`lib/content/staged-output.ts:15` and `lib/content/staged-christmas-large-print.ts:27`
all pass `includeAnswerKey: true`. The interactive default is the outlier.

**Migration, analysed.** `normalizePuzzleOutputOptions` resolves the flag with
`savedBoolean(saved.includeAnswerKey, fallback.includeAnswerKey)`. So:

- A saved or shared state that recorded `false` **keeps `false`**. Nothing a visitor
  chose is overridden.
- A state that never recorded the flag picks up the new default.
- The grid, seed, placements and answer cells are untouched. This changes **output
  composition only** — whether a second page is appended.

`AGENTS.md` requires documenting any change to existing generation behaviour and
validating affected URLs. That is what the prototype record does.

**Owner question worth asking before shipping**: bundling the key by default costs a
second sheet of paper for solvers who do not want it. A reasonable compromise is
default-on with the control left exactly where it is, which is what every competitor
does, but it is the owner's call.

## C3 — A first screen that answers the query

**Measured gap, at 390 × 844:**

| | ilovewordsearch | armchair | modernws | largeprint |
| --- | --- | --- | --- | --- |
| Navigation characters before page content | **231 of 687 (34%)** | ~30 | ~45 | ~60 |
| "Advertisement(s)" above the H1 | **yes** | no | no | no |
| Puzzle visible in the first screen | **no** | yes | no | yes |
| Grid size stated | no | no | yes | yes |
| Word count stated | "twenty terms" | no | no | yes |
| Answer-key location stated | **no** | yes | yes | yes |
| "Free" / "no sign-up" stated | **no** | yes | yes | yes |

**What to change, and what not to.** The facts competitors state are facts we already
have: 18 × 18 grids, twenty words, all eight directions, two-page PDF with the answer
key, free, no sign-up, no watermark. Stating them is not an SEO rewrite; it is
answering the question the visitor asked.

Candidate changes, in order of confidence:

1. Add a compact specification line to the collection hero — grid size, word count,
   directions, paper sizes, answer key, free and no sign-up. All verifiable from the
   content records; nothing invented.
2. Once C1 exists, put a direct "Download the PDF" link beside each card and one in the
   hero, so the first screen contains a working printable link.
3. Reduce the header's above-fold footprint on narrow viewports. The header currently
   renders every primary, secondary and help link into the first screen. **Must not
   remove crawlable links** — `test:navigation` asserts crawlable destinations and
   `audit:routes` counts internal link targets — so this is a disclosure/compaction
   change, not a link removal.
4. Reconsider the 480 px that the collection finder adds above the first card
   (INVESTIGATE-1 in [04-restoration-matrix.md](04-restoration-matrix.md)). Still an
   owner UX decision; the measurements are recorded.

**Explicitly not proposed:** no new H1, no title change, no canonical change, no
keyword insertion, no restructuring of the page for its own sake. The brief rules out
redesigning this collection to trigger reindexing and that is the right rule.

## C4 — Advertising and consent performance cost — owner decision only

**Measured, on the production host, mobile, simulated slow 4G:**

| Scenario | Perf | FCP | LCP | KB | Requests |
| --- | --- | --- | --- | --- | --- |
| As served | **58** | 7,237 ms | 9,991 ms | 1,148 | 94 |
| Ad + consent hosts blocked, no code change | **91** | 1,693 ms | 3,314 ms | 344 | 30 |

Advertising and consent account for roughly **69 of 112 responses and about 820 KB** of
a real mobile page load. Two pages in the competitive set carry **zero** third-party
requests and score 92 and 97.

**This is the largest measured deficiency in the product**, and it is also the one area
the release policy protects: "do not modify fill detection, global first-ad-render
suppression, overlays, wrappers or placeholder policy as incidental work", and "mock
checks cannot certify ad policy compliance".

So no change is proposed. The options, for the owner, are:

| Option | Expected effect | Risk |
| --- | --- | --- |
| Defer non-viewport ad units until scroll or idle | Large FCP/LCP win; fewer initial requests | Fill-rate and revenue impact; touches protected lifecycle |
| Reduce rendered units on mobile below five | Smaller win; less above-fold friction | Revenue impact |
| Self-host fonts instead of `fonts.googleapis`/`fonts.gstatic` | 12 requests, ~162 KB | Low; may already be partly first-party and need confirming |
| Accept as is | None | Mobile stays near the bottom of the set |

Any of these needs explicit owner approval and production-equivalent real-network
evidence, exactly as the protected directive requires.

**It does not explain the ranking loss**: the loss was desktop-concentrated, mobile fell
only 16%, and three competitors rank with worse mobile scores than ours.

## C5 — Usable hard inventory, without new pages

We offer **16** hard puzzles; `modernwordsearch` offers 230 and `jigsawmake` 100. Two
sites rank with 2 and 3, so count is not decisive — but it is a visible difference to a
visitor comparing pages.

The brief forbids manufacturing editorial content and adding unnecessary pages, so the
honest options are:

1. **Use what exists.** 151 published topics already run through a generator with
   difficulty presets. A visitor could take any topic at Hard difficulty. That multiplies
   usable hard puzzles roughly tenfold with no new content and no new indexable URL —
   the existing `?difficulty=` pattern is already in `utilityRoutePatterns` and
   therefore already excluded from the sitemap.
2. **Editorial expansion** of genuinely reviewed hard puzzles. Owner's call, and slow.
3. **Do nothing** and compete on quality rather than count.

Option 1 needs a design checkpoint before implementation: it must not create indexable
parameter URLs, must not imply a reviewed puzzle where none exists, and must not claim
a count we do not have. **Design first, no code.**

## C6 — Freshness, stated honestly

`modernwordsearch` shows "Last updated: November 18, 2026", `101planners` "November 30,
2026", `brightsprout` "December 9, 2026" — all in the first screen.

We hold `reviewedOn` in the content records and emit `dateModified` in structured data,
but show nothing to the visitor. Surfacing a real review date is useful to a teacher
deciding whether a worksheet is current.

The catch: `tests/seo/seo-architecture.test.ts` forbids `datePublished` and the repo
forbids fabricated or bulk-refreshed dates — for good reason. Any visible date must be
the genuine `reviewedOn` value, and a date that says "July 2026" may read worse than no
date. **Investigate; do not bulk-refresh dates to look current.**

## C7 — A classroom-ready, ad-free output path

Not a competitor gap; it falls out of C1. Once static PDFs exist, a teacher can hand out
a worksheet with no advertising anywhere near it — something no amount of on-page
tuning achieves. The print path already excludes ads, so this is mostly packaging.
**Defer until C1 ships.**

## Rejected

| Idea | Why not |
| --- | --- |
| Add pages targeting the losing query variants | New pages on the winning intent would compete with the one URL that still holds the rankings. The brief rules out unnecessary new pages. |
| Lengthen the page toward competitor word counts | Measurements kill this: pages with 577 and 804 words rank alongside pages with 7,877 and 14,937. Word count is not a discriminator. |
| Match `wordsearchzen`'s 3,107-URL inventory | Breadth for its own sake, and the brief forbids manufacturing content. Four-month-old domains with 98–276 URLs rank. |
| Copy a competitor's layout | Explicitly forbidden, and the measurements do not identify a layout that wins — the set includes both the heaviest and the lightest pages. |
| Change the title, H1 or canonical of the collection | Nothing is wrong with them. CTR held at 10–12% through the entire decline, which is direct evidence the snippet works. |
| Rebuild the collection to trigger a recrawl | Explicitly forbidden, and a December 9 inspection already recorded "Submitted and indexed". |
| Chase domain authority | Nine domains ranking are younger than ours; four months old in one case. |
| Remove or reduce ads to chase rankings | Both extremes rank. Any ad change must stand on user experience and owner revenue, not on a ranking bet. |

## Reconciliation with the existing release roadmap

Updates to [07-release-roadmap.md](07-release-roadmap.md). Completed work is preserved;
nothing scheduled is discarded.

| Slot / package | Previous assessment | Now |
| --- | --- | --- |
| WS-W46-01, WS-W47-01, WS-W49-01, WS-W50-01 | Proceed unchanged | **Unchanged.** None touches the collection page or output composition |
| WS-W48-01 (difficulty semantics) | Split: ship the control fix, hold the semantic decision | **Unchanged, and now more clearly right.** The open half would change what Hard means, which changes the 16 grids in the affected collection. It also now interacts with C1: static PDFs would need regenerating if preset meaning changes. **Sequence C1 after WS-W48-01's semantic decision, or accept a regeneration step** |
| WS-W51-01 / WS-O08 | Superseded | **Unchanged.** Slot free |
| Dec 17 / Dec 18 slot | WS-R01 candidate | **Unchanged.** WS-R01 is independently releasable |
| WS-O05 (header alignment / More menu) | Revise to include the two difficulty hubs | **Revise further.** This is the natural home for C3 item 3, the header's above-fold footprint. It already requires keyboard, focus, mobile and crawlable-link evidence |
| WS-O11 (one section's visual hierarchy) | Target the collection finder section | **Unchanged**, and now also the home for C3 items 1 and 2 if the owner wants the hero change reviewed as a visual package |
| WS-O18 (one supported output format) | Proceed with a no-new-indexable-routes constraint | **This is C1.** The row already says "reuse generator; download/answer/seed parity". Static per-puzzle PDFs are exactly that, and the prototype shows the parity holds by construction. **Promote to the next available Track B slot** |
| WS-O03 (one UI/copy correction) | Target the residual 19 directive pages | **Unchanged** |
| WS-O06 (shared tools / page FAQ) | Deferred for URL-removal exposure | **Unchanged.** Still the wrong order of operations |
| WS-O12 (contextual internal links) | Name the next target page | **Unchanged.** WS-R01 consumed one instance |
| Content publication | Deferred until the baseline is stable | **Unchanged.** Two core updates overlap the window |
| **New: C2 answer-key default** | — | A small Track B package of its own. Not a visual change; needs the migration record and print/PDF evidence |
| **New: provider-data guard** | Proposed in 07 | **Unchanged.** Follows from [09-data-disclosure.md](09-data-disclosure.md) |
| **New: C4 ad performance** | — | Not a package. An owner decision with four named options and a measurement baseline |

Suggested sequence, one bounded package per Friday, no cadence padding:

1. **WS-R01** — ready now, independently validated.
2. **C2** — answer-key default, with the migration record.
3. **C1 / WS-O18** — static PDFs, after the WS-W48-01 semantic decision or with an
   explicit regeneration step.
4. **C3** — first-screen specification line and, once C1 exists, the direct PDF links.
5. **C5 design checkpoint**, **C6 investigation**, **C4 owner decision** — unscheduled.

## What would tell us any of this worked

Nothing here is predicted to recover rankings, and the December 2026 core update was
still in progress at the time of writing, so attribution will not be credible for
weeks. The honest success criteria are product criteria:

| Change | Objective success test |
| --- | --- |
| C1 | A PDF is reachable in one click from the collection page, works with JavaScript disabled, and is byte-identical in grid to the interactive output |
| C2 | A default Download PDF produces two pages with the matching answer key |
| C3 | Navigation drops below ~25% of above-fold characters, and grid size, word count, answer-key location and "free, no sign-up" all appear in the first screen |
| C4 | Mobile Lighthouse on the production host above 80 with advertising still serving |
| C5 | A visitor can obtain a hard puzzle on any of the 151 topics without a new indexable URL |

Search metrics stay in the monitoring plan in
[08-monitoring-and-rollback.md](08-monitoring-and-rollback.md), as observations, not as
targets.
