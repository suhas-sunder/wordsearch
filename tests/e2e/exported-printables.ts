/**
 * Audits every exported curated printable against the puzzle the site renders.
 *
 * Checks, for each file: a real PDF signature, the expected page count, the complete word
 * bank on page one, the answer key on page two where the variant includes it, and a grid
 * whose letters match the grid `generatePuzzle` produces for the same registry record.
 *
 * Then checks the set as a whole: nothing stale left in `out/printables`, nothing in the
 * manifest missing from disk, every printable link rendered in the exported HTML resolves
 * to a file, and the response headers are configured.
 *
 * Usage: npm run build && npm run audit:printables
 */
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { allCuratedPrintables, printablesBasePath } from "@/lib/printables/curated-printables";
import { generatePuzzle } from "@/lib/puzzle/generate";
import { routeInventory } from "@/content/registry";
import type { ContentRecord, PuzzleContentRecord } from "@/content/model";

const outRoot = resolve(process.cwd(), process.env.PRINTABLES_OUT ?? "out");
const printablesDir = resolve(outRoot, "printables");
const standardFontDataUrl = `${fileURLToPath(new URL("../../node_modules/pdfjs-dist/standard_fonts/", import.meta.url))}/`;

assert.ok(existsSync(printablesDir), `${printablesDir} does not exist — run npm run build first`);
const manifest = JSON.parse(await readFile(resolve(printablesDir, "manifest.json"), "utf8")) as Array<{
  id: string; slug: string; canonicalPath: string; gridRows: number; gridColumns: number; placedWords: number;
  files: Array<{ href: string; paperSize: string; variant: string; bytes: number; pages: number }>;
}>;

const expected = allCuratedPrintables();
assert.equal(manifest.length, expected.length, `manifest has ${manifest.length} puzzles, the configuration expects ${expected.length}`);

const records = new Map(
  (routeInventory as ContentRecord[])
    .filter((record): record is PuzzleContentRecord => record.contentType === "puzzle")
    .map((record) => [record.id, record])
);

let filesChecked = 0;
const manifestNames = new Set<string>(["manifest.json"]);

for (const entry of manifest) {
  const record = records.get(entry.id);
  assert.ok(record, `no registry record for ${entry.id}`);
  assert.equal(record.publicationStatus, "published", `${entry.slug} is exported but not published`);

  const definition = record.puzzle;
  const regenerated = generatePuzzle({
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
  const expectedGrid = regenerated.grid.flat().join("");
  assert.equal(entry.gridRows, regenerated.grid.length, `${entry.slug}: manifest row count is stale`);
  assert.equal(entry.gridColumns, regenerated.grid[0]?.length ?? 0, `${entry.slug}: manifest column count is stale`);
  assert.equal(entry.placedWords, regenerated.placed.length, `${entry.slug}: manifest placed-word count is stale`);
  assert.ok(regenerated.placed.length > 0, `${entry.slug}: no words placed`);

  const configured = expected.find((candidate) => candidate.id === entry.id);
  assert.ok(configured, `${entry.slug} is in the manifest but not in the configuration`);
  assert.deepEqual(
    entry.files.map((file) => file.href).sort(),
    configured.files.map((file) => file.href).sort(),
    `${entry.slug}: exported files do not match the configured set`
  );

  for (const file of entry.files) {
    assert.ok(file.href.startsWith(`${printablesBasePath}/`), `${file.href} is outside ${printablesBasePath}`);
    const name = file.href.slice(printablesBasePath.length + 1);
    assert.ok(/^[a-z0-9-]+\.pdf$/.test(name), `${name} is not a stable lowercase hyphenated name`);
    manifestNames.add(name);

    const path = resolve(printablesDir, name);
    assert.ok(existsSync(path), `${file.href} is linked but missing from disk`);
    const data = await readFile(path);
    assert.equal(data.subarray(0, 5).toString(), "%PDF-", `${name} is not a PDF`);
    assert.equal(data.length, file.bytes, `${name}: manifest byte count is stale`);

    const pdf = await getDocument({ data: new Uint8Array(data), standardFontDataUrl }).promise;
    assert.equal(pdf.numPages, file.pages, `${name}: expected ${file.pages} pages, got ${pdf.numPages}`);

    const pageTexts: string[] = [];
    const pageGlyphs: string[] = [];
    for (let page = 1; page <= pdf.numPages; page++) {
      const content = await (await pdf.getPage(page)).getTextContent();
      const items = content.items as Array<{ str?: string }>;
      pageTexts.push(items.map((item) => item.str ?? "").join(" "));
      pageGlyphs.push(items.flatMap((item) => (item.str && /^[A-Z0-9]$/.test(item.str.trim()) ? [item.str.trim()] : [])).join(""));
    }

    for (const placed of regenerated.placed) {
      assert.ok(pageTexts[0].includes(placed.label), `${name}: word bank is missing ${placed.label}`);
    }
    for (const [index, glyphs] of pageGlyphs.entries()) {
      assert.ok(glyphs.includes(expectedGrid), `${name}: page ${index + 1} grid does not match the generated grid`);
    }
    if (file.variant === "with-answers") {
      assert.match(pageTexts[1], /Answer key/i, `${name}: page 2 is not the answer key`);
    } else {
      assert.equal(pdf.numPages, 1, `${name}: a puzzle-only printable must be one page`);
      assert.doesNotMatch(pageTexts[0], /Answer key/i, `${name}: a puzzle-only printable must not carry the answer key`);
    }
    filesChecked++;
  }
}

// Nothing stale.
const onDisk = (await readdir(printablesDir)).filter((name) => name !== ".DS_Store");
const stale = onDisk.filter((name) => !manifestNames.has(name));
assert.deepEqual(stale, [], `stale files left in out/printables: ${stale.join(", ")}`);

// Every printable link in the exported HTML resolves, and no page links a file we did not write.
const linked = new Set<string>();
async function scan(dir: string) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) { await scan(path); continue; }
    if (!entry.name.endsWith(".html")) continue;
    const html = await readFile(path, "utf8");
    for (const match of html.matchAll(/href="(\/printables\/[^"]+\.pdf)"/g)) linked.add(match[1]);
  }
}
await scan(outRoot);
assert.ok(linked.size > 0, "no exported page links a printable");
for (const href of linked) {
  const name = href.slice(printablesBasePath.length + 1);
  assert.ok(manifestNames.has(name), `a page links ${href}, which the exporter did not write`);
}

// Headers are configured for the served path.
const headers = await readFile(resolve(outRoot, "_headers"), "utf8");
const block = headers.split(/\n(?=\/)/).find((section) => section.startsWith("/printables/*"));
assert.ok(block, "_headers has no /printables/* block");
assert.match(block, /Content-Type:\s*application\/pdf/, "_headers does not set the PDF content type");
assert.match(block, /Cache-Control:/, "_headers does not set caching for printables");
assert.match(block, /X-Robots-Tag:\s*noindex/, "_headers does not keep printables out of the index");

// Printables must not enter the sitemap.
const sitemap = await readFile(resolve(outRoot, "sitemap.xml"), "utf8");
assert.ok(!sitemap.includes("/printables/"), "a printable PDF reached the sitemap");

console.log(
  `PASS exported printables: ${filesChecked} PDFs across ${manifest.length} curated puzzles — ` +
  `real signature, expected page counts, complete word bank, answer key on page 2 where included, ` +
  `grid identical to the site's generated grid on every page, ${linked.size} linked paths all resolve, ` +
  `no stale files, headers and sitemap exclusion configured`
);
