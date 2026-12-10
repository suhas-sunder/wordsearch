# Search-performance recovery investigation — December 10, 2026

Branch `recovery/2026-W50-search-performance`, cut from production `7ba3688`, under
review as draft [PR #122](https://github.com/suhas-sunder/wordsearch/pull/122).
**Not approved for production.** Owner review required before any merge.

## What this directory is

An evidence pack for the November 2026 organic-search decline on
www.ilovewordsearch.com, plus the small set of code changes the evidence actually
supports. It was produced by rebuilding four historical production versions in
isolated worktrees, rendering all 331 exported routes in each, and comparing them
against 382 days of archived Search Console data.

| Document | Contents |
| --- | --- |
| [01-deployment-timeline.md](01-deployment-timeline.md) | Production deploy dates vs commit and merge dates |
| [02-search-console-analysis.md](02-search-console-analysis.md) | Site, page, query, device, country, Bing and image analysis |
| [03-rendered-comparison.md](03-rendered-comparison.md) | Historical vs current rendered pages across every requested dimension |
| [04-restoration-matrix.md](04-restoration-matrix.md) | RESTORE / RETAIN / HYBRID / INVESTIGATE per change |
| [05-implemented-changes.md](05-implemented-changes.md) | Evidence for each commit on this branch |
| [06-validation.md](06-validation.md) | Gate and browser results, including what failed and why |
| [07-release-roadmap.md](07-release-roadmap.md) | Reassessment of every scheduled package |
| [08-monitoring-and-rollback.md](08-monitoring-and-rollback.md) | Post-deployment monitoring and rollback plan |
| [data/](data/README.md) | The raw extracts every number here is taken from |

## The short version

**The decline is not explained by anything in this repository.**

Daily Search Console data puts the break on **Friday 2026-11-13**. Site impressions
fall from 1,028–1,472/day to 366–656/day within 48 hours and stay there. The
previous production deploy was **2026-11-06 13:36 UTC** (`471a118`, a footer and
brand-mark change) and the next was **2026-11-18 05:33 UTC**. Nothing shipped on or
near November 13.

Google's own status dashboard records the **November 2026 core update** starting
**10 November 2026** and running **13 days 20 hours**, with the **December 2026 core
update** starting **24 November 2026**. The site's break sits inside the first
rollout, and performance has stayed flat through the second.

The loss profile matches a ranking change, not a defect:

- 77% of the lost clicks (438 of 566) come from one URL,
  `/collections/hard-printable-word-searches`.
- That page's impression-weighted position moved 5.8 → 9.0 while its CTR stayed at
  10–12%. Rankings moved; the snippet did not stop working.
- The loss is spread evenly across ~40 long-tail "hard word search printable"
  variants rather than concentrated on one query.
- It is concentrated in the **USA (−65% impressions)** and on **desktop (−50%)**,
  while mobile fell only 16% and the Philippines, Malaysia, New Zealand and Ireland
  grew.

**The page that lost the traffic is materially unchanged.** Title, meta description,
canonical, robots, Open Graph title, H1, every H2, all structured-data types, and all
four ad slots and their DOM positions are identical between the peak build and
production today. This is recorded as a finding, not papered over with a restoration.

**No ranking recovery is claimed by anything on this branch.**

## What this branch changes

One verified defect, fixed in two commits:

- Eight indexable sitemap routes had **no crawl path from the home page** — including
  `/hard-word-searches`, which has four lifetime impressions despite a commercial
  title. The same eight were orphaned on every build examined, back to
  `1337c56` (2026-10-14), so this is a standing defect rather than a regression.
  `fix(seo): restore crawl paths to eight orphaned indexable routes` closes it with
  eight link declarations — six of them reciprocal entries the destination already
  declared. `/collections/hard-printable-word-searches` is deliberately untouched.

Everything else the comparison surfaced is classified in
[04-restoration-matrix.md](04-restoration-matrix.md) with its evidence. The largest
single conclusion there is a **RETAIN**: PR #118 cut internal editorial directive
phrasing in public body copy from 157 occurrences on 46 indexable pages to 30 on 19.
Restoring the peak build would put sentences like "must not promise literacy or
academic improvement" back onto category pages.

## Before merging

**This repository is public.** `data/` contains the site's own Search Console figures,
including a per-query export in `gsc-query-change-prepost.csv`. Aggregate figures of
this kind are already in `main` (`docs/releases/WS-W50-02.md`), but the per-query
export is new in kind. The analysis documents quote the rows that matter, so trimming
or deleting the two full exports costs little. See [data/README.md](data/README.md).

## Honest limits

- Netlify's deploy API retains only 35 deploys, reaching back to 2026-11-06.
  Deploy times before that are git committer timestamps on `main`, which auto-deploys
  on push — close, but not provider-confirmed.
- Search Console detail omits anonymized queries, so query tables never sum to the
  site total. The archive also has a collection gap from 2026-05-12 to 2026-06-28.
- Cloudflare injects a hidden `rel="nofollow noopener"` link to a 404
  `/cdn-cgi/content?id=…` URL as the first `<body>` child of every page served to
  Googlebot. **When this was switched on cannot be established** with the available
  read-only API token; it is the one unexcluded site-side suspect. See
  [04-restoration-matrix.md](04-restoration-matrix.md#investigate).
- Competitor movement and SERP-layout changes in the US desktop results cannot be
  observed from the available data at all.
