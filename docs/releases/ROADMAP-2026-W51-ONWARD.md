# Release roadmap, rebuilt against actual main and production

Rebuilt 2026-12-11. Supersedes the forward-looking rows in
[README.md](README.md) that tracked stacked PRs rather than what is on `main`.

- **Production:** `fa7853c89af90a2b5e7866c4426315d5055730d9`, Netlify deploy
  `6b1c7430d7a800fae01cac27`, published 2026-12-11T22:09:04.648Z
- **Code release in that chain:** `871ba58ac6077942a2c90270badbf1e436b45cae`,
  Netlify deploy `6b1c7244880abcea1b523303`, published 2026-12-11T22:00:48.953Z
- **Cadence:** review Thursday, release Friday. Unchanged.
- **Holds:** 2026-12-25 and 2027-01-01. Unchanged.
- **The January 2028 final owner review is unchanged** (see
  [FINAL-READINESS.md](FINAL-READINESS.md)).

Records for the prepared candidates, and the two investigations, live on their own
branches until their pull requests merge; the links below point there.

The [navigation, spacing and generator refinement](2026-12-18-navigation-builder-refinement.md)
joins the December 18 package on #131. The January 8, January 15 and January 22
candidates inherit it in publication order. The refinement has its own rollback
boundary so the December indexing repairs and static printables can stay in place.

## The rule this rebuild enforces

**No package depends on merging an outdated stacked branch.** Every candidate below is
cut from current `main` and verified to merge into it. The old stacked PRs — #2, #3, #5
and #9 — are superseded: their code is already on `main`, and merging them now would
replay stale trees.

## Delivered or superseded — nothing to schedule

Verified by reading `main`, not by trusting the previous ledger.

| Package | Status | Evidence on `main` |
| --- | --- | --- |
| WS-W46-01 / WS-A01 directions | **Delivered** | `WordSearchBuilder.tsx:368`; `tests/unit/direction-validation.test.ts`; `tests/e2e/direction-validation.mjs`; `npm run test:directions`. PR #2 superseded |
| WS-W47-01 / WS-A03 input bounds | **Delivered** | `lib/puzzle/request-validation.ts:6-9` — dims 6–40, 200 words, 128 tokens/word, 4096 total tokens, 24 000 request bytes, 32 000 share characters; `lib/search/query.ts` bounds queries at 160. PR #9 superseded |
| WS-W49-01 / WS-A04 worksheet integrity | **Delivered** | `generate.ts:112-179` collects every excluded word with a reason and warns; `WordSearchBuilder.tsx:267,447-450,467` surfaces counts and reasons. The previous ledger said "Proposed / Not created"; that was wrong |
| WS-W50-01 / WS-A06 instructions | **Delivered, and completed in WS-R01** | `lib/puzzle/printable-instructions.ts` plus clue-mode handling PR #5 lacks; consumed at `PrintablePuzzle.tsx:53` and `create-puzzle-pdf.ts:218`. PR #5 superseded |
| WS-W51-01 Owner 1 logo | **Superseded** | Released 2026-11-06 as `471a118` |
| WS-W50-02 hard printable discovery | **Released** | `7ba3688`, deploy `6b1a456cb2ab90ea369762fd` |
| **WS-R01** reachability, WS-A06 completion, hygiene guard | **Released as the December 11 package** | `871ba58`, deploy `6b1c7244880abcea1b523303`. 758/758 tests, 218/218 routes reachable, `test:e2e` rc=0, 16/16 click-through against 0/16 on `7ba3688` |

## Open, but not schedulable yet

