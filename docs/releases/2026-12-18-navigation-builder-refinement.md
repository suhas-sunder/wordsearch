# Navigation, spacing and generator refinement

Carry this package in the December 18 release. The January 8, January 15 and January 22 candidates inherit the same change from their scheduled predecessor. Reverting this package alone keeps the December indexing fixes and static PDFs intact. The expedited production-only AdSense configuration remains part of the release base.

- The Search finder opens just under the header with a full-width search row and responsive groups. Its opaque backdrop leaves pending and filled ad rectangles visible. The finder keeps its clearance around those rectangles and can use empty placeholder space. A click on the background dismisses the finder before the page can act on it.
- Shared spacing tokens distinguish gaps inside controls, fields and cards from the space between adjacent framed sections. The three adjacent homepage surfaces now have 22 px between them.
- The builder groups related fields and supporting text, presents experimental formats under Advanced settings, and keeps Play, Print, PDF and the answer preview near the worksheet. Named puzzles and older share definitions retain their existing formats.
- The existing specialty directory now distinguishes usable generators, experimental formats and unavailable previews. See [the generator inventory and native-script roadmap](../recovery/generator-formats-and-multilingual.md).

The local visual audit captured 249 routes in light and dark at 390, 768 and 1440 px. That includes all 218 sitemap URLs, the specialty directory and detail pages, and the shared utility templates with encoded puzzle fixtures. The scan recorded no horizontal overflow, clipped audited text, unequal equivalent cards within a grid row or layout shifts above 0.05. It expanded 2,124 on-page disclosures. Individual fixtures also exercised dialogs, alternate settings, exports and the finder with simulated advertisements. Browser contexts intercepted external requests before navigation.
