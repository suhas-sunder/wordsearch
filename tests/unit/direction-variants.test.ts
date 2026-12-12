import { describe, expect, test } from "vitest";
import { routeInventory } from "@/content/registry";
import { generatePuzzle } from "@/lib/puzzle/generate";
import {
  allDirections,
  directionVariantLabel,
  directionVariantPath,
  directionVariantSeed,
  directionVariantState,
  hasDirectionVariant,
  isPuzzleRecord
} from "@/lib/puzzle/direction-variants";
import { decodePuzzleShareState } from "@/lib/share-state/state";

const reviewed = routeInventory.filter(isPuzzleRecord).filter((record) => record.editorialStatus === "reviewed");
const eligible = reviewed.filter(hasDirectionVariant);

describe("harder directional variants of reviewed puzzles", () => {
  test("the 16 reviewed hard puzzles are untouched, because they already use every direction", () => {
    const hard = reviewed.filter((record) => record.puzzle.difficulty === "hard");
    expect(hard).toHaveLength(16);
    for (const record of hard) {
      expect(hasDirectionVariant(record)).toBe(false);
      expect(directionVariantPath(record)).toBeNull();
    }
  });

  test("published medium puzzles already use every direction, so they are not offered a variant either", () => {
    const medium = reviewed.filter((record) => record.puzzle.difficulty === "medium");
    expect(medium.length).toBeGreaterThan(0);
    expect(medium.filter(hasDirectionVariant)).toHaveLength(0);
  });

  test("eligibility is exactly the reviewed puzzles that do not already run all eight ways", () => {
    expect(eligible.length).toBeGreaterThan(0);
    for (const record of eligible) {
      const current = new Set(record.puzzle.directions);
      expect(allDirections.some((direction) => !current.has(direction))).toBe(true);
    }
  });

  test("a variant keeps the reviewed grid, word list and word count, changing only the directions", () => {
    for (const record of eligible) {
      const state = directionVariantState(record);
      expect(state.rows).toBe(record.puzzle.rows);
      expect(state.cols).toBe(record.puzzle.columns);
      expect(state.title).toBe(record.puzzle.puzzleTitle);
      expect(state.wordsText?.split("\n")).toEqual(record.puzzle.words);
      expect(state.directions).toEqual(allDirections);
    }
  });

  test("a variant seed is derived, deterministic, and never the reviewed seed", () => {
    const seeds = new Set<string>();
    for (const record of eligible) {
      const seed = directionVariantSeed(record);
      expect(seed).not.toBe(record.puzzle.seed);
      expect(directionVariantSeed(record)).toBe(seed);
      expect(seeds.has(seed)).toBe(false);
      seeds.add(seed);
    }
  });

  test("every variant places every reviewed word, and stays as dense as the puzzle it came from", () => {
    const occupancy = (puzzle: ReturnType<typeof generatePuzzle>) => {
      const cells = new Set<string>();
      for (const placed of puzzle.placed) for (const cell of placed.cells) cells.add(`${cell.row},${cell.col}`);
      return cells.size / (puzzle.rows * puzzle.cols);
    };

    for (const record of eligible) {
      const definition = record.puzzle;
      const published = generatePuzzle({
        title: definition.puzzleTitle, wordsText: definition.words.join("\n"), seed: definition.seed,
        rows: definition.rows, cols: definition.columns, autoSize: !definition.rows || !definition.columns,
        directions: definition.directions, allowOverlap: definition.allowOverlap,
        alphabetPack: definition.alphabetPack, difficulty: definition.difficulty
      } as never);
      const variant = generatePuzzle(directionVariantState(record) as never);

      // No silent exclusions: a variant that drops a reviewed word is not acceptable.
      expect(variant.excluded).toEqual([]);
      expect(variant.placed).toHaveLength(definition.words.length);
      expect(variant.rows).toBe(published.rows);
      expect(variant.cols).toBe(published.cols);

      // Not an emptier puzzle: within 4 points of the grid it was derived from.
      expect(occupancy(variant)).toBeGreaterThan(occupancy(published) - 0.04);

      // Genuinely harder in the one way it claims: at least one word runs backwards or upwards.
      expect(variant.placed.some((placed) => ["W", "N", "NW", "SW"].includes(placed.direction))).toBe(true);
    }
  });

  test("the variant link is a decodable state on an existing noindex utility route", () => {
    for (const record of eligible) {
      const href = directionVariantPath(record);
      expect(href).toMatch(/^\/play\/[A-Za-z0-9_-]+$/);
      const decoded = decodePuzzleShareState(href!.slice("/play/".length));
      expect(decoded).not.toBeNull();
      expect(decoded?.directions).toEqual(allDirections);
      expect(decoded?.wordsText?.split("\n")).toEqual(record.puzzle.words);
    }
  });

  test("the label describes the directions and never claims the reviewed Hard preset", () => {
    expect(directionVariantLabel).toBe("More challenging directions");
    expect(directionVariantLabel.toLowerCase()).not.toContain("hard");
    const source = require("node:fs").readFileSync(`${process.cwd()}/components/page/DirectionVariantLink.tsx`, "utf8");
    expect(source).toContain("not separately reviewed");
    // Assert on what the component renders, never on the explanatory comments above it:
    // those legitimately quote the very strings these rules forbid in the markup.
    const copy = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    // audit:routes forbids nofollow on normal internal links, and the target is already
    // noindex, so the rendered link must not carry it.
    expect(copy).not.toMatch(/rel="nofollow"/);
    expect(copy).not.toMatch(/\b18\s*[x×]\s*18\b/);
    expect(copy).not.toMatch(/\bequivalent\b/i);
    expect(copy.toLowerCase()).not.toMatch(/\bhard\b/);
  });

  test("no variant creates an indexable route or a sitemap entry", () => {
    const paths = new Set(routeInventory.map((record) => record.canonicalPath));
    for (const record of eligible) expect(paths.has(directionVariantPath(record)!)).toBe(false);
  });
});
