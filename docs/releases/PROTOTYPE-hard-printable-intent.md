# PROTOTYPE — hard printable intent improvements

**This branch is not a release candidate. Do not merge it. `npm test` is 748/752 by
design** — see C2 below.

Branch `prototype/hard-printable-intent`, cut from production `7ba3688`. It exists so
the owner can see three ideas working and decide, not to ship them. The evidence behind
them is on the recovery branch in `docs/recovery/10-competitive-analysis.md` and
`docs/recovery/11-competitive-roadmap.md`.

No ranking recovery is claimed by anything here.

## C1 — Static, linkable per-puzzle PDFs

`scripts/export-puzzle-pdfs.ts` and `tests/e2e/exported-printables.ts`. Not wired into
`npm run build`.

The puzzle request is taken from the same `routeInventory` record the site renders from
and passed to the same `generatePuzzle`, so the grid, placements and answer cells are
identical to the interactive output **by construction**. `tests/e2e/exported-printables.ts`
proves it rather than assuming it: it regenerates each puzzle and asserts the grid
extracted from the PDF text layer matches, on both pages.

```
npx tsx scripts/export-puzzle-pdfs.ts --difficulty hard --out out/printables
npx tsx tests/e2e/exported-printables.ts
```

| Measure | Result |
| --- | --- |
| Generated | 32 PDFs (16 hard puzzles × Letter and A4) |
| Size | 1,252 KB total, 39 KB average |
| Time | 1,181 ms total, 74 ms per puzzle |
| Verification | **32/32 pass** — real `%PDF-` signature, exactly 2 pages, full word bank on page 1, "Answer key" on page 2, grid identical to the site's generated grid on both pages |
| Extrapolated to all 151 published puzzles × 2 sizes | ~11.5 MB of static output, ~11 s added to the build |

Why it matters without any search benefit: a static PDF can be linked, bookmarked,
emailed to a class and opened with JavaScript disabled, and the CDN can cache it. Today
a visitor needs a card click, a scroll to 1,079 px and a button press, and then the file
is generated in the browser.

**Open decisions before this could ship:** emit into `out/` only, never into git
(`AGENTS.md` forbids committed build artifacts); add the paths to the
`audit:static-host` manifest; decide whether the PDFs appear in the sitemap at all; and
decide the regeneration policy if WS-W48-01 changes what the Hard preset means.

## C2 — Answer key bundled by default

One default changed in `lib/puzzle/output-options.ts`: `includeAnswerKey: false` →
`true`.

Every competitor measured bundles the key as page 2 and says so above the fold. The
codebase already treats that as correct everywhere except the interactive default —
`create-puzzle-pack-pdf.ts:58`, `staged-output.ts:15` and
`staged-christmas-large-print.ts:27` all pass `true`.

**Real content is already proven safe.** `npm run audit:published-pdf-fit` forces
`includeAnswerKey: true` and passes **604 PDFs across all 151 published puzzles, every
one two pages, 0 failures** — on this branch, unchanged. The only thing between
visitors and that output is a checkbox default.

**Migration.** `normalizePuzzleOutputOptions` resolves the flag with
`savedBoolean(saved.includeAnswerKey, fallback.includeAnswerKey)`, so a saved or shared
state that recorded `false` keeps `false`. Only states that never recorded the flag pick
up the new default. The grid, seed, placements and answer cells are untouched; this
changes output composition only.

### The four tests it breaks, and why none was rewritten

Rewriting these to green would have hidden the decisions. They are left failing.

| Test | What it asserts | What the owner has to decide |
| --- | --- | --- |
| `output-options.test.ts` → "provides stable defaults" | The exact default options object | Cosmetic once the default is agreed |
| `output-options.test.ts` → "includes the answer key only when selected" | `pdfPagePlan(defaults)` is `["puzzle"]` | The test's name becomes wrong. Rename and re-assert, deliberately |
| `printable-case.test.ts` → "legacy/default query serialization is byte-identical" | Default serialization contains `answers=0` | **The substantive one.** Default share URLs become `answers=1`. Old links are explicit so they still replay identically, but QR codes and share links minted from now on differ from ones minted before. Needs an explicit compatibility decision |
| `pdf-fit-errors.test.ts` → "turning off name/date recovers without changing the puzzle definition" | A deliberately over-long title raises `PdfLayoutError`, and clearing the name/date line recovers | **A real robustness finding.** The answer page applies the same title-fit rule, so a two-page default doubles exposure to title-fit failures. The recovery hint no longer recovers. Published content is unaffected (604/604 pass), but the generator path for a user's own long title is. Fix the fit rule first, or accept it |

## C3 — A factual specification line in the collection hero

`lib/content/collection-spec.ts` plus three lines in `app/collections/[slug]/page.tsx`.

Every value is derived from the collection's own puzzle records; mixed collections
report ranges. Nothing is asserted that the records do not already contain. Rendered on
the hard collection:

> 16 puzzles · 18 × 18 grids · 20 words · all eight directions · Free PDF for US Letter
> or A4, answer key on page 2 · No sign-up

Measured at 390 × 844, current `main` versus this branch:

| Measure | main | prototype |
| --- | --- | --- |
| Above-fold characters | 659 | 786 |
| Navigation share of the first screen | 31% | **26%** |
| Grid size, word count, directions in the first screen | no | **yes** |
| Answer-key location in the first screen | no | **yes** |
| "No sign-up" in the first screen | no | **yes** |
| First puzzle card, document Y | 1,529 px | **1,601 px (+72)** |
| First puzzle card at 1280 px | 1,212 px | 1,212 px (unchanged) |
| Horizontal overflow | 0 | 0 |
| Console errors | none | none |
| Rendered ad units | 5 | 5 |

**Honest cost: +72 px before the first card on mobile.** The first screen is more
informative and the cards are slightly further away. That argues for pairing this with
the collection-finder compaction recorded as INVESTIGATE-1, not for shipping it alone.

**Dependency: the line claims "answer key on page 2", which is only true once C2 ships.**
C3 must not ship without C2, or the copy would be misleading.

## Gate results on this branch

Node 22.23.5.

| Gate | Result |
| --- | --- |
| `npm run audit:content` | pass |
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | **748/752 — 4 deliberate failures, all from C2** |
| `npm run build` | pass, warning-free |
| `npm run audit:static-host` | pass — 218 sitemap pages, 35 redirects, 6 utility shells |
| `npm run audit:published-pdf-fit` | pass — 604 PDFs, 151 published puzzles, 0 failures |
| `npm run audit:print-measure` | pass |
| `npx tsx tests/e2e/exported-printables.ts` | pass — 32/32 PDFs verified |
| Browser review at 390 px and 1280 px | pass — 200, no overflow, no console errors |

C1 and C3 break nothing. All four failures belong to C2.

## If the owner wants these

They are three separate Track B packages, in this order, each with its own record:

1. **C2** — the default, with the migration record and the four test decisions resolved,
   and the `pdf-fit-errors` title rule looked at first.
2. **C1** — the static export, after the WS-W48-01 preset decision or with an explicit
   regeneration step. This is the existing **WS-O18** row ("one demand-supported output
   format … reuse generator; download/answer/seed parity").
3. **C3** — the hero line, only after C2, ideally with the finder compaction.

WS-R01 is unaffected by all of this and remains independently releasable.
