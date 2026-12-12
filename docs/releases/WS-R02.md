# WS-R02 — indexing remediation: two lost puzzle URLs and a redirect-coverage guard

- **Issue IDs:** WS-O13 (lost canonical consolidation redirects), plus the indexing
  investigation recorded in [`docs/recovery/15-indexing-remediation.md`](../recovery/15-indexing-remediation.md)
- **Status:** implemented → validated → **awaiting owner scheduling decision** (see below)
- **Intended release:** Track B. **Not yet scheduled** — the owner has an open choice
  between folding this into the approved December 18 publication or giving it the
  December 25 hold slot. See "Scheduling" below. **Not to be published early.**
- **Dependency:** none. Branches from `main` directly and touches no file that
  WS-W51-01, WS-W52-01 or WS-W02-01 touch, so it integrates with any of them in any order
- **Starting SHA:** `160bb44` (current `main`)
- **Candidate SHA:** `92ee4001e3ec58784c51d8581c6faa66321fb08a` (three commits: `82c87c6` fix, `d7bbd68` guard, `92ee400` records)
- **Branch / PR:** `release/2026-W51-indexing-remediation`, [PR #131](https://github.com/suhas-sunder/wordsearch/pull/131) — **draft**, reported MERGEABLE against current `main`
- **Rollback target:** `160bb44`

## What this fixes

Two production URLs returned **404** while their canonical equivalents returned **200**:

| URL (404) | now 301 → (200) |
| --- | --- |
| `/word-searches/holidays/back-to-school-word-search` | `/word-searches/classroom-values/back-to-school-word-search` |
| `/word-searches/wellness/gratitude-word-search` | `/word-searches/classroom-values/gratitude-word-search` |

Both arise from the same mechanism: when a topic slug is curated under a new category
segment, the seeded draft route is dropped from `topics` and nothing replaces it. The
repository already carries sixteen redirects of exactly this shape —
`/word-searches/wellness/kindness-word-search` is the direct precedent. These two were
simply missed.

The owner reported `back-to-school`. `gratitude` was found by auditing every seeded
category/slug pair against the published records; it is the identical defect and is fixed
in the same commit.

## Scope

Four files, 7 added lines of source plus one new test file.

| File | Change |
| --- | --- |
| `content/topics.ts` | 2 entries in `topicRedirects` — the source of truth the registry reads |
| `public/_redirects` | 2 `301!` lines, each beside its established sibling |
| `tests/e2e/route-audit-manifest.json` | 2 fixture entries, keeping the manifest in step with the registry |
| `tests/unit/launch-readiness.test.ts` | registry redirect count 22 → 24; the structural manifest/registry equality check in the same test is untouched and was already passing |
| `tests/unit/redirect-coverage.test.ts` | **new** — 4 assertions closing the drift that caused this |

**Not changed:** no page content, no canonical, no title, no H1, no sitemap membership, no
`noindex` state, no advertising, no PDF behaviour. The sitemap is still 218 URLs.

## The guard

Nothing previously asserted that `public/_redirects` mirrors the registry — that is how
both URLs were lost. The new test asserts the seed map parsed, that every registry
redirect record is served as a permanent redirect, that declared topic redirects match
served targets exactly, and that no seeded alias dropped by curation is left without a
redirect when its slug is published elsewhere.

Verified non-vacuous: with the fix reverted the fourth assertion fails and names exactly
the two URLs; with the fix applied all four pass.

## Validation

Run against this branch built locally and served from the static export.

| Gate | Result |
| --- | --- |
| `npm ci` | clean |
| `audit:content` | pass |
| `lint` | pass |
| `typecheck` | pass |
| `test` | **762 passed / 762**, 95 files |
| `build` | pass |
| `audit:static-host` | pass — 218 sitemap pages, **37** permanent redirects (was 35), 6 utility shells, all 218 routes reachable from `/` |
| `git diff --check` | clean |
| `audit:routes` | pass — 218 canonical URLs, **24** consolidation redirects + 13 legacy aliases validated as single-hop permanent, 234 internal link targets |
| `test:route-ad-contract` | pass (9) |
| `test:directions` | pass |
| `test:instructions` | pass |
| `test:ads` | pass — 9 eligible routes × 5 viewports, 14 ad-free routes |
| `test:navigation` | pass |
| `test:preview` | pass |
| `test:a11y` | pass — 14 archetypes, mobile + desktop, no serious/critical axe violations |
| `audit:pdf` | pass |
| `test:e2e` | pass |

Both fixed URLs verified on the served export as **single-hop 301** to the correct
canonical, and both canonicals verified **200** in production on 2026-12-11.

## Scheduling — open decision for the owner

This is a 7-line source change with no overlap against any scheduled package. Two options:

1. **Fold into the approved December 18 publication (WS-W51-01).** One deployment instead
   of two, and the broken URLs are fixed a week sooner. Costs a change to the content of
   an already-approved package.
2. **Take the December 25 hold slot.** Keeps package boundaries exactly as approved.
   Leaves two URLs returning 404 for an extra week.

Recommendation: **option 1.** The change cannot interact with the static-PDF package — it
touches no shared file — and a live 404 on an internally-generated URL is worth a week.
The decision is the owner's; nothing is published until it is made.

## Owner-side follow-up with no code component

1. After deployment, inspect the two fixed URLs once to confirm Google sees `301`.
2. **One** indexing request, for `/word-searches/animals/baby-animals-word-search`:
   Google's stored verdict is a 404 from a crawl on 2026-06-18, five weeks before the page
   was published. Objectively stale, not a ranking wish.
3. No indexing requests for the 13 crawled-not-indexed, 3 discovered or 2 unknown URLs.

Full reasoning, including two hypotheses measured and rejected:
[`docs/recovery/15-indexing-remediation.md`](../recovery/15-indexing-remediation.md).

## Integration

Verified against current `main` (`160bb44`), not the earlier `fa7853c` baseline.

| Target | Result |
| --- | --- |
| `main` (`160bb44`) | branches directly from it; GitHub reports PR #131 **MERGEABLE** |
| `release/2026-W51-static-printables` (Dec 18) | merges clean; full unit suite **762/762** on the integrated tree |
| `release/2026-W52-pdf-title-fit` (Jan 8) | merges clean |
| `release/2027-W02-first-screen` (Jan 15) | merges clean |

No shared file with any of the three, so integration order does not matter.
