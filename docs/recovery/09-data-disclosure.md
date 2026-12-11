# Raw provider data: exposure and remediation

Status: **exposed in branch history, removed from the branch tip, awaiting an owner
decision on whether to rewrite the branch.**

## What happened

The first version of this evidence pack committed nine row-level Google Search Console
and Bing Webmaster exports into `docs/recovery/data/` on a **public** repository, and
that branch was pushed and opened as draft PR #122.

The commit message and `data/README.md` both flagged the public-repo exposure and
asked for a keep/trim decision before merge. That was the wrong order: on a public
repository, pushing *is* publication. The flag should have come before the push, or
the files should have gone to private storage from the start.

## Exactly what was exposed

| File | Content |
| --- | --- |
| `gsc-query-change-prepost.csv` | 210 rows of individual search queries with before/after clicks and impressions — the most sensitive item, effectively a keyword map of the site's commercial intent |
| `gsc-page-change-prepost.csv` | 176 rows of per-page click and impression change |
| `gsc-page-weekly-matrix.csv` | Weekly clicks for the top 22 pages |
| `gsc-page-peak-by-version.csv` | Per-page peak weeks |
| `gsc-hard-printable-daily.csv` | 118 days of clicks, impressions and position for the top collection page |
| `gsc-web-daily-oct13-dec06.csv` | 55 days of site totals |
| `gsc-web-weekly-total.csv` | 57 weeks of site totals |
| `gsc-device-country-change.csv` | Device and country splits |
| `bing-weekly-total.csv` | 59 weeks of Bing clicks and impressions |

**Severity: competitive, not security.** This is the owner's own first-party
performance data. No credentials, tokens, third-party personal data or user data were
involved. Nothing can or needs to be rotated. The practical risk is that a competitor
could read the site's query map and traffic scale.

## Exposure window and reach

| Fact | Value |
| --- | --- |
| Pushed | 2026-12-10 15:57 UTC (commit `eaafdcd`) |
| Removed from branch tip | 2026-12-11 (the commit containing this note) |
| Branches ever containing the blobs | `recovery/2026-W50-search-performance` only, locally and on `origin` |
| Ever on `main` | **No.** `git log origin/main -- docs/recovery/` is empty |
| Ever released to production | **No.** Only `main` deploys; this branch has never been merged or deployed |
| Repository forks | **0** |
| Stars / watchers | 0 / 0 |
| Visibility during the window | Public |

The blobs remain reachable by SHA in commits `eaafdcd` and `044562f`, and PR #122's
"Files changed" view still renders them for those commits.

```
b96d3e7  docs/recovery/data/bing-weekly-total.csv
101c03f  docs/recovery/data/gsc-device-country-change.csv
89f7c9e  docs/recovery/data/gsc-hard-printable-daily.csv
64fce12  docs/recovery/data/gsc-page-change-prepost.csv
bf632b2  docs/recovery/data/gsc-page-peak-by-version.csv
ce0d670  docs/recovery/data/gsc-page-weekly-matrix.csv
390ee0e  docs/recovery/data/gsc-query-change-prepost.csv
75b6572  docs/recovery/data/gsc-web-daily-oct13-dec06.csv
6f6f643  docs/recovery/data/gsc-web-weekly-total.csv
```

Whether anyone fetched them during the window cannot be determined — GitHub exposes
clone counts only for the last 14 days and only in aggregate, and a public repository
can be read without any signal to the owner.

## Done without approval

1. The nine files are copied to
   `~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/data/` (0700 directory,
   0600 files), byte-for-byte verified.
2. They are removed from the branch tip with `git rm`.
3. `docs/recovery/data/README.md` now records where they live and that provider data
   does not belong in this repository.
4. `02-search-console-analysis.md` no longer quotes individual queries. Its
   query-cluster section was replaced with distribution statistics — 152 losing rows,
   largest 5.3% of the loss, top ten 31%, 112 of 152 on difficulty intent accounting
   for 86% — which support the conclusion more strongly than the old row table and
   disclose no keyword map.
5. Every remaining file in `data/` is our own measurement of our own builds, or public
   information from Google's status dashboard.

**No history was rewritten.**

## Needs owner approval

Options, cheapest first. Option A is already in effect.

### A. Accept the residual exposure (no further action)

The files are gone from the tip; the blobs stay in the branch's history and in the PR
diff. Defensible given 0 forks, 0 watchers, a ~13-hour window, and data that is
competitive rather than confidential. Costs nothing, breaks nothing.

### B. Rewrite this branch, keep the PR

Rebuild the branch so no reachable tree contains the blobs:

```
git rebase -i 09d0ee8     # drop/squash eaafdcd and 044562f, re-commit the cleaned docs
git push --force-with-lease origin recovery/2026-W50-search-performance
```

The branch is unmerged and shared only through a draft PR, so the blast radius is one
branch. Residual: GitHub keeps unreachable objects retrievable by SHA until garbage
collection, which is not on a published schedule, and PR #122 keeps its commit
timeline. **This is a shared-history rewrite and is not being done without approval.**

### C. Replace the branch and the PR

Close PR #122, delete the remote branch, push a cleaned branch under a new name, open
a fresh draft PR. Removes the PR diff view as well as the branch ref. Costs the PR
number and its review history, which is currently empty.

### D. Ask GitHub Support to purge

After B or C, GitHub Support can expire unreachable objects and cached views on
request. This is the only step that removes SHA-addressable access. Worth doing only
if the owner judges the query map genuinely sensitive.

**Recommendation: B then D**, if the query map matters; **A** if it does not. B is
cheap, and the only thing it costs is a force-push on an unmerged draft branch. The
reason not to default to C is that it discards the PR for no additional benefit beyond
hiding one diff view that B leaves behind anyway.

## Preventing a repeat

`docs/recovery/data/README.md` states the rule: provider performance data goes to
`~/.config/pwa-private/`, never into this repository. Aggregate figures quoted inline
in prose are fine — `docs/releases/WS-W50-02.md` on `main` already publishes exact
click and impression counts for one page, with the owner's knowledge.

A mechanical guard is possible — a test that fails when a file under `docs/` matches a
provider-export shape, or a pre-commit hook — but it would be a new gate on a release
branch and is not in WS-R01's scope. Recorded as a roadmap candidate in
[07-release-roadmap.md](07-release-roadmap.md).
