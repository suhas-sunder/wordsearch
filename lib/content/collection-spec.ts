import type { PuzzleContentRecord } from "@/content/model";

/**
 * PROTOTYPE — a factual specification line for a collection hero.
 *
 * Every value is derived from the collection's own puzzle records. Nothing is asserted
 * that the records do not already state, and mixed collections report ranges rather
 * than a single misleading figure.
 */
export interface CollectionSpec {
  puzzles: number;
  gridLabel: string;
  wordLabel: string;
  directionLabel: string;
}

function range(values: number[], unit: (value: number) => string) {
  const unique = [...new Set(values)].sort((a, b) => a - b);
  if (unique.length === 0) return "";
  if (unique.length === 1) return unit(unique[0]);
  return `${unique[0]}–${unique[unique.length - 1]}`.concat(unit(unique[unique.length - 1]).replace(/^\d+/, ""));
}

export function collectionSpec(puzzles: PuzzleContentRecord[]): CollectionSpec | null {
  if (puzzles.length === 0) return null;
  const rows = puzzles.map((puzzle) => puzzle.puzzle.rows).filter((value): value is number => typeof value === "number");
  const columns = puzzles.map((puzzle) => puzzle.puzzle.columns).filter((value): value is number => typeof value === "number");
  const words = puzzles.map((puzzle) => puzzle.puzzle.words.length);
  const directions = puzzles.map((puzzle) => puzzle.puzzle.directions.length);

  const grids = [...new Set(puzzles.map((puzzle) =>
    typeof puzzle.puzzle.rows === "number" && typeof puzzle.puzzle.columns === "number"
      ? `${puzzle.puzzle.rows} × ${puzzle.puzzle.columns}`
      : null
  ).filter((value): value is string => value !== null))];

  return {
    puzzles: puzzles.length,
    gridLabel: rows.length === 0 || columns.length === 0
      ? ""
      : grids.length === 1 ? `${grids[0]} grids` : `${grids.length} grid sizes`,
    wordLabel: range(words, (value) => `${value} words`),
    directionLabel: [...new Set(directions)].length === 1 && directions[0] === 8
      ? "all eight directions"
      : `up to ${Math.max(...directions)} directions`
  };
}