| Package | Why it cannot be scheduled | Who unblocks it |
| --- | --- | --- |
| WS-W48-01 / WS-A02 difficulty **semantics** | The control fix is on `main`. Changing what Hard *means* would change the 16 grids inside `/collections/hard-printable-word-searches`, 82% of lifetime organic clicks, and would require regenerating every exported PDF | **Owner decision.** Should land before or alongside WS-W51-01 so the exported files are not churned twice |
| Advertising performance P-1 and P-2 | Protected advertising behaviour. Measured, costed and documented; sizing P-2 needs a built variant, which needs approval first | **Owner decision** — see [`docs/recovery/13-advertising-performance.md`](https://github.com/suhas-sunder/wordsearch/blob/investigation/advertising-performance/docs/recovery/13-advertising-performance.md) |
| Auto ads on collection pages (O-2), Cloudflare Web Analytics (O-1) | Dashboard settings, invisible to the codebase | **Owner**, AdSense and Cloudflare consoles |
| Hard inventory control | Designed and measured; three wording and audience questions are open | **Owner** — see [`docs/recovery/14-hard-inventory-design.md`](https://github.com/suhas-sunder/wordsearch/blob/investigation/advertising-performance/docs/recovery/14-hard-inventory-design.md) |
| Search Console manual actions | Not exposed by the available API scope | **Owner**, Search Console |
| GitHub object purge for the superseded exports | Only GitHub Support can expire unreachable objects | **Owner** — see [`docs/recovery/09-data-disclosure.md`](../recovery/09-data-disclosure.md) |

## Prepared candidates

All three are cut from current `main` `fa7853c` and **verified to merge cleanly into it**
(`git merge-tree --write-tree` clean; GitHub reports `MERGEABLE` / `CLEAN`). Each has its
own package record and its own draft PR. Competitive product improvements are ordered
ahead of content expansion, and no content publication is scheduled.

### 1 — WS-W51-01, static curated PDFs · Dec 17 / Dec 18

- **Branch / SHA:** `release/2026-W51-static-printables` @ `8c77ed4`
- **PR:** [#126](https://github.com/suhas-sunder/wordsearch/pull/126) (draft)
- **Record:** [WS-W51-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-static-printables/docs/releases/WS-W51-01.md)
- **Dependency:** none for correctness. **Sequence after the WS-W48-01 semantic decision**, or accept that a preset change regenerates every exported PDF
- **Independently releasable:** yes
- **Validation:** 758/758 tests · build warning-free, exports 64 PDFs in 1,612 ms · `audit:printables` passes 64 files with grid parity asserted on every page · `audit:static-host` 218/218 reachable · `audit:routes` 298 link targets · `test:a11y`, `audit:pdf`, `test:ads` pass · one-click download verified **with JavaScript disabled** at 390 px and 1280 px
- **Why first:** closes the largest measured competitive gap — zero direct PDF links against up to 30 on competitors
- **Known risk:** PDFs are `noindex` initially by design; whether to let them be indexed later is a separate owner decision

### 2 — WS-W52-01, accurate custom-title PDF fit errors · Jan 7 / Jan 8 2027

- **Branch / SHA:** `release/2026-W52-pdf-title-fit` @ `764b0ce`
- **PR:** [#127](https://github.com/suhas-sunder/wordsearch/pull/127) (draft)
- **Record:** [WS-W52-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W52-pdf-title-fit/docs/releases/WS-W52-01.md)
- **Dependency:** **none.** Fully independent of every other candidate
- **Independently releasable:** yes
- **Validation:** `lint`, `typecheck` pass · **759/759 tests** · `pdf-fit-errors.test.ts` 5 passed, up from 4, asserting all three message branches
- **Why:** a title can clear the student page and fail the answer key, and the old error named a remedy that could not work. Measured: a 65-character title exports puzzle-only and throws with the key included
- **Known risk:** none identified. No layout maths, page composition or puzzle definition changed

### 3 — WS-W02-01, first-screen rebuild · Jan 14 / Jan 15 2027

- **Branch / SHA:** `release/2027-W02-first-screen` @ `1dc75bc`
- **PR:** [#128](https://github.com/suhas-sunder/wordsearch/pull/128) (draft)
- **Record:** [WS-W02-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2027-W02-first-screen/docs/releases/WS-W02-01.md)
- **Dependency:** **WS-W51-01.** The hero states "Free PDF with the answer key on page 2", which is only true once #126 ships. Merge #126 first. The branch is cut from it and still merges cleanly into `main`
- **Independently releasable:** **no** — one dependency, one deep. It is correct on top of #126 and the two can ship on consecutive Fridays
- **Validation:** 758/758 tests · `audit:static-host` 218/218 · `audit:printables` · `audit:routes` 298 targets · `test:a11y` 14 archetypes · `test:navigation` 6 viewports · `test:ads` · finder verified interactively at both widths
- **Result:** first puzzle card **1,529 px → 1,034 px** at 390 px (−32%), first download control −495 px, and the first screen carries **less** text than before. Four layouts were measured on rendered pages before choosing
- **Known risk:** retires a copy line WS-W50-02 released. Justified: it described a two-step journey that no longer exists once every card carries a direct download

### Documentation, no release slot

[#129](https://github.com/suhas-sunder/wordsearch/pull/129) carries the advertising
performance investigation and the hard inventory design. Documentation only, merge at
will, consumes no Friday.

## Schedule

| Review / Friday | Package | Notes |
| --- | --- | --- |
| **Dec 11 — done** | WS-R01 | Released, `871ba58` |
| Dec 17 / **Dec 18** | WS-W51-01 static printables | Takes the slot WS-W51-01's superseded logo package vacated |
| Dec 24, Dec 31 | — | **Holds.** Unchanged |
| Jan 7 / **Jan 8** | WS-W52-01 PDF title fit | Independent |
| Jan 14 / **Jan 15** | WS-W02-01 first screen | After WS-W51-01 |
| Jan 21 onward | WS-O05 header, WS-O09 attribution, WS-O03 residual copy, WS-O10 dark mode… | Unchanged from the owner queue, re-sequenced only where the recovery work overlapped |
| **January 2028** | **Final owner review** | **Unchanged** |

No content publication is scheduled. Two core updates overlap the measurement window and
the brief prioritises competitive improvements over speculative content expansion.

## No ranking recovery is claimed

by any package above. Each is justified by a product measurement, and the monitoring plan
in [`docs/recovery/08-monitoring-and-rollback.md`](../recovery/08-monitoring-and-rollback.md)
treats search metrics as observations rather than targets.
