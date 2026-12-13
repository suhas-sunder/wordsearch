import type { PuzzleContentRecord } from "@/content/model";

/**
 * One factual line for a collection hero, derived entirely from the collection's own
 * puzzle records. Nothing is asserted that the records do not already contain, and a
 * mixed collection reports a range rather than a single misleading figure.
 */
export function collectionFacts(puzzles: PuzzleContentRecord[]): string | null {
  if (puzzles.length === 0) return null;
  const parts: string[] = [];

  const grids = [...new Set(
    puzzles
      .map((puzzle) => (typeof puzzle.puzzle.rows === "number" && typeof puzzle.puzzle.columns === "number"
        ? `${puzzle.puzzle.rows} × ${puzzle.puzzle.columns}`
        : null))
      .filter((grid): grid is string => grid !== null)
  )];
  if (grids.length === 1) parts.push(`${grids[0]} grids`);
  else if (grids.length > 1) parts.push(`${grids.length} grid sizes`);

  const words = [...new Set(puzzles.map((puzzle) => puzzle.puzzle.words.length))].sort((a, b) => a - b);
  if (words.length === 1) parts.push(`${words[0]} words`);
  else if (words.length > 1) parts.push(`${words[0]}–${words[words.length - 1]} words`);

  const directions = [...new Set(puzzles.map((puzzle) => puzzle.puzzle.directions.length))];
  if (directions.length === 1 && directions[0] === 8) parts.push("all eight directions");
  else parts.push(`up to ${Math.max(...directions)} directions`);

  return parts.length ? parts.join(" · ") : null;
}
