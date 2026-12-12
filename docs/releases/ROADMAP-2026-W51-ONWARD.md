# Release roadmap, rebuilt against actual main and production

Rebuilt **2026-12-11** (second pass, after the owner's 2026-12-11 decisions). Supersedes
the forward-looking rows in [README.md](README.md) that tracked stacked PRs rather than
what is on `main`.

- **Current `main`:** `160bb44c28198bf64ef65ab109ef048f1417d734` (merge of
  [PR #130](https://github.com/suhas-sunder/wordsearch/pull/130))
- **Last code release in that chain:** `871ba58ac6077942a2c90270badbf1e436b45cae`,
  Netlify deploy `6b1c7244880abcea1b523303`, published 2026-12-11T22:00:48.953Z
- **Verified live on production 2026-12-11:** no `/printables/*.pdf` (404), no direction
  variant offer, and both lost consolidation redirects still 404. **Nothing from the
  prepared candidates is deployed.**
- **Cadence:** review Thursday, release Friday. Unchanged.
- **Holds:** 2026-12-25 and 2027-01-01. Unchanged.
- **The January 2028 final owner review is unchanged** (see [FINAL-READINESS.md](FINAL-READINESS.md)).

Candidate SHAs below are branch heads at the time of writing. Where a branch gains a
further documentation commit, **its pull request is authoritative** — the SHAs are given so
the owner can verify exactly what was validated, not as merge instructions.

## The two rules this rebuild enforces

1. **No package depends on merging an outdated stacked branch.** Every candidate is cut
   from current `main`, or restacked onto the current head of its one real dependency, and
   verified to merge. The old stacked PRs — #2, #3, #5, #9 — are superseded: their code is
   on `main`, and merging them now would replay stale trees.
2. **Documentation-only records ride with a code publication** rather than taking their
   own production deploy. See "Documentation" below.

---

## Delivered, superseded, or resolved — nothing to schedule

| Package | Status | Evidence |
| --- | --- | --- |
| WS-W46-01 / WS-A01 directions | **Delivered** | `WordSearchBuilder.tsx:368`; `test:directions`. PR #2 superseded |
| WS-W47-01 / WS-A03 input bounds | **Delivered** | `lib/puzzle/request-validation.ts:6-9`. PR #9 superseded |
| WS-W49-01 / WS-A04 worksheet integrity | **Delivered** | `generate.ts:112-179` collects every excluded word with a reason |
| WS-W50-01 / WS-A06 instructions | **Delivered, completed in WS-R01** | `lib/puzzle/printable-instructions.ts`. PR #5 superseded |
| **WS-W48-01 / WS-A02 difficulty** | **Resolved 2026-12-11** | Control fix delivered (`7211ff2`, on `main`); **semantic redesign deferred with no scheduled date**. The Hard preset keeps its meaning and all 16 reviewed puzzles are preserved exactly. **Removed as a dependency of WS-W51-01.** [PR #3](https://github.com/suhas-sunder/wordsearch/pull/3) remains unmergeable |
| WS-W51-01 Owner 1 logo | **Superseded** | Released 2026-11-06 as `471a118` |
| WS-W50-02 hard printable discovery | **Released** | `7ba3688`, deploy `6b1a456cb2ab90ea369762fd` |
| **WS-R01** reachability, WS-A06 completion, hygiene guard | **Released as the December 11 package** | `871ba58`, deploy `6b1c7244880abcea1b523303` |

---

## Prepared candidates

Five packages. All verified against current `main` `160bb44` — **not** the earlier
`fa7853c` baseline — and all four schedulable ones verified to **stack cleanly in release
order** with the full suite passing on the integrated tree (765/765).

Competitive product improvements are ordered ahead of content expansion. **No content
publication is scheduled.**

### 1 — WS-R02, indexing remediation · **unscheduled, owner decision**

| | |
| --- | --- |
| Branch / SHA | `release/2026-W51-indexing-remediation`, implementation `82c87c6` (branch head moves with its own documentation commits; [PR #131](https://github.com/suhas-sunder/wordsearch/pull/131) is authoritative) |
| PR | [#131](https://github.com/suhas-sunder/wordsearch/pull/131) (draft, MERGEABLE) |
| Record | [WS-R02.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/releases/WS-R02.md) |
| Dependency | **none** |
| Independently releasable | **yes** |
| Validation | 762/762 tests · `audit:static-host` 218 routes all reachable, 37 redirects · `audit:routes` 24 consolidation redirects single-hop · full browser gate set · both fixed URLs verified as single-hop 301 on the served export |

Fixes two production **404s** on URLs the site's own seed map generates
(`/word-searches/holidays/back-to-school-word-search` and
`/word-searches/wellness/gratitude-word-search`), adds a non-vacuous guard against the
drift that caused them, and carries the indexing investigation and the GitHub Support
request draft.

**Open decision:** fold into the December 18 publication, or take the December 25 hold
slot. Seven added lines of source, no shared file with any other candidate.
**Recommendation: fold into December 18** — the change cannot interact with the PDF
package and a live 404 is worth a week.

### 2 — WS-W51-01, static curated PDFs · **Dec 17 / Dec 18** (owner-approved)

| | |
| --- | --- |
| Branch / SHA | `release/2026-W51-static-printables` @ **`28367aa`** |
| PR | [#126](https://github.com/suhas-sunder/wordsearch/pull/126) (draft, MERGEABLE) |
| Record | [WS-W51-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-static-printables/docs/releases/WS-W51-01.md) |
| Dependency | **none.** WS-A02 removed as a dependency on 2026-12-11 |
| Independently releasable | **yes** |
| Validation | 758/758 tests · build exports **64 PDFs for 16 puzzles**, 1,896 KB · `audit:printables` · `audit:routes` 298 link targets · full browser gate set · one-click download verified **with JavaScript disabled** |

**Verified, not assumed:** each of the 16 collection pages was loaded in real Chromium,
the rendered grid read from the live DOM, and all 64 PDFs checked to contain that exact
grid — **16/16 puzzles, 18 × 18, 324 cells, 20 placed words.**
`lib/puzzle/output-options.ts` is byte-identical to `main`, so `includeAnswerKey` is still
`false` globally.

**Known risk:** PDFs are `noindex` initially by design; whether to let them be indexed
later is a separate owner decision. The package also **adds 2,771 px of mobile page
height** for its 32 direct PDF links — the cost of closing the measured gap.

### 3 — WS-W52-01, bounded custom-title PDF fit · **Jan 7 / Jan 8 2027** (owner-approved)

| | |
| --- | --- |
| Branch / SHA | `release/2026-W52-pdf-title-fit` @ **`d6850ee`** |
| PR | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) (draft, MERGEABLE) |
| Record | [WS-W52-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W52-pdf-title-fit/docs/releases/WS-W52-01.md) |
| Dependency | **none** |
| Independently releasable | **yes** |
| Validation | 761/761 tests · `audit:published-pdf-fit` **604 measured outputs, zero findings** · `audit:print-measure` zero findings · full browser gate set |

**Scope extended on the owner's direction** from the error message to an actual layout
fix: a title that misses the preferred size steps down to a **12pt floor**. Longest title
that exports instead of failing: **43 → 65** characters with the name/date line on,
**65 → 98** with it off, **20 → 30** for a single unbreakable word.

**Existing outputs are provably unchanged:** 980 deterministic outputs — all 227 curated
records in four shapes plus a 72-case option sweep — are **byte-identical** with and
without the change.

### 4 — WS-W02-01, first-screen rebuild · **Jan 14 / Jan 15 2027** (owner-approved)

| | |
| --- | --- |
| Branch / SHA | `release/2027-W02-first-screen` @ **`68f708a`** |
| PR | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) (draft) |
| Record | [WS-W02-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2027-W02-first-screen/docs/releases/WS-W02-01.md) |
| Dependency | **WS-W51-01** — a real one, not an artefact: the hero's download promise is only true once #126 ships. **Restacked 2026-12-11 onto the current W51 head `28367aa`**, so it never depends on an outdated stacked branch |
| Independently releasable | **no** — one dependency, one deep |
| Validation | 758/758 tests on the integrated tree · `audit:routes` 298 targets · `test:a11y` 14 archetypes · full browser gate set |

**Re-measured from scratch**, three builds served simultaneously in one Chromium session:
first puzzle card **1,529 → 1,034 px at 390 px (−495, −32%)**, 1,212 → 1,073 desktop,
first direct download 1,694 → 1,199, above-fold text **down** 644 → 623 characters, zero
overflow, no errors. Title, canonical, robots, H1, description, the 16 puzzle links and
all 6 JSON-LD blocks are identical across all three builds.

### 5 — WS-W03-01, harder directional variants · **unscheduled, awaiting review**

| | |
| --- | --- |
| Branch / SHA | `release/2027-W03-direction-variants` @ **`c5746df`** |
| PR | none yet — open as draft when the owner wants it reviewed |
| Record | [WS-W03-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2027-W03-direction-variants/docs/releases/WS-W03-01.md) |
| Dependency | **none** |
| Independently releasable | **yes** |
| Validation | 767/767 tests (9 new assertions) · `audit:routes` 283 link targets · `test:a11y` · full browser gate set · 49 of 151 pages render the control, sitemap unchanged at 218 |

**Carries a correction to its own design.** The design claimed the control takes the
catalogue "from 16 to 151" topics at Hard. It does not: `content/registry.ts:170-174`
gives **every published non-easy topic all eight directions**, so only the **49 easy
topics** are eligible. What separates the hard collection from the medium catalogue is
grid size and word count, which a directional variant cannot replicate. The design's
proposed sentence for the hard collection was **dropped** rather than reworded, because it
would have been untrue.

Measured: published easy topics have **zero** words running backwards or upwards;
variants have a median of **six**. Density 49.3% → 48.6% median, still above the
reviewed-hard 42.3% baseline. **Zero** words unplaced across all 49.

---

## Advertising experiments — measured, not scheduled

Both built on separate experimental branches and measured. **Neither is proposed for
deployment**; the owner's instruction was to review the measured results first.

| | P-1 wrapper padding | P-2 deferred initiation |
| --- | --- | --- |
| Branch / SHA | `experiment/ads-p1-wrapper-padding` @ **`728895a`** | `experiment/ads-p2-deferred-initiation` @ **`55b8e2f`** |
| Record | [16-advertising-experiments.md](https://github.com/suhas-sunder/wordsearch/blob/experiment/ads-p2-deferred-initiation/docs/recovery/16-advertising-experiments.md) | same |
| Measured gain | **36 px** of mobile vertical space; desktop byte-identical | Speed Index **1,760–1,801 → 1,524–1,539 ms (−13%)** on the collection page |
| Performance | **neutral** — FCP 1,051 ms in all 6 runs, CLS 0, requests and bytes unchanged | FCP, LCP, CLS unchanged; first ad request ~25 ms later |
| Risk | low. Slot size, count and position unchanged; minimum ad-to-content gap not reduced on any route | higher. Below-fold units request on approach, which is **not** a documented AdSense mechanism |

**Corrections to the original investigation, both from measurement:**

- P-1's estimated "up to ~110 px" **was wrong.** A live slot has
  `border-color: transparent`, so the padding is the only visual separation from content;
  36 px is what can safely be recovered.
- P-2's loader idle-yield shows **no measurable timing effect.** The hypothesis that it
  recovers part of production's 4.7 s FCP is **not demonstrated.** The Speed Index gain
  comes from below-fold unit deferral, and it is **route-dependent** — no clear win on the
  puzzle page, where the ranges overlap.

**Two things could not be measured locally and are not claimed:** consent/CMP behaviour
(zero consent requests are served to a `127.0.0.1` origin) and fill rate or revenue.
**No revenue-neutrality claim is made in either direction.**

Suggested order if the owner wants to proceed: **P-1 alone first** — layout-only and
measurably performance-neutral — and hold P-2 until its consent behaviour is observed on
the real domain.

---

## Open, but not schedulable — needs the owner

| Item | Why | Where |
| --- | --- | --- |
| WS-A02 **semantic** redesign | Deferred by decision, no date. Not a dependency of anything | this file |
| P-1 / P-2 deployment | Measured; awaiting review of the results | [16-advertising-experiments.md](https://github.com/suhas-sunder/wordsearch/blob/experiment/ads-p2-deferred-initiation/docs/recovery/16-advertising-experiments.md) |
| **Auto ads on collection pages** | 124 px of above-the-cards furniture that no code can control. Exact console steps are written out: *Ads → By site → Edit* for Auto ads and Ad load; *Manage/Exclusions → Add exclusion → `/collections/*`* to stop injection there only | same record, final section |
| Cloudflare Web Analytics (O-1) | Dashboard setting | Cloudflare console |
| One indexing request for `baby-animals` | Google's stored verdict is a 404 from a crawl **five weeks before the page existed** | [15-indexing-remediation.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/recovery/15-indexing-remediation.md) §6 |
| Search Console manual actions | Not exposed by the available API scope | Search Console |
| GitHub object purge | Only Support can expire unreachable objects. **The exact request is drafted and ready** | [github-support-request.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/recovery/github-support-request.md) |

---

## Documentation — no separate deploy

Per the owner's instruction to avoid separate production deployments for
documentation-only changes:

- [#129](https://github.com/suhas-sunder/wordsearch/pull/129) (advertising investigation
  and hard-inventory design, now corrected) is **documentation only.** It should be merged
  **alongside a code publication**, not on its own Friday. The natural carrier is the
  December 18 release.
- The indexing investigation, the Support request draft and the advertising experiment
  record travel with their own packages, so none of them needs a slot either.

---

## Schedule

| Review / Friday | Package | Notes |
| --- | --- | --- |
| **Dec 11 — done** | WS-R01 | Released, `871ba58`, deploy `6b1c7244880abcea1b523303` |
| Dec 17 / **Dec 18** | **WS-W51-01** static printables, `28367aa` | Owner-approved. **Recommended to carry WS-R02 and documentation PR #129** |
| Dec 24, Dec 31 | — | **Holds.** Unchanged |
| Jan 7 / **Jan 8** | **WS-W52-01** PDF title fit, `d6850ee` | Owner-approved, independent |
| Jan 14 / **Jan 15** | **WS-W02-01** first screen, `68f708a` | Owner-approved, after WS-W51-01 |
| Jan 21 onward | WS-W03-01 direction variants `c5746df`, then WS-O05 header, WS-O09 attribution, WS-O03 residual copy, WS-O10 dark mode… | WS-W03-01 needs review first; the owner queue is otherwise unchanged |
| **January 2028** | **Final owner review** | **Unchanged** |

### A foreseeable integration conflict, already resolved

Each candidate merged cleanly into `main` **alone**, but three of them appended a row to
the end of the same table in `docs/recovery/data/README.md`, so they conflicted with
**each other**. Each row was moved beside a topical sibling, giving the three edits
distinct context. All four now stack cleanly in release order with **765/765** tests
passing on the fully integrated tree, 37 redirects and 218 sitemap routes all reachable.

## No ranking recovery is claimed

by any package above. Each is justified by a product measurement, and the monitoring plan
in [`docs/recovery/08-monitoring-and-rollback.md`](../recovery/08-monitoring-and-rollback.md)
treats search metrics as observations rather than targets. The indexing work explicitly
records that Google declining to index a technically sound page is **not** a defect, and
two plausible explanations for it were measured and **rejected** rather than acted on.
