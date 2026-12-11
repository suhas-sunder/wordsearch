# X02 release preparation — 2026-11-28

Owner-requested preparation following issues #113 and #119. Rollback/base: 39cfb5e4c15f30963b7837c40e4dc878a36e1707.

- Candidate: /word-searches/holidays/easy-christmas-word-search only; 12 frozen words, 12×12, E/S, original seed staged-x02-christmas-easy-v1.
- Expected counts after publication: 151 published puzzles (150 original + X02), 218 canonical sitemap URLs (+1), 35 existing redirects unchanged. No X01/X03 or other candidate activation.
- Existing ad and privacy mechanisms untouched; existing curated-puzzle template used. Frozen staged Christmas source file unchanged. Archive tests explicitly recognize X02 only; default new-candidate validation continues to reject public-path collisions.
- Public copy and indexable metadata prepared on this isolated release branch, not a claim of live publication. The topic directory's displayed numerical inventory is updated from its actual list; other copy stays unchanged.
- Required lightweight verification before main: exact branch head, clean install/build or exact passing provider build, targeted X02/archive/SEO tests if runner available, compare actual main and branch, confirm no severe regression. Do not promote subsequent X-series slices in this transaction.
- No production deployment or new live sitemap has been claimed. Preserve next weekly cadence; do not require the superseded extensive manual or performance checklist.

## Reconciled against actual production history — 2026-12-11

X02 **is live**. This preparation record was written before publication and its
forward-looking language is retained above as the original evidence; the facts are:

| Fact | Value |
| --- | --- |
| Commit on `main` | `32e06b2f0073661356796ab5d9aa9a0e711fc755` |
| Committed | 2026-11-28 19:01 EST (2026-11-29 00:01 UTC) |
| **Deployed to production** | **2026-12-05 02:45 UTC** — a six-day gap after the commit |
| Netlify deploy source | production, branch `main`, state ready |
| Published route | `/word-searches/holidays/easy-christmas-word-search` |
| Counts after publication | 151 published puzzles, 218 canonical sitemap URLs, 35 redirects — all as predicted |
| Calendar state | `editorialAssetReferences` marks X02 `released`; 59 candidates await review; `auditEditorialCalendar()` returns 0 issues |

The six-day commit-to-deploy gap matters for any before/after measurement: treating
X02 as live from November 28 would misattribute a week of Search Console data. The
Netlify deploys API is the authority for publication dates, not git.

The four frozen fixtures this release left stale were reconciled in WS-W50-02
([PR #121](https://github.com/suhas-sunder/wordsearch/pull/121)), which also added the
audit that now prevents re-proposing an already published asset.

X01, X03–X15 remain unpublished candidates. Nothing in the X-series beyond X02 has
been deployed.
