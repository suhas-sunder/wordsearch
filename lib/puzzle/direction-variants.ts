import type { ContentRecord, PuzzleContentRecord } from "@/content/model";
import { puzzlePlayPath } from "@/lib/share-state/state";
import { directionsByDifficulty } from "@/lib/puzzle/generate";
import type { DirectionKey, PuzzleRequest } from "@/lib/puzzle/types";

/**
 * A harder *directional* variant of an already-reviewed puzzle.
 *
 * What it changes: the direction set, to all eight. What it deliberately does not
 * change: the reviewed word list, the reviewed grid size, the word count, or the
 * title. Grid size and word count are per-topic editorial data, not preset output,
 * and rendering a 12-word easy list on an 18 x 18 grid was measured at 21.9% median
 * fill against the reviewed-hard baseline of 42.3% — an emptier puzzle, not a harder
 * one. See docs/recovery/14-hard-inventory-design.md.
 *
 * Because only the directions change, the variant must never be presented as the
 * equivalent of a reviewed 18 x 18 / 20-word Hard puzzle. The copy says
 * "More challenging directions", which is exactly what it is.
 *
 * The variant has no page of its own. It is a link into /play/<state>, an existing
 * utility route that is already outside the sitemap and already served
 * X-Robots-Tag: noindex, nofollow, so no indexable URL is created.
 */

export const allDirections: DirectionKey[] = directionsByDifficulty.hard as DirectionKey[];

/** The label shown to visitors. Describes the change honestly: directions, not difficulty. */
export const directionVariantLabel = "More challenging directions";

export function isPuzzleRecord(record: ContentRecord): record is PuzzleContentRecord {
  return record.contentType === "puzzle" && "puzzle" in record && Boolean(record.puzzle);
}

/**
 * Eligible when the reviewed puzzle does not already use every direction. A puzzle
 * that already runs all eight ways has no harder directional variant to offer, so the
 * 16 reviewed Hard puzzles are excluded by this test rather than by a hard-coded list.
 */
export function hasDirectionVariant(record: PuzzleContentRecord): boolean {
  const current = new Set(record.puzzle.directions);
  return allDirections.some((direction) => !current.has(direction));
}

/**
 * Deterministic: the same record always yields the same grid, so the link is
 * shareable and reproducible. The suffix keeps it distinct from the reviewed seed, so
 * the variant can never collide with the reviewed puzzle's own grid.
 */
export function directionVariantSeed(record: PuzzleContentRecord): string {
  return `${record.puzzle.seed}-all-directions`;
}

export function directionVariantState(record: PuzzleContentRecord): Partial<PuzzleRequest> {
  const definition = record.puzzle;
  return {
    title: definition.puzzleTitle,
    wordsText: definition.words.join("\n"),
    seed: directionVariantSeed(record),
    rows: definition.rows,
    cols: definition.columns,
    autoSize: !definition.rows || !definition.columns,
    directions: allDirections,
    allowOverlap: definition.allowOverlap,
    alphabetPack: definition.alphabetPack,
    difficulty: definition.difficulty
  };
}

/** The href for the variant, or null when the puzzle already uses every direction. */
export function directionVariantPath(record: PuzzleContentRecord): string | null {
  if (!hasDirectionVariant(record)) return null;
  return puzzlePlayPath(directionVariantState(record));
}
