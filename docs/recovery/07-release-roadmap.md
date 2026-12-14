# Revised release roadmap

Reassessment of every scheduled package in `docs/releases/README.md` against the
recovery findings. The findings do not invalidate the roadmap — the decline is not
attributable to anything in this repository — so most packages are unaffected.

Two instructions from the brief bind this section: **do not discard completed work
unnecessarily**, and **do not publish content solely to maintain a weekly cadence**.
The second is now more important than it was: the site is mid-core-update with
rankings still moving, and shipping content for cadence rather than need adds noise to
the measurement baseline.

## Scheduled Track B packages

| Slot | Package | Current status | Recovery assessment | Action |
| --- | --- | --- | --- | --- |
| Nov 12 / Nov 13 | **WS-W46-01** — release setup + WS-A01 direction validation | Implemented/tested; independent review and baseline release findings pending | Unaffected. Puzzle-direction correctness is orthogonal to the decline. Note for the record: the originally scheduled release date was 2026-11-13, the day the decline began, and it did **not** ship — a useful coincidence to have written down, because it means the break cannot be attributed to it. | **Proceed unchanged** |
| Nov 19 / Nov 20 | **WS-W47-01** — WS-A03 external-input bounds | Implemented/tested; draft review pending | Unaffected. Input bounds touch the builder, which is noindex. Security-adjacent, so it should not be deferred. | **Proceed unchanged** |
| Nov 26 / Nov 27 | **WS-W48-01** — WS-A02 difficulty semantics diagnosis | Inventory and safe control fix implemented; semantic decision open | **Needs revision.** The open half of this package would change what the Hard preset means, which changes the grids on the 16 puzzles inside `/collections/hard-printable-word-searches` — 82% of lifetime organic clicks, mid-core-update. The implemented control fix (reselecting the active difficulty is a no-op) is safe and separable. | **Resolved 2026-12-11.** Control fix delivered; semantic redesign deferred with no scheduled date. The Hard preset keeps its meaning and all 16 reviewed puzzles are preserved exactly |
| Dec 3 / Dec 4 | **WS-W49-01** — WS-A04 incomplete worksheet integrity | Proposed, not created | Unaffected, and a correctness defect (silently missing answers) worth more than any recovery hypothesis on this list. | **Proceed unchanged**, raise priority |
| Dec 10 / Dec 11 | **WS-W50-01** — WS-A06 direction instruction correctness | Output-only correction implemented/tested; draft review pending ([PR #5](https://github.com/suhas-sunder/wordsearch/pull/5)) | Unaffected. Output-only, no indexable surface. Slot not consumed by WS-W50-02. | **Proceed unchanged** |
| Dec 17 / Dec 18 | **WS-W51-01** — Owner 1 consistent logo | Already released 2026-11-06 via Track A (`471a118`) | **Superseded.** Still sitting in the schedule as a future slot. It is also, incidentally, the one deploy inside a plausible recrawl lag of the break — and the comparison found it changed no title, metadata, canonical, robots, content, link or ad unit on any page. No reason to revisit it; every reason to free the slot. | **Mark superseded and release the slot** |
| Dec 10 (out of band) | **WS-W50-02** — hard printable discovery link and collection output copy | Released, production `7ba3688` | Consistent with the findings; its own record already states that the decline predates the November 18 merge and that no cause was established. One correction is now available: the decline predates **November 18** *and* **November 6** — it starts 2026-11-13, with no deploy in the bracketing twelve days. | **Proceed; append the sharper date finding to its record** |

## This branch's own slot

**Superseded by the published outcome.** WS-R01 took the **December 11 slot** as the
replacement for the missed WS-W50-01 release, on `release/2026-W50-recovery-reachability`.
It consumed no future slot. WS-W50-01's own WS-A06 work was already on `main`; its
completion is folded into this package, and the obsolete stacked PR #5 is superseded.
The reconciled schedule and package ledger live in
[../releases/README.md](../releases/README.md).

## Subsequent owner queue

| Slot | Package | Recovery assessment | Action |
| --- | --- | --- | --- |
| Jan 7 / Jan 8 | WS-O02 icon consistency on one surface | Unaffected (Track A visual). Worth noting that the top page's HTML grew 51 KB → 74 KB across `471a118` and `39cfb5e`, with inline `<svg>` elements going 3 → 15; icon work is part of the leaf-page weight regression in INVESTIGATE-4. | **Proceed**, with a payload budget |
| Jan 14 / Jan 15 | WS-O05 header alignment / More menu | **Needs revision.** The global header is the one surface that could put `/easy-word-searches` and `/hard-word-searches` into primary navigation, which is the durable version of what this branch fixes with two guide links. Scope should now include them. | **Revise scope to include the two difficulty hubs** |
| Jan 21 / Jan 22 | WS-O08 footer legal row | Released 2026-11-06 via Track A | **Superseded.** Same release as WS-W51-01 |
| Jan 28 / Jan 29 | WS-O09 verified author attribution | Unaffected. Author identity already appears in `ProfilePage` JSON-LD and guide attribution | **Proceed unchanged** |
| Feb 4 / Feb 5 | WS-O11 one section's visual hierarchy | **Candidate home for INVESTIGATE-1.** The finder push-down on the top page (first card 1,046 → 1,529 px at 390 px) is exactly "one existing section's hierarchy", and the row already requires screenshot acceptance and says "retain successful content" | **Revise scope: target the collection finder section, with the measurements from this pack** |
| Feb 11 / Feb 12 | WS-O13 one reproduced builder defect | Unaffected | **Proceed unchanged** |
| Feb 18 / Feb 19 | WS-O03 one identified UI/copy correction | **Candidate home for INVESTIGATE-5.** Thirty occurrences of "must not"-style phrasing remain on 19 indexable pages after PR #118 removed 127. The row already requires a human to identify the exact text | **Revise scope: point it at the residual 19 pages** |
| Feb 25 / Feb 26 | WS-O06 shared tools / page FAQ design | **Could undermine restored performance.** The row contemplates removing the search route, which "needs explicit redirect/indexability review". Any URL removal or redirect on an indexable route while rankings are still moving is the wrong order of operations | **Defer** until the ranking baseline is stable |
| Mar 4 / Mar 5 | WS-O07 relevant external owner-property links | Unaffected. `content/activity-tools.ts` already carries three verified outbound links on classroom and paper-activity paths | **Proceed unchanged** |
| Mar 11 / Mar 12 | WS-O12 contextual internal links on one page | **Partly superseded.** WS-W50-02 already consumed one WS-O12 instance, and this branch consumes another. The family is not exhausted — the roadmap should name which page is next rather than leaving it generic | **Revise: name the next target page** |
| Mar 18 / Mar 19 | WS-O17 verified social section | Unaffected | **Proceed unchanged** |
| Mar 25 / Mar 26 | WS-O10 representative dark-mode checkpoint | Unaffected. Theme toggle already shipped in PR #118 and the inline theme script is in every page's `<head>` | **Proceed unchanged** |
| Apr 1 / Apr 2 | WS-O15 native share/copy fallback | Unaffected | **Proceed unchanged** |
| Apr 8 / Apr 9 | WS-O18 one supported output format | **Could undermine restored performance** if it creates new indexable routes on the winning intent. Scope it to the existing generator and existing URLs | **Proceed with an explicit no-new-indexable-routes constraint** |
| Apr 15 / Apr 16 | WS-O14 waitlist requirements/design | Unaffected (design only) | **Proceed unchanged** |

## Content and editorial publication

The X02 easy-christmas route (`32e06b2`) was the last content publication, live
2026-12-05. `lib/content/editorial-calendar.ts` holds 60 staged candidates and
WS-W50-02 added an audit that fails when review state and published state disagree.

Recommendation: **publish no further indexable content until the ranking baseline is
stable.** Reasons, in order of strength:

1. Two core updates overlap the measurement window (Nov 10 – Nov 24, and Nov 24
   onward) plus a spam update on Dec 8. Adding routes now makes it impossible to
   separate algorithmic movement from content effects.
2. The brief forbids publishing to maintain cadence, and the release README already
   says dates are "targets, never reasons to skip validation".
3. The site's organic performance is concentrated in one collection page. Candidate
   content that overlaps the "hard printable" intent would compete with the one URL
   still holding rankings.

Seasonal candidates are the exception worth arguing about: a Christmas puzzle has no
value published in January. That is an owner trade-off, not a technical one. If a
seasonal route ships, record its exact deployment date so the monitoring windows in
[08-monitoring-and-rollback.md](08-monitoring-and-rollback.md) can exclude it.

## Items to add to the roadmap

| New item | Rationale | Owner |
| --- | --- | --- |
| **Confirm what Googlebot fetches** | Closed as a cause: the owner verified on 2026-12-11 that Bot Management was last changed 2026-07-18 with no changes 2026-10-01 to 2026-12-09, and that the hidden-link injection is AI Labyrinth. The residual question is whether verified Googlebot receives the hidden `/cdn-cgi/content` link at all — a spoofed user agent cannot answer it | **Owner — Search Console → URL Inspection → View crawled page.** No release slot |
| **Search Console manual actions** | Not exposed by the available API scope, and now the strongest unchecked possibility | **Owner — Search Console.** No release slot |
| **Provider-data guard** | A test or hook that fails when a provider-export-shaped file is added under `docs/`, so the disclosure in [09-data-disclosure.md](09-data-disclosure.md) cannot recur | A small future package; out of WS-R01 scope |
| **Leaf-page payload budget** | `/word-searches/*` gained 493 KB and 197 ms mobile TBT between peak and current | A future performance package, on its own merits |
| **Reachability gate** | Shipped on this branch as part of `audit:static-host`; no separate slot needed | — |

## Packages that should proceed unchanged

WS-W46-01, WS-W47-01, WS-W49-01, WS-W50-01, WS-O02, WS-O09, WS-O13, WS-O07, WS-O17,
WS-O10, WS-O15, WS-O14.

## Packages needing revision

WS-W48-01 (split), WS-O05 (add the difficulty hubs), WS-O11 (target the finder
section), WS-O03 (target the residual 19 pages), WS-O12 (name the next page),
WS-O18 (no new indexable routes).

## Packages already superseded

WS-W51-01 and WS-O08 — both released 2026-11-06 through Track A as `471a118`.

## Packages that should be deferred

WS-O06, for the URL-removal and indexability exposure, and all non-seasonal content
publication, until the ranking baseline is stable.
