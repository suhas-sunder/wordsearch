# Release roadmap

## December 13, 2026 publication record

The expedited UI and production-only AdSense isolation are live on `main` at [`c00d2771cfc8632a4e87be2d990f7a6d07683b29`](https://github.com/suhas-sunder/wordsearch/commit/c00d2771cfc8632a4e87be2d990f7a6d07683b29). Netlify published [deploy `6b1f32c7bb4b9ba17dece8da`](https://app.netlify.com/projects/ilovewordsearch/deploys/6b1f32c7bb4b9ba17dece8da) at 7:06 p.m. Eastern. The one fast-forward of `main` triggered that production deploy. The prior production rollback boundary is `160bb44c28198bf64ef65ab109ef048f1417d734` / Netlify `6b1c80365ee56b543cc4fb15`. Preserve isolation if reverting UI changes alone. The pre-isolation deploy has the historical nonproduction ad eligibility gap.

| Review / release | Tracking PR | GitHub branch to use and exact remote head | Release dependency and rollback |
| --- | --- | --- | --- |
| Dec 17 / **Dec 18** | [#131](https://github.com/suhas-sunder/wordsearch/pull/131) | [`release/2026-W51-indexing-remediation`](https://github.com/suhas-sunder/wordsearch/tree/release/2026-W51-indexing-remediation) · `4e31c0f714b166a39d1a10c39892a6d4ab3814a9` | Depends on the published expedited fix. Revert the December changes while retaining it. |
| Jan 7 / **Jan 8** | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) | [`codex/reconcile-127`](https://github.com/suhas-sunder/wordsearch/tree/codex%2Freconcile-127) · `ac15cfb2fb53a9d6c00e7fd6b7b54215618cb935` | Stacked on reconciled #131 for the tested sequence. Revert the PDF title-fit change independently. |
| Jan 14 / **Jan 15** | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) | [`codex/reconcile-128`](https://github.com/suhas-sunder/wordsearch/tree/codex%2Freconcile-128) · `1ea12dcb67ece0d39b3be17f9bd16a4c0650e4ab` | Stacked on reconciled #127 and uses #131 static PDFs. Revert the finder and collection intro increment while retaining direct PDFs. |
| Jan 21 / **Jan 22** | [#132](https://github.com/suhas-sunder/wordsearch/pull/132) | [`codex/reconcile-132`](https://github.com/suhas-sunder/wordsearch/tree/codex%2Freconcile-132) · `83ff63b4e07cf62055cc1216956f84da8e5ef2ce` | Stacked on reconciled #128. Revert the optional directional offers independently. |

The original #127, #128 and #132 heads remain available for historical review. Use the replacement branches above for release integration. #131 fast-forwarded in place, and all four remote tips carry the expedited header, theme and AdSense isolation. Each week, record the actual preceding Git and Netlify production identities before the scheduled push. The holiday holds and the January 7, 2028 final owner review remain in place. This roadmap update is published on its own documentation branch to preserve the exact production and candidate tips.

- **Advertising.** Netlify supplies the read-only production context and site metadata to the build. A clean build using that metadata and the 13 positive/negative intercepted fixtures passed. The actual published approved domain mounted the original publisher and four expected slots at the audited width and made one intercepted loader request per fixture. The immutable Netlify permalink mounted zero units and made zero provider requests. Across all checks, zero requests reached ad providers. Regional Google CMP operation and real serving/fill await passive production data. Auto ads settings and P-1/P-2 remain unchanged.
- **Production functionality.** The 218 sitemap URLs matched the preceding deployment exactly. Homepage, Dog Word Search and hard-printable collection canonicals matched. The Dog puzzle showed the same 144 letters in preview and answer mode, prepared a two-page print layout, downloaded a valid two-page PDF, and linked to its working noindex play state. The Search finder opened and closed by keyboard as expected. The December static-PDF path and both pending redirect sources still returned 404. A repeatable React hydration recovery warning occurred on the immutable Netlify permalink while the same feature checks still passed. The canonical production hostname showed no page errors.
- **Performance candidate.** Keep `dc617c7e555a3daea0894795a7b29e4fa0aec48c` independent. It saved 39.8 KB and six initial requests in the measured cold mobile test. The historical 493 KB increase remains only partially attributed, and the blocking-time samples overlap. Recommend review January 28 for January 29 only if the Friday is still uncommitted and the exact candidate passes a fresh validation. Otherwise use the next uncommitted Friday. This recommendation does not reserve a release date.

The branch mappings and production record are also in [issue #113](https://github.com/suhas-sunder/wordsearch/issues/113).

---

## December 13, 2026 pre-publication reconciliation

The exact production reference remains `160bb44c28198bf64ef65ab109ef048f1417d734`, Netlify deploy `6b1c80365ee56b543cc4fb15`, confirmed published on December 11. The expedited UI and AdSense isolation are ready together as a local candidate. The weekly candidates below are also local. Remote heads and Netlify production are unchanged.

### Release candidates and rollback

The pre-publication table records the local validation and original upstream heads. Use the publication table above for final GitHub branch names and rollback boundaries. The local heads contain the approved work in publication order. Recheck them against the live branch immediately before each release, and record the current published deploy ID for rollback.

| Release | Exact upstream PR head reviewed | Reconciled local branch and exact SHA | Tested base and rollback boundary |
| --- | --- | --- | --- |
| Expedited UI and AdSense isolation | `main` at `160bb44c28198bf64ef65ab109ef048f1417d734` | `codex/recovery-ads-isolation` at `c00d2771cfc8632a4e87be2d990f7a6d07683b29`. UI-only review tip is `bf665362cd3489f4514460d3ce89e361c6e6a08b`. | Prior production deploy `6b1c80365ee56b543cc4fb15` for a full rollback. Revert UI separately to keep isolation. Use the emergency ad off setting if provider eligibility needs containment. |
| Dec 17 review / **Dec 18 release** | [#131](https://github.com/suhas-sunder/wordsearch/pull/131) · `c3010dfa4eeae04066d642923dbdcd4dcd76f19c` | `codex/reconcile-131` · `4e31c0f714b166a39d1a10c39892a6d4ab3814a9` | Expedited combined candidate. Roll back the December package to the preceding deploy and preserve expedited fixes. |
| Jan 7 review / **Jan 8 release** | [#127](https://github.com/suhas-sunder/wordsearch/pull/127) · `92febf0561a90452a47c4ca0e935278e8fa76164` | `codex/reconcile-127` · `ac15cfb2fb53a9d6c00e7fd6b7b54215618cb935` | Reconciled #131. The PDF title fit and its evidence can be reverted independently. |
| Jan 14 review / **Jan 15 release** | [#128](https://github.com/suhas-sunder/wordsearch/pull/128) · `048ea7c571017d668212dbd7edee7cdcaffe1485` | `codex/reconcile-128` · `1ea12dcb67ece0d39b3be17f9bd16a4c0650e4ab` | Reconciled #127, with #131 static PDFs in its history. Roll back the collection-only increment and keep the PDFs. |
| Jan 21 review / **Jan 22 release** | [#132](https://github.com/suhas-sunder/wordsearch/pull/132) · `177c5492e7d4a565abdff1eec061fdb2f25ee73b` | `codex/reconcile-132` · `83ff63b4e07cf62055cc1216956f84da8e5ef2ce` | Reconciled #128. The directional offers and their support code form a standalone rollback. |

The December 25 and January 1 holidays, later review windows, and the January 2028 final review retain the owner's December 11 schedule. #126 and #129 are already included in #131. Publish each dated package when due. Leave the aggregate future tree in local validation.

### Delivered locally and superseded

- Expedited UI — one Search finder at the far right, theme toggle immediately to its left, semantic icons in puzzle menus and actions, compact introductions, and reusable light/dark category accents. The original logo, green primary actions, serif heading treatment, URL architecture and reserved ad geometry remain in use. The earlier generic header, menu, dark-mode and first-screen proposals in the historical queue are superseded where this candidate already covers their scope.
- Production-only AdSense — the Netlify build must match the production project, context, primary branch and site address. The browser must also be on the exact approved HTTPS origin before loading the provider or creating a requestable slot. IDs, placements, placeholder geometry, fill handling and the Google consent path are preserved. See [AdSense production isolation](ADSENSE-PRODUCTION-ONLY.md). P-1 and P-2 remain deferred.
- December 18 — two permanent redirect repairs and 64 static curated PDF files retained. Search and theme controls, menu and card styling, compact spacing, current copy and isolation are carried forward.
- January 8 — kept the bounded 12 pt title fitting and its validation record. January 15 — kept the static PDF handoff, collection-specific facts and compact finder with 44 px controls. Sitewide spacing, shared navigation and theme changes from the old branch are superseded by the expedited candidate. January 22 — kept 49 optional direction offers into the existing noindex play utility without changing the reviewed grids.

### Validation on the reconciled artifacts

- Expedited UI — lint, typecheck, build and 758 tests passed. Browser smoke passed 53 routes at nine viewports. The visual matrix measured 32 representative routes across desktop, tablet and mobile, light and dark, and simulated filled and unfilled ads. Across baseline and candidate it recorded 768 renders. At 390, 768 and 1440 px the first Print control on the sampled puzzle moved from 997 to 479 px, 757 to 415 px and 901 to 452 px respectively. At 900 px viewport height the grid entered view in all three, with 3, 302 and 262 px visible. The finder opened without shifting content. Chromium, Firefox, WebKit, enlarged-text reflow, accessibility and print checks passed.
- AdSense isolation — lint, typecheck and 759 tests passed. The default local export, approved-context export, explicit-on preview export and local development were replayed under loopback, nonproduction and approved origins. The real network was intercepted before navigation. Only the approved context and origin reached the inert provider fixture, which exercised consent allow/deny, fill and idle placeholders. Direct load versus client navigation passed on 16 representative routes. No live checks were consumed.
- Weekly candidates — all four passed build, static export and route audit, with 218 crawlable sitemap URLs, 37 redirects and 64 PDF files in each artifact. #131 passed 763 tests and the full static PDF audit, including grid parity and page content. #127 passed seven title-fitting tests plus its published-PDF audit of 604 files with zero findings. #128 passed 10 focused finder tests. The first collection PDF moved from 1,574 to 1,173 px at 390 px with reserved ad space, and filtering/reset worked at 320, 390, 768 and 1440 px in both themes without horizontal overflow. #132 passed 775 tests, including directional eligibility and deterministic puzzle constraints, plus share-route parity and 14 accessibility archetypes on mobile and desktop. Browser checks confirmed both restored redirects and a one-click PDF download with JavaScript disabled on all four candidates. On #132, the Dog Word Search offer opened the existing noindex play state.

### Outstanding work and owner decisions

- The separately validated leaf puzzle package remains unscheduled on `codex/recovery-leaf-prefetch` at `dc617c7e555a3daea0894795a7b29e4fa0aec48c`. It is based on the expedited UI review tip and has no weekly-package dependency. Its matched cold mobile test removed six initial requests and 39,791 encoded bytes. The historical +493 KB and +197 ms cannot be fully attributed from the archived tests. See `docs/recovery/leaf-puzzle-prefetch-2026-12-13.md` on that branch.
- [The monitoring baseline](../recovery/08-monitoring-and-rollback.md#expedited-ui-baseline--december-13-2026) uses first-party Search Console and AdSense archive data, with the hard collection tracked as its own cohort. Post-release values depend on the actual deploy timestamp and settled data. Collection-level monetization remains unavailable without a page-level report. Assess search updates, seasonality and device/query mix alongside the release.
- Release publication and remote branch updates are owner-controlled. After deployment, review approved-host serving and regional CMP behavior from passive provider data or the existing capped owner workflow. Inspect Google's stored verdicts on the two repaired redirect sources after December 18. The earlier optional indexing request and GitHub Support object purge remain owner-side items with no release slot.

---

## December 11 finalized schedule and historical records

The following material records the owner's original decisions, upstream PRs and validation before reconciliation. Use the December 13 candidate table above for current local SHAs, dependency order and validation.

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
