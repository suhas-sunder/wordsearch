/**
 * PROTOTYPE — not wired into `npm run build`.
 *
 * Emits one static, linkable two-page PDF per published curated puzzle, at both paper
 * sizes, into `out/printables/`. The puzzle request comes from the same registry record
 * the site renders from, so the grid, placements and answer cells are identical to the
 * interactive output by construction rather than by convention.
 *
 * Usage: npx tsx scripts/export-puzzle-pdfs.ts [--difficulty hard] [--out out/printables]
 */
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { routeInventory, SITE_URL } from "@/content/registry";
import { topics } from "@/content/topics";
import { generatePuzzle } from "@/lib/puzzle/generate";
import { createPuzzlePdf } from "@/lib/pdf/create-puzzle-pdf";
import { defaultPuzzleOutputOptions, type PaperSize } from "@/lib/puzzle/output-options";
import type { ContentRecord, PuzzleContentRecord } from "@/content/model";

function arg(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const difficulty = arg("difficulty");
const outDir = resolve(process.cwd(), arg("out") ?? "out/printables");
const paperSizes: PaperSize[] = ["letter", "a4"];

const wanted = new Set(
  topics
    .filter((topic) => topic.publicationStatus === "published" && (!difficulty || topic.difficulty === difficulty))
    .map((topic) => topic.slug)
);

const records = (routeInventory as ContentRecord[]).filter(
  (record): record is PuzzleContentRecord =>
    record.contentType === "puzzle" && record.publicationStatus === "published" && wanted.has(record.slug)
);

export function printableFileName(slug: string, paperSize: PaperSize) {
  return `${slug.replace(/\//g, "-")}-${paperSize}.pdf`;
}

async function main() {
  await mkdir(outDir, { recursive: true });
  const started = Date.now();
  const manifest: Array<{ slug: string; canonicalPath: string; files: Record<string, string>; bytes: number }> = [];
  let total = 0;

  for (const record of records) {
    const definition = record.puzzle;
    const puzzle = generatePuzzle({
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
    const files: Record<string, string> = {};
    let recordBytes = 0;
    for (const paperSize of paperSizes) {
      const bytes = await createPuzzlePdf({
        puzzle,
        options: { ...defaultPuzzleOutputOptions, paperSize, includeAnswerKey: true, qrCode: false },
        shareUrl: `${SITE_URL}${record.canonicalPath}`
      });
      const name = printableFileName(record.slug, paperSize);
      await writeFile(resolve(outDir, name), bytes);
      files[paperSize] = `/printables/${name}`;
      recordBytes += bytes.length;
    }
    total += recordBytes;
    manifest.push({ slug: record.slug, canonicalPath: record.canonicalPath, files, bytes: recordBytes });
  }

  await writeFile(resolve(outDir, "manifest.json"), `${JSON.stringify(manifest, null, 1)}\n`);
  const ms = Date.now() - started;
  console.log(`Exported ${records.length} puzzles x ${paperSizes.length} paper sizes = ${records.length * paperSizes.length} PDFs`);
  console.log(`${(total / 1024).toFixed(0)} KB total, ${(total / (records.length * paperSizes.length) / 1024).toFixed(0)} KB average`);
  console.log(`${ms} ms total, ${(ms / Math.max(records.length, 1)).toFixed(0)} ms per puzzle`);
  console.log(`Output: ${outDir}`);
}

await main();
