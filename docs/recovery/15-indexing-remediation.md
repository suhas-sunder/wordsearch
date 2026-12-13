# 15 — Search Console indexing investigation and remediation

Scope: the indexing items the owner raised on 2026-12-10, plus a full audit of the
submitted sitemap using the URL Inspection records held in the private analytics archive.

Measured on current `main` (`160bb44`) built locally, against production responses on
2026-12-10 and 2026-12-11, and against URL Inspection observations collected 2026-12-09
to 2026-12-11.

**No ranking claim is made anywhere in this document.** Two genuine defects were found and
fixed. Everything else the owner raised is either already resolved or is Google declining
to index a technically sound page, which is not a defect we can repair in code.

---

## 1. What the inspection archive actually says

258 of the 275 URLs in the site's own inventory have been inspected, with a median
observation age of 2 days. Buckets:

| Bucket | URLs |
| --- | --- |
| indexed | 199 |
| excluded — our own `noindex` (intentional) | 21 |
| excluded — crawled, currently not indexed | 18 |
| excluded — error | 9 |
| unknown / not yet inspected | 8 |
| excluded — discovered, currently not indexed | 3 |

Of the 218 currently-submitted URLs, **19** are not indexed and are not excluded by our own
`noindex` or canonical choice. Those 19 are the entire actionable surface, and they break
down as follows.

### 1a. Crawled, currently not indexed — 13 URLs

All 13 return `SUCCESSFUL` page fetch, `ALLOWED` robots state, and a canonical that matches
what we declare. Every one is in the sitemap at crawl depth 2 with 4–89 inbound internal
links and 291–403 words of unique body copy.

The owner named 11. The archive shows **two more** that were not on that list:

- `/guides/homeschool-word-search-ideas` — last crawled 2026-07-31.
- `/word-searches/history/ancient-greece-word-search` — **a new regression**: it moved from
  `indexed` to `excluded-crawled` on **2026-12-10**, the only index-state transition
  recorded in the 2026-11-14 → 2026-12-12 window.

There is no technical defect on any of the 13.

### 1b. Discovered, currently not indexed — 3 URLs

Never crawled at all (`PAGE_FETCH_STATE_UNSPECIFIED`): `/word-search-worksheets`,
`/word-searches/classroom-values/kindness-word-search`,
`/word-searches/math/geometry-word-search`.

### 1c. Unknown to Google — 2 URLs

`/esl-word-searches` and `/word-searches/holidays/easy-christmas-word-search`.

### 1d. Not found (404) — 1 URL

`/word-searches/animals/baby-animals-word-search`. See §3.

---

## 2. Two hypotheses tested and rejected

Both were plausible, both were measured, and neither survived. They are recorded here so
they are not proposed again.

### Rejected: template similarity

The nine unindexed leaf puzzle pages sit at 0.561–0.701 maximum 4-gram Jaccard similarity
against a sibling puzzle page, which looked like a near-duplicate signal. Measured against
**all 151** indexable leaf puzzle pages, it is not:

| Set | n | min | p25 | median | p75 | max |
| --- | --- | --- | --- | --- | --- | --- |
| all indexable leaf puzzle pages | 151 | 0.391 | 0.598 | 0.642 | 0.670 | 0.701 |
| the 9 reported as unindexed | 9 | 0.561 | 0.598 | **0.617** | 0.663 | 0.701 |
| the other 142 | 142 | 0.391 | 0.598 | **0.644** | 0.670 | 0.701 |

The unindexed pages are marginally **less** similar to their siblings than the indexed ones.
Their individual ranks spread from #1 to #142 of 151. Similarity does not separate the two
groups, so reducing template overlap is not supported as a remediation by this evidence.

### Rejected: thin internal linking

| inbound internal links | indexed |
| --- | --- |
| 1–3 | 15/17 (88%) |
| 4–6 | 6/9 (67%) |
| 7–10 | 74/75 (99%) |
| 11 | 40/50 (80%) |
| 12+ | 63/66 (95%) |

No monotonic relationship. Decisively, `/word-search-worksheets` carries **218** inbound
internal links — it is in the site-wide navigation — and Google has still never crawled it.
Adding internal links is therefore not a supported fix, and none is proposed.

What remains is that Google has crawled these pages, found them technically sound, and
chosen not to index them. Per the owner's instruction, that choice is not treated as
establishing a technical defect.

---

## 3. The four items the owner asked us to inspect

### `/opengraph-image` — already resolved, no change needed

29 historical 5xx responses were recorded. Verified in production 2026-12-10:

| URL | status | content-type | bytes | cache-control |
| --- | --- | --- | --- | --- |
| `/opengraph-image` | 200 | `image/png` | 60,275 | `public, max-age=31536000, immutable` |
| `/opengraph-image?abc=1` | 200 | `image/png` | 60,275 | identical |
| `/opengraph-image?v=2` | 200 | `image/png` | 60,275 | identical |
| `/opengraph-image/` | 200 | `image/png` | 60,275 | identical |

Query-string variants do not diverge. The failures are historical and are fixed.

### Baby Animals 404 — already resolved; Google's record is stale

Production returns **200** today. Google's last crawl was **2026-06-18**, and the puzzle only
entered `content/` on **2026-07-21** (commit `ee0b07a`). Google crawled a URL that did not
yet exist, correctly recorded a 404, and has not revisited in nearly six months.

