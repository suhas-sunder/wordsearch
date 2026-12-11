# Historical deployment timeline

## Why deploy dates and commit dates differ here

`main` auto-deploys to Netlify on push, so for most commits the production date equals
the commit date. That is not universally true, and the exception matters:

**`32e06b2` was committed 2026-11-28 19:01 EST but did not reach production until
2026-12-05 02:45 UTC** — a six-day gap. Any analysis that treated the X02 Christmas
release as live from November 28 would misattribute a week of data.

Netlify's deploys API is the authority for publication. It retains 35 deploys, which
reaches back to 2026-11-06; earlier rows are gone. Dates before that are git
committer timestamps on `main`.

## Production versions

| Live from (UTC) | SHA | Source of date | Scope |
| --- | --- | --- | --- |
| 2026-07-26 16:09 | `bbfb87d` | git committer | Static Netlify export of the rebuilt platform |
| 2026-10-09 03:35 | `df825f7` | git committer | Production AdSense activated (10 commits that day) |
| 2026-10-10 19:35 | `126735b` | git committer | Header wordmark and favicon |
| 2026-10-15 02:31 | `1337c56` | git committer | Documentation only — renders identically to `126735b` |
| **2026-11-06 13:36** | `471a118` | **Netlify** | Footer/brand unification, PR #1. +7 KB HTML per page |
| **2026-11-18 05:33** | `39cfb5e` | **Netlify** | PR #118: 529 files, 62,857 insertions, 1,456 deletions |
| **2026-12-05 02:45** | `32e06b2` | **Netlify** | X02 easy-christmas route. Committed Nov 28/29 |
| **2026-12-10 06:24** | `7ba3688` | **Netlify** | WS-W50-02, PR #121 |

Netlify also shows 31 non-production deploys in the retained window — deploy previews
for `fasttrack/`, `release/`, `planning/` and `codex/` branches. Two failed
(`7e3f0cc`, `ffe8aac`). None of them served production traffic.

## The window that matters

```
2026-11-06 13:36 UTC   471a118 deployed   (footer / brand marks)
2026-11-10             Google November 2026 core update begins
2026-11-13 (Fri)       site impressions collapse  <-- no deploy on or near this date
2026-11-18 05:33 UTC   39cfb5e deployed   (PR #118, after the loss)
2026-11-24             November core update completes; December core update begins
2026-12-05 02:45 UTC   32e06b2 deployed
2026-12-08             December 2026 spam update (1 day 4 hours)
2026-12-10 06:24 UTC   7ba3688 deployed   (current production)
```

Twelve days separate the two deploys that bracket the break. The only candidate
within a plausible recrawl lag is `471a118`, seven days earlier, which changed the
footer, the header brand mark, `globals.css` and one e2e test — no title, metadata,
canonical, robots, content, link or ad change on any page. Its measurable effect was
+7 KB of inline SVG per page (3 → 8 `<svg>` elements on the top page).

## Google ranking updates in the window

From `status.search.google.com` ranking-update history, transcribed 2026-12-10:

| Update | Started | Duration |
| --- | --- | --- |
| November 2026 core update | 10 Nov 2026 | 13 days 20 hours |
| December 2026 core update | 24 Nov 2026 | announced / in progress |
| December 2026 spam update | 8 Dec 2026 | 1 day 4 hours |
| September 2026 spam update | 24 Sep 2026 | 13 days 16 hours |
| August 2026 spam update | 18 Aug 2026 | 2 days 16 hours |

Third-party volatility trackers put the peak movement at November 11–14 and report
that roughly 22% of tracked top-10 keywords fell three or more positions. The site's
top page fell 5.8 → 9.0. Those are third-party figures, cited as corroboration only;
the start and end dates above are Google's own.

## Reconstruction method

Four versions were rebuilt in isolated `git worktree` checkouts with `npm ci` on
Node 22.23.5 and `npm run build` (static export):

| Worktree | SHA | Routes exported | Sitemap URLs |
| --- | --- | --- | --- |
| peak | `1337c56` | 329 | 217 |
| nov6 | `471a118` | 329 | 217 |
| nov18 | `39cfb5e` | 330 | 217 |
| current | `7ba3688` | 331 | 218 |

`1337c56` → `471a118` touches six files, none of them content, so the
"peak" and "nov6" builds are near-identical; both are reported where they differ.
