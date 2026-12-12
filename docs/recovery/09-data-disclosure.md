# Raw provider data: exposure and remediation

Status: **remediated by replacement branch.** The published WS-R01 history contains no
raw provider data. The superseded branch's objects remain on GitHub and need Support to
purge — see "Residual exposure" below.

## What happened

The first version of this evidence pack committed nine row-level Google Search Console
and Bing Webmaster exports into `docs/recovery/data/` on a **public** repository, and
that branch was pushed and opened as draft PR #122.

The commit message and `data/README.md` both flagged the public-repo exposure and asked
for a keep/trim decision before merge. That was the wrong order: on a public repository,
pushing *is* publication. The flag should have come before the push, or the files should
have gone to private storage from the start.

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

**Severity: competitive, not security.** First-party performance data. No credentials,
tokens, third-party personal data or user data were involved. Nothing can or needs to be
rotated. The practical risk is a competitor reading the site's query map and traffic
scale.

## Exposure window and reach

| Fact | Value |
| --- | --- |
| Pushed | 2026-12-10 15:57 UTC, commit `eaafdcd` on `recovery/2026-W50-search-performance` |
| Removed from that branch's tip | 2026-12-11, commit `810da7d` |
| Replacement branch published | 2026-12-11, `release/2026-W50-recovery-reachability`, no raw data in any commit |
| Replacement merged and deployed | production `871ba58ac6077942a2c90270badbf1e436b45cae`, Netlify deploy `6b1c7244880abcea1b523303`, 2026-12-11T22:00:48.953Z |
| Superseded PR #122 | **closed without merging**, 2026-12-11 |
| Superseded remote branch | **deleted** 2026-12-11, reducing access from branch-browsable to SHA-only. A local copy is retained at `bdf83f3` |
| Branches that ever contained the blobs | `recovery/2026-W50-search-performance` only |
| Ever on `main` | **No** |
| Ever deployed to production | **No** |
| Repository forks | **0** |
| Stars / watchers | 0 / 0 |

Whether anyone fetched them during the window cannot be determined. GitHub exposes clone
counts only for the last 14 days and only in aggregate, and a public repository can be
read without any signal to the owner.

## What was done

1. The nine files were copied to
   `~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/data/` (0700 directory,
   0600 files), byte-for-byte verified. **The private backups are preserved.**
2. A **replacement branch was cut from `main`**, and the validated implementation and
   sanitized documentation were transferred as file content. None of the commits
   containing raw provider data were cherry-picked, rebased or merged. Every tree in the
   replacement branch was verified to contain no provider export before pushing.
3. `02-search-console-analysis.md` no longer quotes individual queries. Its query-cluster
   section reports distribution statistics instead — 152 losing rows, largest 5.3% of the
   loss, top ten 31%, 112 of 152 on difficulty intent accounting for 86% — which support
   the conclusion more strongly than the old row table and disclose no keyword map.
4. Every file remaining in `data/` is our own measurement of our own builds and of public
   competitor pages, or public information from Google's status dashboard.
5. A **hygiene guard** now runs inside `npm test`
   (`tests/unit/repository-hygiene.test.ts`): provider export file names, delimited files
   whose header carries two or more provider metrics, credential shapes, and private-state
   paths. Verified against negative controls, including the same bytes under an innocuous
   file name.
6. The superseded PR was closed after the replacement was confirmed complete.

**No history was rewritten. `main` was not force-pushed. No unrelated shared history was
touched.**

## Residual exposure — needs GitHub Support

Deleting a branch does not delete its objects. The following remain retrievable by anyone
who knows the SHA, until GitHub garbage-collects unreachable objects, which is not on a
published schedule:

Nine blob objects, one per export. **Their SHAs are no longer listed here.**

Listing them was a mistake in the first version of this document: it turned
"retrievable by anyone who knows the SHA" into "retrievable by anyone who reads our
public documentation", which made the disclosure note an index to the data it was
disclosing. The list now lives only at
`~/.config/pwa-private/reports/wordsearch-recovery-2026-W50/exposed-object-shas.txt`
(0600), alongside the Support request that needs it.

Removing the list from this file does not remove it from this repository's history, and
rewriting shared history is out of scope. It does stop the current documentation from
publishing it.


They are reachable through commits `eaafdcd` and `044562f`, and PR #122's "Files changed"
view renders them for those commits even after the PR is closed.

**The exact request is drafted and ready — see [`github-support-request.md`](github-support-request.md).** To remove that, the owner must ask GitHub Support to expire unreachable objects and
purge cached PR views for `suhas-sunder/wordsearch`, naming those commits. That is the
only step that removes SHA-addressable access; nothing done in the repository can achieve
it. Deleting the `recovery/2026-W50-search-performance` branch reduces discoverability but
does not remove the objects.

Judgement, for the owner to accept or reject: given 0 forks, 0 watchers, a window of
roughly one day, and data that is competitive rather than confidential, **contacting
Support is optional**. If the query map is considered genuinely sensitive, it is the only
complete fix.

## Preventing a repeat

The hygiene guard is the mechanical control. The rule it encodes: provider performance
data goes to `~/.config/pwa-private/`, never into this repository. Aggregate figures
quoted inline in prose remain fine — `docs/releases/WS-W50-02.md` on `main` already
publishes exact click and impression counts for one page with the owner's knowledge.
