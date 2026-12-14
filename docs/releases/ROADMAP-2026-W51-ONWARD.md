# Release roadmap — finalized

**Finalized 2026-12-11** against the owner's final decisions. Supersedes the
forward-looking rows in [README.md](README.md).

Every scheduled package below is **owner-approved and requires no further approval**. Each
is ready for unattended publication on its date: no stale dependency, no outdated stacked
branch, and the decided sequence verified to merge cleanly at every step.

- **Current `main`:** `160bb44c28198bf64ef65ab109ef048f1417d734`
- **Last code release:** `871ba58ac6077942a2c90270badbf1e436b45cae`, Netlify deploy
  `6b1c7244880abcea1b523303`, published 2026-12-11T22:00:48.953Z
- **Verified live 2026-12-11:** no `/printables/*.pdf`, no variant offers, both restored
  redirects still 404, sitemap 218. **Nothing is published early.**
- **Cadence:** review Thursday, release Friday. Unchanged.
- **Holds:** **2026-12-25 and 2027-01-01, both preserved.**
- **January 2028 final owner review: unchanged** (see [FINAL-READINESS.md](FINAL-READINESS.md)).

Candidate SHAs are branch heads at the time of writing, given so the owner can verify what
was validated. Each pull request is authoritative for its branch head.

The [navigation, spacing and generator refinement](2026-12-18-navigation-builder-refinement.md)
joins the December 18 package on #131. The January 8, January 15 and January 22
candidates inherit it in publication order. The refinement has its own rollback
boundary so the December indexing repairs and static printables can stay in place.

## Owner decisions, 2026-12-11

