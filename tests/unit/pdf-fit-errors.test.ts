import { describe, expect, test } from "vitest";
import { createPuzzlePdf, PdfLayoutError } from "@/lib/pdf/create-puzzle-pdf";
import { generatePuzzle } from "@/lib/puzzle/generate";
import { defaultPuzzleOutputOptions } from "@/lib/puzzle/output-options";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const puzzle = generatePuzzle({ title: "Fit Check", wordsText: "garden\nflower\nplant", seed: "fit-check", alphabetPack: "latin", difficulty: "easy", rows: 12, cols: 12, autoSize: false, directions: ["E", "S"], allowOverlap: true });
const options = { ...defaultPuzzleOutputOptions, qrCode: false };
const wideTitle = (repetitions: number) => Array.from({ length: repetitions }, () => "Wide Title").join(" ");
const exportPdf = (request: Parameters<typeof generatePuzzle>[0], output = options) => createPuzzlePdf({ puzzle: generatePuzzle(request), options: output, shareUrl: "https://www.ilovewordsearch.com/" });
describe("single-PDF fit errors", () => {
  test("rejects silent instruction truncation and oversized subtitles", async () => {
    await expect(exportPdf({ ...puzzle.request, instructions: "Find each word and explain its meaning. ".repeat(10) })).rejects.toThrow("Instructions are too long");
    await expect(exportPdf({ ...puzzle.request, subtitle: "A".repeat(150) })).rejects.toThrow("subtitle is too long");
  });
  test("rejects beside-bank unbreakable text and colliding multi-character cells", async () => {
    const wide = generatePuzzle({ ...puzzle.request, rows: 30, cols: 30, wordsText: "W".repeat(25) });
    await expect(createPuzzlePdf({ puzzle: wide, options: { ...options, wordBankPlacement: "beside" }, shareUrl: "https://www.ilovewordsearch.com/" })).rejects.toBeInstanceOf(PdfLayoutError);
    const binary = generatePuzzle({ ...puzzle.request, alphabetPack: "binary", wordsText: "cat\ndog" });
    await expect(createPuzzlePdf({ puzzle: binary, options, shareUrl: "https://www.ilovewordsearch.com/" })).rejects.toThrow("multi-character cells");
  });
  test("turning off name/date recovers without changing the puzzle definition", async () => {
    // 7 repetitions (76 characters) clears the page once the name/date reservation is gone
    // but not before it. 5 repetitions now fits either way, because the title is reduced
    // rather than rejected.
    const long = generatePuzzle({ ...puzzle.request, title: wideTitle(7) });
    const before = structuredClone(long);
    await expect(createPuzzlePdf({ puzzle: long, options, shareUrl: "https://www.ilovewordsearch.com/" })).rejects.toThrow("shorter title");
    expect((await createPuzzlePdf({ puzzle: long, options: { ...options, nameDateLine: false }, shareUrl: "https://www.ilovewordsearch.com/" })).length).toBeGreaterThan(1000);
    expect(long).toEqual(before);
  });
  test("names the remedy that would actually work for each page", async () => {
    // 9 repetitions fit the student page at a reduced size but not the answer key page,
    // whose title carries the " - Answer Key" suffix.
    const long = generatePuzzle({ ...puzzle.request, title: wideTitle(9) });
    const noNameDate = { ...options, nameDateLine: false };

    // The answer key reserves no room for a name/date line and its title carries a
    // " - Answer Key" suffix, so a title can clear the student page and fail the key.
    expect((await createPuzzlePdf({ puzzle: long, options: { ...noNameDate, includeAnswerKey: false }, shareUrl: "https://www.ilovewordsearch.com/" })).length).toBeGreaterThan(1000);
    await expect(createPuzzlePdf({ puzzle: long, options: { ...noNameDate, includeAnswerKey: true }, shareUrl: "https://www.ilovewordsearch.com/" }))
      .rejects.toThrow("answer key page");

    // With the name/date line already off, suggesting it be turned off is useless advice.
    const longer = generatePuzzle({ ...puzzle.request, title: wideTitle(10) });
    await expect(createPuzzlePdf({ puzzle: longer, options: noNameDate, shareUrl: "https://www.ilovewordsearch.com/" }))
      .rejects.toThrow(/shorter title\.$/);

    // With it on, it is the binding constraint and the suggestion stands.
    await expect(createPuzzlePdf({ puzzle: longer, options, shareUrl: "https://www.ilovewordsearch.com/" }))
      .rejects.toThrow("turn off the name/date line");
  });

  test("a title that misses the preferred size is reduced to a readable size, not rejected", async () => {
    const titleGlyphSizes = async (bytes: Uint8Array) => {
      const task = getDocument({ data: bytes.slice(), useSystemFonts: true });
      const document = await task.promise;
      try {
        const content = await (await document.getPage(1)).getTextContent();
        const sizes = new Set<number>();
        let rendered = "";
        for (const item of content.items) {
          if (!("str" in item)) continue;
          if (!item.str.includes("Wide") && !item.str.includes("Fit Check")) continue;
          rendered += item.str;
          sizes.add(Math.round(item.transform[0] * 100) / 100);
        }
        return { sizes: [...sizes], rendered };
      } finally { await task.destroy(); }
    };
    const noNameDate = { ...options, nameDateLine: false };

    // A title that already fits keeps the preferred 18pt heading exactly.
    const short = await createPuzzlePdf({ puzzle, options: noNameDate, shareUrl: "https://www.ilovewordsearch.com/" });
    expect((await titleGlyphSizes(short)).sizes).toEqual([18]);

    // One that does not is stepped down, and the whole title is still drawn.
    const reduced = await createPuzzlePdf({ puzzle: generatePuzzle({ ...puzzle.request, title: wideTitle(7) }), options: noNameDate, shareUrl: "https://www.ilovewordsearch.com/" });
    const { sizes, rendered } = await titleGlyphSizes(reduced);
    expect(sizes).toHaveLength(1);
    expect(sizes[0]).toBeLessThan(18);
    expect(sizes[0]).toBeGreaterThanOrEqual(12);
    expect(rendered.replace(/\s+/g, " ").trim()).toBe(wideTitle(7));
  });

  test("the reduction stops at a readable floor instead of shrinking without limit", async () => {
    // A single unbreakable word cannot be wrapped, so only the font size can recover it.
    // 30 characters fit at or above the floor; 35 would need to go below it and is refused.
    const fits = generatePuzzle({ ...puzzle.request, title: "W".repeat(30) });
    expect((await createPuzzlePdf({ puzzle: fits, options, shareUrl: "https://www.ilovewordsearch.com/" })).length).toBeGreaterThan(1000);

    const refused = generatePuzzle({ ...puzzle.request, title: "W".repeat(35) });
    await expect(createPuzzlePdf({ puzzle: refused, options, shareUrl: "https://www.ilovewordsearch.com/" })).rejects.toThrow("smallest readable heading size");
  });

  test("uses a meaningful footer instead of a truncated encoded link on measured worksheets", async () => {
    const bytes = await createPuzzlePdf({ puzzle, options, shareUrl: "https://www.ilovewordsearch.com/play/private-encoded-definition", layoutProfile: "pack" });
    const task = getDocument({ data: bytes.slice(), useSystemFonts: true });
    const document = await task.promise;
    try {
      const text = (await (await document.getPage(1)).getTextContent()).items.map((item) => "str" in item ? item.str : "").join(" ");
      expect(text).toContain("Recreate with the same words, seed and puzzle settings.");
      expect(text).not.toContain("private-encoded-definition");
    } finally { await task.destroy(); }
  });
});
