# Prototypes

Three ideas from [11-competitive-roadmap.md](11-competitive-roadmap.md) were built and
measured so the owner can decide against evidence rather than description.

**The code is not on this branch.** It is on `prototype/hard-printable-intent`, cut from
production `7ba3688`, with its own record at
`docs/releases/PROTOTYPE-hard-printable-intent.md`. That branch is **not a release
candidate and `npm test` is 748/752 by design** — see C2.

WS-R01 is unaffected and remains independently releasable.

## C1 — Static, linkable per-puzzle PDFs — **feasibility proven**

`scripts/export-puzzle-pdfs.ts`, verified by `tests/e2e/exported-printables.ts`. Not
wired into `npm run build`.

The puzzle request comes from the same `routeInventory` record the site renders from and
goes through the same `generatePuzzle` call, so the grid, placements and answer cells
are identical to the interactive output **by construction**. The test does not assume
that: it regenerates each puzzle and compares the grid extracted from the PDF text layer,
on both pages.

| Measure | Result |
| --- | --- |
| Generated | 32 PDFs — 16 hard puzzles × Letter and A4 |
| Size | 1,252 KB total, **39 KB average** |
| Time | 1,181 ms total, **74 ms per puzzle** |
| Verification | **32/32 pass** — real `%PDF-` signature, exactly 2 pages, full word bank on page 1, "Answer key" on page 2, grid identical to the site's generated grid on both pages |
| Extrapolated to all 151 published puzzles × 2 sizes | **~11.5 MB** static output, **~11 s** added to the build |

Closes the largest measured gap: competitors expose up to 30 direct `.pdf` links on the
landing page; we expose zero and need two interactions plus client-side generation.

Open decisions before it could ship: emit into `out/` only, never into git; add the paths
to the `audit:static-host` manifest; decide whether PDFs enter the sitemap; and decide
the regeneration policy if WS-W48-01 changes what the Hard preset means.

## C2 — Answer key bundled by default — **built, and it breaks four tests on purpose**

One default changed: `lib/puzzle/output-options.ts`, `includeAnswerKey: false → true`.

**Real content is already proven safe.** `npm run audit:published-pdf-fit` forces
`includeAnswerKey: true` and passes **604 PDFs across all 151 published puzzles, every
one two pages, 0 failures**. The only thing between visitors and that output is a
checkbox default.

**Migration.** `normalizePuzzleOutputOptions` resolves the flag with
`savedBoolean(saved.includeAnswerKey, fallback.includeAnswerKey)`, so a saved or shared
state that recorded `false` keeps `false`. Only states that never recorded it pick up the
new default. Grid, seed, placements and answer cells are untouched — this changes output
composition only.

The four failing tests were **left failing rather than rewritten**, because three of them
guard behaviour the change alters:

| Test | Decision it forces |
| --- | --- |
| `output-options.test.ts` → stable defaults | Cosmetic once the default is agreed |
| `output-options.test.ts` → "answer key only when selected" | The test's name becomes wrong; rename and re-assert deliberately |
| `printable-case.test.ts` → legacy query serialization byte-identical | **Substantive.** Default share URLs become `answers=1`. Old links are explicit so they replay identically, but links and QR codes minted from now on differ from earlier ones. Needs an explicit compatibility decision |
| `pdf-fit-errors.test.ts` → name/date recovery | **A real robustness finding.** The answer page applies the same title-fit rule, so a two-page default doubles exposure to `PdfLayoutError` on over-long user titles, and the documented recovery no longer recovers. Published content is unaffected; the generator path for a user's own long title is not. Fix the fit rule first, or accept it |

## C3 — A factual specification line in the collection hero — **built, with a measured cost**

`lib/content/collection-spec.ts` plus three lines in `app/collections/[slug]/page.tsx`.
Every value is derived from the collection's own puzzle records; mixed collections report
ranges; nothing is asserted that the records do not already contain.

Rendered on the hard collection:

> 16 puzzles · 18 × 18 grids · 20 words · all eight directions · Free PDF for US Letter
> or A4, answer key on page 2 · No sign-up

Measured at 390 × 844, current `main` versus the prototype:

| Measure | main | prototype |
| --- | --- | --- |
| Above-fold characters | 659 | 786 |
| Navigation share of the first screen | 31% | **26%** |
| Grid size, word count, directions in the first screen | no | **yes** |
| Answer-key location in the first screen | no | **yes** |
| "No sign-up" in the first screen | no | **yes** |
| First puzzle card, document Y | 1,529 px | **1,601 px (+72)** |
| First puzzle card at 1280 px | 1,212 px | 1,212 px |
| Horizontal overflow | 0 | 0 |
| Console errors | none | none |
| Rendered ad units | 5 | 5 |

**Honest cost: +72 px before the first card on mobile.** More informative first screen,
cards slightly further away. That argues for pairing it with the collection-finder
compaction in INVESTIGATE-1, not for shipping it alone.

**C3 depends on C2.** The line says "answer key on page 2", which is only true once the
default changes. Shipping C3 without C2 would publish misleading copy.

## What was deliberately not prototyped

| Idea | Why not |
| --- | --- |
| Anything that changes advertising behaviour | Protected by directive. The cost is measured in [10-competitive-analysis.md](10-competitive-analysis.md) and the options are listed in [11-competitive-roadmap.md](11-competitive-roadmap.md) as an owner decision with four named paths |
| Collection-finder compaction | Still an owner UX decision (INVESTIGATE-1). Measurements are recorded; no code |
| Any new indexable page or content | The brief forbids it, and new pages on this intent would compete with the one URL still holding rankings |
| Visible freshness dates | The repo forbids fabricated or bulk-refreshed dates for good reason. Needs a provenance decision first (C6) |
| Header above-fold compaction | Belongs in WS-O05, which already requires keyboard, focus, mobile and crawlable-link evidence. Removing crawlable links would break `test:navigation` and `audit:routes` |

## Gate results on the prototype branch

Node 22.23.5. `audit:content`, `lint`, `typecheck`, `build`, `audit:static-host` (218
sitemap pages), `audit:published-pdf-fit` (604 PDFs, 0 failures), `audit:print-measure`
and `tests/e2e/exported-printables.ts` (32/32) all pass. Browser review at 390 px and
1280 px: 200, no overflow, no console errors. `npm test` is 748/752 — **all four failures
belong to C2; C1 and C3 break nothing.**
