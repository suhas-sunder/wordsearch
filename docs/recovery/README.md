# Search-performance recovery investigation — December 10, 2026

Branch `release/2026-W50-recovery-reachability`, cut from production `7ba3688`, under
review as draft [PR #124](https://github.com/suhas-sunder/wordsearch/pull/124).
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
| [09-data-disclosure.md](09-data-disclosure.md) | Raw provider exports: what was exposed, what was done, what needs approval |
| [10-competitive-analysis.md](10-competitive-analysis.md) | Who ranks for the hard printable cluster, and where they serve the searcher better |
| [11-competitive-roadmap.md](11-competitive-roadmap.md) | Evidence-backed improvement roadmap, reconciled with the release schedule |
| [12-prototypes.md](12-prototypes.md) | What was prototyped, measured, and what it breaks |
| [data/](data/README.md) | The extracts every number here is taken from |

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
- The loss is diffuse across one intent: of 152 losing query rows, **112 carry a
  difficulty word** and account for **86%** of the query-attributed loss, while the
  worst single query is only **5.3%** of it and the top ten are **31%**.
- It is concentrated in the **USA (−65% impressions)** and on **desktop (−50%)**,
  while mobile fell only 16% and the Philippines, Malaysia, New Zealand and Ireland
  grew.

**The page that lost the traffic is materially unchanged.** Title, meta description,
canonical, robots, Open Graph title, H1, every H2, all structured-data types, and all
four ad slots and their DOM positions are identical between the peak build and
production today. This is recorded as a finding, not papered over with a restoration.

**No ranking recovery is claimed by anything on this branch.**

## The competitive picture

A separate investigation covers who currently ranks for this cluster and where they serve
the searcher better — [10-competitive-analysis.md](10-competitive-analysis.md). All
measured on 2026-12-11:

- Our page appeared in **none** of six searches on the cluster's phrasings.
- **Nine of the nineteen other domains in the result set are younger than ours**, one of
  them four months old, so domain age cannot be the differentiator.
- Our first screen on mobile is **34% site navigation** and carries an advertising label
  before the H1. No competitor in the set does that.
- We expose **zero** direct PDF links; two competitors expose 26 and 30. Reaching a PDF
  here takes two interactions plus client-side generation.
- The answer key is **off by default** for us and bundled as page 2 by every competitor.
- Our production page scores **57** on mobile Lighthouse; blocking advertising and consent
  hosts alone, with no code change, takes it to **91**.
- Ruled out as discriminators by measurement: domain age, ad density, mobile performance,
  accessibility and page word count.

The roadmap that follows from it is [11-competitive-roadmap.md](11-competitive-roadmap.md),
and three of its items were built and measured — [12-prototypes.md](12-prototypes.md).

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

## Provider data is not in this repository

The row-level Search Console and Bing exports this investigation used are **not** in
this public repository. They live in
`~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/data/`. The aggregate
tables the conclusions rest on are retained inline in
[02-search-console-analysis.md](02-search-console-analysis.md).

An earlier version of this branch did commit them, and that was pushed.
[09-data-disclosure.md](09-data-disclosure.md) records exactly what was exposed, for
how long, what has already been done, and the remediation options that need an owner
decision. No history has been rewritten.

## Honest limits

- Netlify's deploy API retains only 35 deploys, reaching back to 2026-11-06.
  Deploy times before that are git committer timestamps on `main`, which auto-deploys
  on push — close, but not provider-confirmed.
- Search Console detail omits anonymized queries, so query tables never sum to the
  site total. The archive also has a collection gap from 2026-05-12 to 2026-06-28.
- Cloudflare's edge injects a hidden `rel="nofollow noopener"` link to a 404
  `/cdn-cgi/content?id=…` URL for clients it classifies as unverified bots.
  **This is now excluded as a cause**: the owner verified on 2026-12-11 that Bot
  Management was last changed 2026-07-18, with no changes between 2026-10-01 and
  2026-12-09, and that the injection is AI Labyrinth behaviour. The earlier claim that
  the link is "served to Googlebot" also overstated the evidence — the test spoofed a
  user agent from an ordinary IP, which Cloudflare correctly treats as an impostor. See
  [04-restoration-matrix.md](04-restoration-matrix.md#i-2--cloudflare-edge-injection--closed-as-a-cause-2026-12-11).
- Competitor movement and SERP-layout changes in the US desktop results cannot be
  observed from the available data at all.
