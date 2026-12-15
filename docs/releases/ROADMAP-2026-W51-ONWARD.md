# Release roadmap — finalized

**Updated for the owner-approved interaction and tool-discovery release.** Supersedes the
forward-looking rows in [README.md](README.md).

Every scheduled package below is **owner-approved and requires no further approval**. Each
is ready for unattended publication on its date: no stale dependency, no outdated stacked
branch, and the decided sequence verified to merge cleanly at every step.

- **December package:** #131 delivered early in one production release. The
  [release record in issue #113](https://github.com/suhas-sunder/wordsearch/issues/113)
  carries the production merge SHA, exact branch head and published Netlify deploy ID.
- **Baseline before #131:** `c00d2771cfc8632a4e87be2d990f7a6d07683b29`, Netlify deploy
  `6b1f32c7bb4b9ba17dece8da`. This baseline already has production-only AdSense.
- **December 18:** monitoring only. Check the restored redirects, PDF delivery,
  canonicals, and the hard-printable cohort separately from sitewide traffic.
- **Cadence:** review Thursday, release Friday. Unchanged.
- **Holds:** **2026-12-25 and 2027-01-01, both preserved.**
- **January 2028 final owner review: unchanged** (see [FINAL-READINESS.md](FINAL-READINESS.md)).

Candidate SHAs are branch heads at the time of writing, given so the owner can verify what
was validated. Each pull request is authoritative for its branch head.

The [navigation, spacing and generator refinement](2026-12-18-navigation-builder-refinement.md)
shipped with #131. The January candidates inherit acceptance code `c0984bb8b3f5bc241998c73e586c64be5cf7c912`
in publication order.

## December 14 interaction and tool discovery

The owner-approved follow-up carries forward the published search and creator-discovery
work, adds a synchronized 200 ms finder fade and reduced-motion-aware feedback, and
replaces the shared tool links with eight descriptive cards. The category card links
directly to the grid of published categories. There are no new sitemap entries.
The application change is `9815f298070af31a10de51aaa44aef33a5c31c12`.
[Issue #113](https://github.com/suhas-sunder/wordsearch/issues/113) records the
published main SHA, Netlify deployment ID and production verification.

The three January candidates include these changes in the existing release order.
Their dates and the holiday holds below still apply. The rollback boundary for this
follow-up is `ecc4244f520d5214f3a603dd1dc323fd5140d8ab` and Netlify deploy
`6b1f872941c6a53e9a3f2d2a`.

## December 14 search and creator discovery

This owner-approved package ships the translucent search backdrop, the ad-free
search fallback when an ad needs clearance, first-character suggestions and the
[six approved discovery destinations and verified profiles](PORTFOLIO-DISCOVERY.md).
It inherits the published December package and adds no sitemap entries. The
approved application tree ends at `2d50ce987babb5db9ae4a0fbee6bea97b07b7ccb`.
[Issue #113](https://github.com/suhas-sunder/wordsearch/issues/113) records the
exact published GitHub and Netlify identifiers from this transaction.

Validation on the combined tree passed lint, type checking, 766 tests, the
production-mode static export and the crawl audit for 218 routes and 37 permanent
redirects. The build exported 64 PDFs. Six matched open and closed viewport pairs
at 390, 768 and 1440 px in light and dark mode showed no page displacement.
Browser checks passed first-character ranking, quick edits, keyboard and touch,
ad-safe fallback, footer accessibility, shared puzzle output and Binary print
geometry. The creator-discovery review covered 60 full-page renders. Ad provider
traffic was intercepted during testing.

The January candidates carry this application tree in publication order. The
January 8 candidate depends on this release, January 15 depends on January 8
and the static PDFs, and January 22 depends on January 15. Each final candidate
passed its static build and crawl audit. The focused January measurements below
remain the acceptance evidence for their scheduled differences.

The rollback boundary for this package is `c2acc1dab78beeba38db432453aa6871608d5ab1`
and Netlify deploy `6b1f745c3ef9a241877be13f`. For narrower rollback, revert
only the affected search or creator-discovery changes and retain the December
indexing, printable and production advertising corrections.

## Owner decisions, 2026-12-11

| Decision | Effect |
| --- | --- |
| **WS-R02, static printables and UI refinements approved for early publication** | [PR #131](https://github.com/suhas-sunder/wordsearch/pull/131) is the single production release. December 18 remains a monitoring window |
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
| **Dec 18** | **Monitoring only** after early delivery of #131 | [Release record](https://github.com/suhas-sunder/wordsearch/issues/113) | No deployment scheduled |
| Dec 24 / **Dec 25** | — | — | **Hold** |
| Dec 31 / **Jan 1** | — | — | **Hold** |
| Jan 7 / **Jan 8** | **WS-W52-01** PDF title fit | `7bc76a723cf96598aa400fca9c46adf92c9d4ad1` | `codex/reconcile-127`, tracking [#127](https://github.com/suhas-sunder/wordsearch/pull/127) |
| Jan 14 / **Jan 15** | **WS-W02-01** first screen | `0e9d081ecefba169fdefdca68dad80a588cf38de` | `codex/reconcile-128`, tracking [#128](https://github.com/suhas-sunder/wordsearch/pull/128) |
| Jan 21 / **Jan 22** | **WS-W03-01** direction variants | `0d8cb0433e8afb2eee58e53614b10e027054bdcc` | `codex/reconcile-132`, tracking [#132](https://github.com/suhas-sunder/wordsearch/pull/132) |
| Jan 28 onward | WS-O05 header, WS-O09 attribution, WS-O03 residual copy, WS-O10 dark mode… | — | Owner queue, unchanged |
| **January 2028** | **Final owner review** | — | **Unchanged** |

The reconciled January heads build on the preceding scheduled source with the
same accepted navigation, creator links, builder and advertising protection. The three
`codex/reconcile-*` branches are the release sources. The original draft PR
heads are historical tracking references.

No content publication is scheduled.

---

## December package — delivered early

| | |
| --- | --- |
| Branch | `release/2026-W51-indexing-remediation` |
| PR | [#131](https://github.com/suhas-sunder/wordsearch/pull/131) |
| Contains | **WS-R02** indexing remediation · **WS-W51-01** static curated PDFs · navigation, spacing, builder and generator refinements · release investigations |
| Records | [WS-R02.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/releases/WS-R02.md) · [WS-W51-01.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/releases/WS-W51-01.md) |
| Dependency | Expedited baseline `c00d2771cfc8632a4e87be2d990f7a6d07683b29` |
| Rollback | Revert the production merge against its first parent to restore the expedited baseline and keep production-only ads. For a narrower change, revert the affected UI or redirect/PDF changes and leave the other corrections live |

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

Final acceptance added 764 passing automated tests on the December candidate,
241 before-and-after stock definitions including specialty routes and legacy
replay, and browser output checks for 11 usable generators. The Binary test
verified all 72 labels on one Letter page and rejected a genuinely overflowing
glyph. Overlay checks covered both themes, desktop, tablet and mobile, ad
placeholders and protected simulated fills. Provider traffic was intercepted.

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
| Branch / SHA | `codex/reconcile-127` @ `7bc76a723cf96598aa400fca9c46adf92c9d4ad1` |
| Tracker | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) |
| Dependency and rollback | December 14 search and creator-discovery release and the published December package. Revert bounded-title fitting independently |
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
| Branch / SHA | `codex/reconcile-128` @ `0e9d081ecefba169fdefdca68dad80a588cf38de` |
| Tracker | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) |
| Dependency and rollback | January 8 predecessor and the published static PDFs. Revert the incremental hard-printable first-screen changes independently |
| Validation | 758/758 tests · `audit:routes` 298 targets · `test:a11y` 14 archetypes · full browser gate set |

First puzzle card **1,529 → 1,034 px at 390 px (−495, −32%)**, 1,212 → 1,073 desktop, first
direct download 1,694 → 1,199, above-fold text **down** 644 → 623 characters, zero overflow,
no errors. Title, canonical, robots, H1, description, the 16 puzzle links and all 6 JSON-LD
blocks identical to `main`.

---

## January 22 — WS-W03-01, harder directional variants

| | |
| --- | --- |
| Branch / SHA | `codex/reconcile-132` @ `0d8cb0433e8afb2eee58e53614b10e027054bdcc` |
| Tracker | [#132](https://github.com/suhas-sunder/wordsearch/pull/132) |
| Dependency and rollback | January 15 predecessor. Revert the directional variant links and definitions independently |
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
| Inspect the two restored redirects during the December 18 monitoring window | Confirm Google sees `301` rather than `404`. No indexing request needed for a redirect source |
| GitHub object purge | Request drafted and ready; **optional**, and less urgent now that the public documentation no longer lists the object SHAs. See [github-support-request.md](https://github.com/suhas-sunder/wordsearch/blob/release/2026-W51-indexing-remediation/docs/recovery/github-support-request.md) |

**No indexing requests** for the 13 crawled-not-indexed, 3 discovered or 2 unknown URLs.
They are technically sound, and two explanations for their status were measured and
rejected.

## No ranking recovery is claimed

by any package above. Each is justified by a product measurement, and
[`docs/recovery/08-monitoring-and-rollback.md`](../recovery/08-monitoring-and-rollback.md)
treats search metrics as observations rather than targets.
