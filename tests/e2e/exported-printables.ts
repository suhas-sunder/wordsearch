/**
 * PROTOTYPE verification for scripts/export-puzzle-pdfs.ts.
 *
 * Checks every exported PDF is a real two-page document whose first page carries the
 * puzzle words and whose second page carries the answer key, and that the grid drawn in
 * the PDF matches the grid the site generates for the same record.
 *
 * Usage: npx tsx scripts/export-puzzle-pdfs.ts --difficulty hard
 *        npx tsx tests/e2e/exported-printables.ts
 */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { routeInventory } from "@/content/registry";
import { generatePuzzle } from "@/lib/puzzle/generate";
import type { ContentRecord, PuzzleContentRecord } from "@/content/model";

const outDir = resolve(process.cwd(), process.env.PRINTABLES_DIR ?? "out/printables");
const manifest = JSON.parse(await readFile(resolve(outDir, "manifest.json"), "utf8")) as Array<{
  slug: string;
  canonicalPath: string;
  files: Record<string, string>;
}>;
assert.ok(manifest.length > 0, "manifest is empty — run the export first");

const standardFontDataUrl = `${fileURLToPath(new URL("../../node_modules/pdfjs-dist/standard_fonts/", import.meta.url))}/`;
const records = new Map(
  (routeInventory as ContentRecord[])
    .filter((record): record is PuzzleContentRecord => record.contentType === "puzzle")
    .map((record) => [record.slug, record])
);

let checked = 0;
for (const entry of manifest) {
  const record = records.get(entry.slug);
  assert.ok(record, `no registry record for ${entry.slug}`);
  const definition = record.puzzle;
  const expected = generatePuzzle({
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
  const expectedGrid = expected.grid.flat().join("");

  for (const [paperSize, href] of Object.entries(entry.files)) {
    const file = resolve(outDir, href.replace(/^\/printables\//, ""));
    const data = await readFile(file);
    assert.equal(data.subarray(0, 5).toString(), "%PDF-", `${file} is not a PDF`);
    const pdf = await getDocument({ data: new Uint8Array(data), standardFontDataUrl }).promise;
    assert.equal(pdf.numPages, 2, `${entry.slug} ${paperSize}: expected 2 pages, got ${pdf.numPages}`);

    const texts: string[] = [];
    const glyphs: string[] = [];
    for (let page = 1; page <= 2; page++) {
      const content = await (await pdf.getPage(page)).getTextContent();
      const items = content.items as Array<{ str?: string }>;
      texts.push(items.map((item) => item.str ?? "").join(" "));
      glyphs.push(items.flatMap((item) => (item.str && /^[A-Z0-9]$/.test(item.str.trim()) ? [item.str.trim()] : [])).join(""));
    }

    for (const placed of expected.placed) {
      assert.ok(texts[0].includes(placed.label), `${entry.slug} ${paperSize}: word bank is missing ${placed.label}`);
    }
    assert.match(texts[1], /Answer key/i, `${entry.slug} ${paperSize}: page 2 is not the answer key`);
    for (const [index, page] of glyphs.entries()) {
      assert.ok(page.includes(expectedGrid), `${entry.slug} ${paperSize}: page ${index + 1} grid does not match the generated grid`);
    }
    checked++;
  }
}

console.log(`PASS exported printables: ${checked} PDFs across ${manifest.length} puzzles — real PDF signature, two pages, full word bank on page 1, answer key on page 2, grid identical to the site's generated grid on both pages`);
