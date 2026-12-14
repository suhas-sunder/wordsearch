/**
 * Writes the statically exported curated printables into `out/printables/` after
 * `next build`, plus a manifest the audit reads.
 *
 * Every puzzle is rendered from the same `routeInventory` record the site renders from,
 * through the same `generatePuzzle` call, so the grid, placements and answer cells are
 * identical to the interactive output by construction rather than by convention.
 *
 * Nothing is written into the repository. `out/` is build output.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { allCuratedPrintables, printableShareUrl } from "@/lib/printables/curated-printables";
import { createPuzzlePdf } from "@/lib/pdf/create-puzzle-pdf";
import { generatePuzzle } from "@/lib/puzzle/generate";
import { routeInventory } from "@/content/registry";
import type { ContentRecord, PuzzleContentRecord } from "@/content/model";

export interface PrintableManifestEntry {
  id: string;
  slug: string;
  canonicalPath: string;
  gridRows: number;
  gridColumns: number;
  placedWords: number;
  files: Array<{ href: string; paperSize: string; variant: string; bytes: number; pages: number }>;
}

const outRoot = resolve(process.cwd(), process.env.PRINTABLES_OUT ?? "out");
const printablesDir = resolve(outRoot, "printables");

function puzzleFor(record: PuzzleContentRecord) {
  const definition = record.puzzle;
  return generatePuzzle({
    title: definition.puzzleTitle,
    wordsText: definition.words.join("\n"),
    seed: definition.seed,
    rows: definition.rows,
    cols: definition.columns,
    autoSize: !definition.rows || !definition.columns,
    directions: definition.directions,
    allowOverlap: definition.allowOverlap,
    alphabetPack: definition.alphabetPack,
    difficulty: definition.difficulty
  });
}

async function main() {
  const printables = allCuratedPrintables();
  if (printables.length === 0) throw new Error("No curated printables are configured; refusing to write an empty manifest.");
  const records = new Map(
    (routeInventory as ContentRecord[])
      .filter((record): record is PuzzleContentRecord => record.contentType === "puzzle")
      .map((record) => [record.id, record])
  );

  await mkdir(printablesDir, { recursive: true });
  const started = Date.now();
  const manifest: PrintableManifestEntry[] = [];
  let bytesTotal = 0;

  for (const printable of printables) {
    const record = records.get(printable.id);
    if (!record) throw new Error(`No registry record for printable ${printable.id}`);
    const puzzle = puzzleFor(record);
    const files: PrintableManifestEntry["files"] = [];
    for (const file of printable.files) {
      const bytes = await createPuzzlePdf({
        puzzle,
        options: file.options,
        shareUrl: printableShareUrl(printable.canonicalPath)
      });
      await writeFile(resolve(printablesDir, file.href.split("/").pop()!), bytes);
      bytesTotal += bytes.length;
      files.push({
        href: file.href,
        paperSize: file.paperSize,
        variant: file.variant,
        bytes: bytes.length,
        pages: file.variant === "with-answers" ? 2 : 1
      });
    }
    manifest.push({
      id: printable.id,
      slug: printable.slug,
      canonicalPath: printable.canonicalPath,
      gridRows: puzzle.grid.length,
      gridColumns: puzzle.grid[0]?.length ?? 0,
      placedWords: puzzle.placed.length,
      files
    });
  }

  await writeFile(resolve(printablesDir, "manifest.json"), `${JSON.stringify(manifest, null, 1)}\n`);
  const elapsed = Date.now() - started;
  const fileCount = manifest.reduce((sum, entry) => sum + entry.files.length, 0);
  console.log(
    `Exported ${fileCount} printable PDFs for ${manifest.length} curated puzzles ` +
    `(${(bytesTotal / 1024).toFixed(0)} KB, ${elapsed} ms) into ${printablesDir}`
  );
}

await main();
