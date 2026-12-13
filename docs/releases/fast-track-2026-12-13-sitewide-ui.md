# Fast-track sitewide UI correction

| Item | Value |
| --- | --- |
| Branch | `fasttrack/2026-12-13-sitewide-ui-correction` |
| Base and rollback source | `160bb44c28198bf64ef65ab109ef048f1417d734` · Netlify `6b1c80365ee56b543cc4fb15` |
| Status | Local release candidate for independent review |
| Review scope | Owner items WS-O03, WS-O05, WS-O10 and WS-O11 · shared UI, puzzle first screen, and discovery |
| Publication | Expedited review by the owner. Production approval and deployment remain pending. |

## Changes

- The finder is the far-right Search control, with the light/dark toggle to its left. Desktop primary links and all 19 finder destinations remain available. The finder focuses its search field, dismisses with Escape, selection, route changes or an outside pointer action, and scrolls within a viewport-bounded area clear of advertisements. Native disclosure preserves navigation with JavaScript disabled.
- Shared Lucide icons cover navigation, discovery and topic listings, collection and guide cards, search, and puzzle actions. Blue distinguishes print, violet play, amber education, terracotta seasonal content, and teal science and geography. Green remains the primary action color.
- Breadcrumbs, hero sections, cards, and outer ad-region padding use less vertical space. Individual puzzle pages place print and PDF actions before the worksheet, with paper settings and quick navigation below it. The site brand, type scale, and paper rendering remain in use.

## Copy corrections

[Public puzzle excerpts](../../content/puzzle-display-copy.ts) record 31 scoped display revisions, including road trips, painting, musical instruments, and other descriptions that carried internal publication language. The authored puzzle sources and registry fields remain intact. The published context substitution matches the original phrase so a later editorial revision can take precedence. Two category introductions and a few browse labels receive targeted wording edits. Search and discovery cards use the reader-facing copy. No new URLs or puzzles are included.

## Rendered evidence

Local production export on Node 22.23.4. The sample covered 32 template examples in both themes at 390, 768 and 1440 CSS pixels, with simulated filled and unfilled states. The 768 baseline/candidate renders reported zero issues against the measured ad dimensions, route status, metadata, internal destinations, overflow and runtime checks. Before and after screenshots, the full homepage scroll captures, and JSON measurements are stored outside the checkout.

Representative Dog Word Search at the unfilled light state. Values are CSS pixels.

| Viewport | Header or top-ad bottom to title | Breadcrumb height | First print action from top | Title bottom to first action | Visible grid |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 900 | 125 → 80 | 67 → 52 | 997 → 479 | 704 → 236 | 0 → 3 |
| 768 × 1000 | 142 → 57 | 39 → 29 | 757 → 415 | 427 → 179 | 0 → 302 |
| 1440 × 1000 | 213 → 57 | 39 → 29 | 901 → 452 | 453 → 168 | 0 → 262 |

Finder regression checks measured zero movement of the document, content, header, ad boxes or scroll position on toggle. Chromium, Firefox and WebKit passed at three widths. Native Chromium zoom passed from 100% through 400%. Measured accent text contrast on the base background exceeded 4.5:1 in both themes.

## Validation and boundaries

- Production export generated 336 pages. The static and route audits covered all 218 canonical sitemap entries, 35 redirects, six utility shells, and 234 distinct internal targets. The sitemap, redirect file, and robots file matched the base byte for byte.
- The printable preview, PDF, answer, shared-grid and QR checks exercised early curated print actions, relocated paper settings, one- and two-page downloads, and white paper in dark mode. The puzzle generation and output configuration were preserved.
- Theme storage is optional for the control itself. When browser storage is blocked, the explicit selection lasts for the current document and a fresh document starts from the device setting.
- The exact approved production hostname is `www.ilovewordsearch.com`. This visual candidate retains the pre-existing production-build advertising flag. Production-only isolation belongs to the separate recovery correction. All browser validation here used local exports and intercepted or simulated advertising. The actual CMP and live serving remain production-side checks.
- The local Next.js build reports an extra lockfile in the user profile. Export and application checks completed. No repository configuration was needed for that host-specific warning.