No code defect. This is the one URL where a single targeted URL Inspection re-submission is
justified by objective evidence — the recorded 404 predates publication — rather than by a
wish for it to rank. See §6.

### Faith category — already resolved

`/categories/faith-word-searches` returns **200**. No defect.

### Encoded play utility URL — working as designed

`/play/*` rewrites to `/play.html` with status 200 and `<meta name="robots" content="noindex, follow">`.
Verified in production for a valid encoded state, an invalid encoded state, and the bare route:
all three return 200 with the noindex shell, so an old or corrupt share link never 404s.

**No `/play` URL appears anywhere in the inspection archive.** There is no encoded-play-URL
indexing problem. The route is an intentional exclusion and is left exactly as it is.

---

## 4. The two genuine defects found and fixed

A URL is lost when a topic slug is curated under a different category segment: the seeded
draft route silently disappears from `topics` and nothing replaces it. The repository has
handled this sixteen times already — `/word-searches/wellness/kindness-word-search` →
`/word-searches/classroom-values/kindness-word-search` is the exact precedent.

Auditing every seeded category/slug pair against the published records and against
`public/_redirects` found **two** such paths with no redirect:

| URL (was 404) | redirects to (was and is 200) |
| --- | --- |
| `/word-searches/holidays/back-to-school-word-search` | `/word-searches/classroom-values/back-to-school-word-search` |
| `/word-searches/wellness/gratitude-word-search` | `/word-searches/classroom-values/gratitude-word-search` |

Both verified as live 404s in production on 2026-12-11, with both canonical targets at 200.
`gratitude` was not on the owner's list; it is the same defect as `back-to-school` and is
fixed in the same commit because leaving a known broken URL in place to match a ticket
boundary would be the wrong call.

Note on evidence: the archive holds **no** inspection record for the `holidays` path, because
it is not in the sitemap and so is not in our inventory. The owner reported it from Search
Console directly. The justification for the fix does not rest on that record — it rests on
the path being a live 404 that the site's own seed map generates, with an established
redirect pattern for exactly this case.

### What was changed

- `content/topics.ts` — two entries added to `topicRedirects`, the source of truth consumed
  by `content/registry.ts` to build redirect records.
- `public/_redirects` — two `301!` lines, each placed beside its established sibling.
- `tests/e2e/route-audit-manifest.json` — two fixture entries, keeping the manifest in step
  with the registry.
- `tests/unit/launch-readiness.test.ts` — the registry redirect count assertion moved from
  22 to 24. The structural equality check between manifest and registry in the same test
  was already passing and is untouched.
- `tests/unit/redirect-coverage.test.ts` — **new**, four assertions (§5).

Not changed: no page content, no canonical, no title, no H1, no sitemap membership. The
sitemap is still 218 URLs.

---

## 5. The regression guard

Nothing previously asserted that `public/_redirects` mirrors the registry, which is how both
paths drifted. `tests/unit/redirect-coverage.test.ts` now asserts:

1. The seed map parsed (so assertion 4 cannot silently pass on an empty set).
2. Every registry redirect record is served as a permanent redirect.
3. Every declared topic redirect matches its served target exactly.
4. No seeded alias dropped by curation is left without a redirect, when that slug is
   published under another segment.

Verified non-vacuous: with the fix reverted, assertion 4 fails and names exactly the two
URLs. With the fix applied, all four pass.

---

## 6. Owner-side actions with no code component

These need the Search Console UI. They are recommendations, not changes made here.

1. **One** URL Inspection → Request Indexing on
   `/word-searches/animals/baby-animals-word-search`. Justification is objective: Google's
   stored verdict is a 404 from a crawl that predates the page's publication by five weeks.
2. After this package is deployed, inspect the two fixed URLs once to confirm Google sees
   `301` rather than `404`. No request-indexing needed — a redirect source should not be
   indexed.
3. **No** indexing requests for the 13 crawled-not-indexed pages, the 3 discovered pages or
   the 2 unknown pages. Nothing is wrong with them, and submitting them indiscriminately is
   explicitly out of scope.
4. `/word-searches/history/ancient-greece-word-search` left the index on 2026-12-10. Worth
   watching in the next few sweeps; there is nothing to fix in code today.

---

## 7. Deliberately not done

- No internal-link additions (§2 shows no supporting evidence).
- No template rewrites to reduce similarity (§2 shows no supporting evidence).
- No removal of any intentional `noindex`, including the 21 retired URLs and the 16 utility
  routes.
- No new pages, no content expansion, no redesign to trigger recrawling.
- No bulk indexing requests.

---

## 8. Data disclosure for this investigation

The per-URL Search Console URL Inspection records behind §1 are machine-readable provider
data, so under the policy in [`09-data-disclosure.md`](09-data-disclosure.md) they are **not**
committed to this public repository, even though they carry no search queries and no click
or impression figures.

- Preserved privately at `~/.config/pwa-private/reports/wordsearch-indexing-2026-W51/`
  (0700 directory, 0600 files), SHA-256 verified against the generated files:
  `indexing-url-inspection.csv` (258 URLs) and `indexing-page-signals.csv` (the joined
  table).
- Published here: the aggregate bucket counts in §1, the distribution tables in §2, the
  specific URLs named in prose, and
  [`data/page-link-and-similarity.csv`](data/page-link-and-similarity.csv) — inbound links
  and text similarity for all 218 routes, which are entirely our own measurements of our
  own build.

Every figure cited in this document is reproducible from the published aggregate tables.
