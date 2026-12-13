# Hard puzzle inventory — design

> **Corrected 2026-12-11, during implementation.** Two figures in this document are wrong.
> It assumed the 86 published medium topics use a four-direction set. They do not:
> `content/registry.ts:170-174` gives **every published non-easy topic all eight
> directions**, so medium and hard are already identical in direction terms. Only the
> **49 easy topics** are eligible for a harder directional variant — not 135 — and the
> "16 → 151" and "16 → 102" claims below do not hold. What actually separates the hard
> collection from the medium catalogue is grid size and word count (18 × 18 / 20 words
> against 15 × 15 / 16 words), which a directional variant cannot replicate.
>
> The sentence this document proposed for the hard collection was **dropped** rather than
> reworded: it would have told visitors that every other reviewed topic can be set to
> Hard, which is untrue.
>
> The corrected measurement and what shipped are in
> [`docs/releases/WS-W03-01.md`](https://github.com/suhas-sunder/wordsearch/blob/release/2027-W03-direction-variants/docs/releases/WS-W03-01.md)
> on `release/2027-W03-direction-variants`.

Measured 2026-12-11 against the published content on `main`. **Design only; no code
changed.** The question: how to offer more genuinely useful hard puzzles from the
existing 151 published topics, without new indexable URLs, keyword-variant pages,
duplicate content, or passing generated variants off as editorially reviewed.

## The inventory, measured

| Difficulty | Published topics | Words | Grid | Directions |
| --- | --- | --- | --- | --- |
| easy | **49** | 12 | 12 × 12 | `E, S` |
| medium | **86** | 16 | 15 × 15 | `E, S, SE, NE` |
| hard | **16** | 20 | 18 × 18 | all eight |

So the hard collection offers 16 of 151 topics — 11% of the catalogue — against
`modernwordsearch`'s 230 and `jigsawmake`'s 100
([10-competitive-analysis.md](10-competitive-analysis.md)).

The difficulty preset itself only sets the **direction set**
(`directionsByDifficulty` in `lib/puzzle/generate.ts`). Grid size and word count are
per-topic editorial data, not preset output.

## What a "harder" version of an existing topic actually looks like

Every published non-hard topic was re-rendered from its **own reviewed word list** and
**own reviewed grid**, with the hard preset's all-eight direction set, and the result
measured. Fill is the share of grid cells occupied by answer letters — the honest proxy
for how crowded, and therefore how demanding, a grid is.

| Rendering | n | Fill min | **Fill median** | Fill max | Words left unplaced |
| --- | --- | --- | --- | --- | --- |
| **Reviewed hard, as published** | 16 | 34.6% | **42.3%** | 48.5% | — |
| Medium topics, own grid + all eight directions | 86 | 28.9% | **44.4%** | 71.6% | **0** |
| Easy topics, own grid + all eight directions | 49 | 29.2% | **48.6%** | 65.3% | **0** |

Two things follow, and both were worth checking rather than assuming:

1. **Density is already at or above the reviewed-hard baseline.** A medium topic on its
   own 15 × 15 grid sits at 44.4% median against the reviewed 42.3%; an easy topic on
   12 × 12 sits at 48.6%. Fill is driven by word count against grid area, not by the
   direction set, so keeping each topic's own grid is what preserves quality.
2. **Every word still places.** Across all 135 non-hard topics, zero words were dropped
   at the hard direction set. No silent exclusions, no thin grids.

An earlier idea — rendering every list on an 18 × 18 hard grid — was measured and
**rejected**: easy lists fall to 21.9% median fill, half the reviewed baseline. Twelve
words scattered in 324 cells is not a hard puzzle, it is an empty one.

So the honest definition of a harder variant is: **the same reviewed words, the same
reviewed grid, all eight directions including backwards and upward.** That is precisely
what the Hard preset means on this site, and it is what the difficulty guide already
tells visitors.

## Design

### Where the variant lives: an existing noindex utility route

The site already has exactly the right vehicle. `/play/<state>`, `/print/<state>`,
`/pdf/<state>` and `/answer-key/<state>` are static shells that decode a puzzle
definition from the URL. They are already:

- listed in `utilityRoutePatterns` in `content/registry.ts`,
- excluded from the sitemap — asserted by `tests/seo/seo-architecture.test.ts`,
- served `X-Robots-Tag: noindex, nofollow` by `public/_headers`,
- verified by `audit:routes` as noindex, and by `audit:static-host` as rewrites.

A hard variant of an existing topic is therefore a **link into an existing noindex
route**, carrying the topic's own words and grid with the hard direction set and a
derived seed.

This satisfies every constraint by construction:

| Constraint | How it is met |
| --- | --- |
| No new indexable parameter URLs | The state lives on routes that are already noindex, already out of the sitemap, and already asserted as such by two existing gates |
| No keyword-variant landing pages | No page is created. No title, H1, canonical or metadata exists for a variant |
| No duplicate or near-duplicate content | No new HTML document exists to duplicate |
| Not misrepresented as reviewed | The variant never appears in a collection listing, is never described as reviewed, and the control that creates it says what it is |
| Deterministic | A seed derived from the topic seed plus the preset gives the same grid every time, so the link is shareable and reproducible |

### Where the control goes

**One control on the puzzle page**, beside the existing output controls: *"Set this
puzzle to Hard"* — same words, same grid, all eight directions. It opens the existing
utility route with the derived state. Nothing else on the page changes.

**One honest sentence on the hard collection**, after the 16 reviewed cards:

> Every one of our other reviewed topics can also be set to Hard — the same reviewed
> word list and grid with all eight directions. Those are generated when you ask for
> them and are not separately reviewed.

That is the whole feature. No new route, no new page, no generated listing, and the
provenance stated plainly in the copy rather than implied.

### What it yields

| | Today | With the control |
| --- | --- | --- |
| Topics available at Hard | **16** | **151** |
| Reviewed hard puzzles | 16 | **16, unchanged** |
| New indexable URLs | — | **0** |
| New HTML documents | — | **0** |
| Words silently dropped | — | **0**, measured across all 135 |

## Deliberately not proposed

| Idea | Why not |
| --- | --- |
| A `/collections/hard-…?difficulty=hard` style listing of all 151 | That is a keyword-variant page by another name, and it would need an indexable URL to be worth having |
| Adding the 135 variants to the hard collection's cards | They are not reviewed. Listing them beside reviewed puzzles is exactly the misrepresentation the brief rules out |
| Static PDF export for the variants | 135 topics × 2 paper sizes × 2 variants is 540 more files for content nobody has reviewed. The curated exporter deliberately reads from the reviewed registry only |
| Rendering every list on an 18 × 18 grid to match the reviewed hard grid | Measured and rejected: easy lists drop to 21.9% median fill against a 42.3% baseline |
| Editorial expansion of reviewed hard puzzles | A legitimate option, but slow, and the brief rules out manufacturing content. It stays the owner's call |
| Matching a competitor's count for its own sake | Explicitly ruled out, and two sites rank in this cluster with 2 and 3 puzzles |

## Open questions for the owner

1. **Wording of the provenance line.** The draft above is deliberate about "generated
   when you ask for them and are not separately reviewed". It needs a human read.
2. **Whether the control belongs on easy topics at all.** Density says yes (48.6% median
   fill). Audience may say no: an easy topic is often chosen *because* it is easy, and a
   Hard control beside it could confuse. Restricting to the 86 medium topics would still
   take the catalogue from 16 to 102.
3. **Whether to offer Medium too**, for the 49 easy topics, which is the same mechanism.

## Status

**Design only. No code written, no package opened.** This needs the answers above before
implementation, and it should not ship in the same package as the first-screen work — a
new control on the puzzle page deserves its own review and its own browser evidence.