| Decision | Effect |
| --- | --- |
| **WS-R02 approved for December 18**, with static printables, **in a single production release** | Merged onto one branch so one merge produces one deployment. [PR #131](https://github.com/suhas-sunder/wordsearch/pull/131) is the December 18 release |
| **Both holiday holds preserved** | December 25 and January 1 remain empty |
| **Direction variants scheduled for January 22** | WS-W03-01, [PR #132](https://github.com/suhas-sunder/wordsearch/pull/132) |
| **P-1 and P-2 deferred indefinitely**, pending stronger evidence | Branches retained, no pull requests, not scheduled |
| **Current Auto ads settings retained** | No console change requested; the steps stay recorded for reference |
| **Existing reviewed puzzle definitions preserved** | Standing constraint on every package. WS-A02's semantic redesign stays deferred |
| **Search Console manual actions and security issues are clear** | Both items closed; neither is outstanding |

## The two rules this roadmap enforces

1. **No package depends on merging an outdated stacked branch.** The old stacked PRs — #2,
   #3, #5, #9 — are superseded: their code is on `main`, and merging them would replay
   stale trees.
2. **No documentation-only production deployment.** Documentation travels inside a code
   release.

---

## Schedule

| Review / Friday | Package | SHA | Merge |
| --- | --- | --- | --- |
| **Dec 11 — done** | WS-R01 | `871ba58` | Released, deploy `6b1c7244880abcea1b523303` |
| Dec 17 / **Dec 18** | **WS-R02 + WS-W51-01 + investigation docs** — one release | see [#131](https://github.com/suhas-sunder/wordsearch/pull/131) | **Merge #131 only.** Do **not** also merge #126 or #129 — their commits are already inside it |
| Dec 24 | — | — | **Hold** |
| Dec 31 | — | — | **Hold** |
| Jan 7 / **Jan 8** | **WS-W52-01** PDF title fit | `92febf0` | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) |
| Jan 14 / **Jan 15** | **WS-W02-01** first screen | `048ea7c` | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) |
| Jan 21 / **Jan 22** | **WS-W03-01** direction variants | `177c549` | [#132](https://github.com/suhas-sunder/wordsearch/pull/132) |
| Jan 28 onward | WS-O05 header, WS-O09 attribution, WS-O03 residual copy, WS-O10 dark mode… | — | Owner queue, unchanged |
| **January 2028** | **Final owner review** | — | **Unchanged** |

**The decided sequence was verified end to end:** Dec 18 → Jan 8 → Jan 15 → Jan 22 merges
cleanly at every step, with **774/774** tests, 218 sitemap routes all reachable and 37
redirects on the fully integrated tree.

No content publication is scheduled.

---

## December 18 — the single release

| | |
| --- | --- |
| Branch | `release/2026-W51-indexing-remediation` |
| PR | [#131](https://github.com/suhas-sunder/wordsearch/pull/131) (draft, MERGEABLE) |
| Contains | **WS-R02** indexing remediation (impl. `82c87c6`) · **WS-W51-01** static curated PDFs · the advertising-performance and hard-inventory investigation documents |
| Records | [WS-R02.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/releases/WS-R02.md) · [WS-W51-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/releases/WS-W51-01.md) |
| Dependency | **none** |
| Rollback | `160bb44` for the whole release; `82c87c6` reverts the redirects alone, `d7bbd68` the guard alone |

**Do not also merge [#126](https://github.com/suhas-sunder/wordsearch/pull/126) or
[#129](https://github.com/suhas-sunder/wordsearch/pull/129).** Both stay open as per-package
review surfaces; their commits are contained in #131, so merging them would produce a
second deployment for no change.

### What it delivers

- Two production **404s** fixed — `/word-searches/holidays/back-to-school-word-search` and
  `/word-searches/wellness/gratitude-word-search`, both restored to single-hop 301s to
  their `classroom-values` canonicals — plus a non-vacuous guard against the registry drift
  that lost them.
- **64 static curated PDFs** for the 16 reviewed hard puzzles, Letter and A4, with and
  without the answer key, linked directly from the collection cards and puzzle pages.
  One-click download verified **with JavaScript disabled**.
- The indexing investigation, the advertising investigation, the hard-inventory design and
  the GitHub Support request draft.

### Validation on the combined release

`audit:content`, `lint`, `typecheck`, **762/762 tests**, `build` (64 PDFs, 1,896 KB),
`audit:static-host` (218 sitemap pages all reachable, 37 redirects), `git diff --check`,
`audit:routes` (24 consolidation redirects single-hop, 298 link targets),
`audit:printables`, `audit:published-pdf-fit` (zero findings), `test:a11y`, `test:ads`,
`test:navigation`, `test:preview`, `test:instructions`, `test:directions`,
`test:route-ad-contract`, `audit:pdf`, `test:e2e` — **all pass.**

Both packages' effects verified serving together: the two redirects return 301 to the right
canonicals, and `/printables/science-biology-word-search-letter.pdf` returns 200
`application/pdf`.

**Reviewed puzzle definitions preserved:** all 16 grids, seeds, word banks, difficulty
settings, directions, placements, answers and share compatibility unchanged, verified 16/16
against the browser-rendered grids. `lib/puzzle/output-options.ts` is byte-identical to
`main`.

---

## January 8 — WS-W52-01, bounded custom-title PDF fit

| | |
| --- | --- |
| Branch / SHA | `release/2026-W52-pdf-title-fit` @ **`92febf0`** |
| PR | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) (draft, MERGEABLE) |
| Dependency | **none** — independent of every other package |
| Validation | 761/761 tests · `audit:published-pdf-fit` **604 outputs, zero findings** · `audit:print-measure` zero findings · full browser gate set |

A title that misses the preferred size steps down to a **12pt floor** instead of failing.
Longest title that exports: **43 → 65** characters with the name/date line on, **65 → 98**
with it off, **20 → 30** for a single unbreakable word.

**Existing outputs provably unchanged:** 980 deterministic outputs — all 227 curated records
in four shapes plus a 72-case option sweep — are **byte-identical** with and without the
change.

---

## January 15 — WS-W02-01, first-screen rebuild

| | |
| --- | --- |
| Branch / SHA | `release/2027-W02-first-screen` @ **`048ea7c`** |
| PR | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) (draft, MERGEABLE) |
| Dependency | WS-W51-01 — **satisfied on December 18**, four weeks earlier, so no stale dependency remains at publication |
| Validation | 758/758 tests · `audit:routes` 298 targets · `test:a11y` 14 archetypes · full browser gate set |

First puzzle card **1,529 → 1,034 px at 390 px (−495, −32%)**, 1,212 → 1,073 desktop, first
direct download 1,694 → 1,199, above-fold text **down** 644 → 623 characters, zero overflow,
no errors. Title, canonical, robots, H1, description, the 16 puzzle links and all 6 JSON-LD
blocks identical to `main`.

---

## January 22 — WS-W03-01, harder directional variants

| | |
| --- | --- |
| Branch / SHA | `release/2027-W03-direction-variants` @ **`177c549`** |
| PR | [#132](https://github.com/suhas-sunder/wordsearch/pull/132) (draft) |
| Dependency | **none** |
| Validation | 767/767 tests (9 new assertions) · `audit:routes` 283 targets · `test:a11y` · full browser gate set · 49 of 151 pages render the control, sitemap unchanged at 218 |

An optional **"More challenging directions"** variant of the 49 eligible reviewed puzzles,
linking into the existing noindex `/play/<state>` route. No new page, no new URL.

**Carries a correction to its own design:** the claimed "16 → 151" is wrong — published
non-easy topics already use all eight directions, so only the **49 easy topics** are
eligible. The design's proposed hard-collection sentence was dropped rather than reworded,
because it would have been untrue.

Measured: published easy topics have **zero** words running backwards or upwards; variants
have a median of **six**. Density 49.3% → 48.6% median, still above the reviewed-hard 42.3%
baseline. **Zero** words unplaced across all 49. All 16 reviewed Hard puzzles excluded by
the eligibility test, with a test pinning that count.

---

## Deferred indefinitely — P-1 and P-2 advertising experiments

| | P-1 wrapper padding | P-2 deferred initiation |
| --- | --- | --- |
| Branch / SHA | `experiment/ads-p1-wrapper-padding` @ `728895a` | `experiment/ads-p2-deferred-initiation` @ `7e41be9` |
| Status | **Deferred indefinitely** (owner, 2026-12-11) | **Deferred indefinitely** (owner, 2026-12-11) |
| PR | none, intentionally | none, intentionally |

Branches retained so the implementations and measurements survive. The deferral matches what
the measurements support: P-1 buys **36 px** at no measured cost but no measured benefit, and
P-2's two decisive questions — **consent behaviour and fill rate — cannot be answered without
production serving.** Full record:
[16-advertising-experiments.md](https://github.com/suhas-sunder/wordsearch/blob/experiment/ads-p2-deferred-initiation/docs/recovery/16-advertising-experiments.md).

**Current Auto ads settings are retained.** No console change is requested.

---

## Resolved, delivered or superseded — nothing to schedule

| Item | Status |
| --- | --- |
| WS-W46-01 / WS-A01 directions | **Delivered.** PR #2 superseded |
| WS-W47-01 / WS-A03 input bounds | **Delivered.** PR #9 superseded |
| WS-W49-01 / WS-A04 worksheet integrity | **Delivered** |
| WS-W50-01 / WS-A06 instructions | **Delivered**, completed in WS-R01. PR #5 superseded |
| **WS-W48-01 / WS-A02 difficulty** | **Resolved.** Control fix delivered (`7211ff2`); semantic redesign **deferred, no date**; not a dependency of anything. [PR #3](https://github.com/suhas-sunder/wordsearch/pull/3) remains unmergeable |
| WS-W51-01 Owner 1 logo | **Superseded.** Released 2026-11-06 as `471a118` |
| WS-W50-02 hard printable discovery | **Released.** `7ba3688` |
| WS-R01 reachability, WS-A06 completion, hygiene guard | **Released.** `871ba58` |
| **Auto ads on collection pages** | **Decided: retain current settings** |
| **Cloudflare Web Analytics (O-1)** | Owner's dashboard call; not a release item |
| **Search Console manual actions** | **Clear** (owner-confirmed 2026-12-11) |
| **Search Console security issues** | **Clear** (owner-confirmed 2026-12-11) |

## Owner-side items with no code component and no release slot

| Item | Note |
| --- | --- |
| **One** indexing request for `/word-searches/animals/baby-animals-word-search` | Google's stored verdict is a 404 from a crawl **five weeks before the page existed**. Optional |
| Inspect the two restored redirects after December 18 | Confirm Google sees `301` rather than `404`. No indexing request needed for a redirect source |
| GitHub object purge | Request drafted and ready; **optional**, and less urgent now that the public documentation no longer lists the object SHAs. See [github-support-request.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/recovery/github-support-request.md) |

**No indexing requests** for the 13 crawled-not-indexed, 3 discovered or 2 unknown URLs.
They are technically sound, and two explanations for their status were measured and
rejected.

## No ranking recovery is claimed

by any package above. Each is justified by a product measurement, and
[`docs/recovery/08-monitoring-and-rollback.md`](../recovery/08-monitoring-and-rollback.md)
treats search metrics as observations rather than targets.
