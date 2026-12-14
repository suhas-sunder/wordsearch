import { routeInventory, SITE_URL } from "@/content/registry";
import type { ContentRecord, PuzzleContentRecord } from "@/content/model";
import { defaultPuzzleOutputOptions, type PaperSize, type PuzzleOutputOptions } from "@/lib/puzzle/output-options";

/**
 * The single source of truth for statically exported curated printables.
 *
 * Both the build-time exporter and the pages that link the files read their paths from
 * here, so a link can never point at a file the exporter did not write. Collections opt
 * in by slug; nothing else about a collection changes.
 */

/** Collections whose puzzles are exported as static PDFs. Add a slug to extend. */
export const printableCollectionSlugs = ["hard-printable-word-searches"] as const;

export const printablePaperSizes = ["letter", "a4"] as const satisfies readonly PaperSize[];
export const printableVariants = ["with-answers", "puzzle-only"] as const;
export type PrintableVariant = (typeof printableVariants)[number];

export const printablesBasePath = "/printables";

export interface PrintableFile {
  paperSize: PaperSize;
  variant: PrintableVariant;
  /** Served path, and the path inside `out`. Human readable and stable. */
  href: string;
  /** The exact output options used to render it. */
  options: PuzzleOutputOptions;
  /** Short label for a control, e.g. "US Letter". */
  paperLabel: string;
}

export interface CuratedPrintable {
  id: string;
  slug: string;
  title: string;
  canonicalPath: string;
  files: PrintableFile[];
}

export function printableFileName(slug: string, paperSize: PaperSize, variant: PrintableVariant) {
  return `${slug.replace(/\//g, "-")}-${paperSize}${variant === "puzzle-only" ? "-puzzle-only" : ""}.pdf`;
}

/**
 * Curated printables leave the interactive generator's defaults alone and set only what a
 * ready-to-print worksheet needs: the answer key bundled as page two, and no QR code on a
 * sheet nobody scans from paper. `defaultPuzzleOutputOptions` is unchanged.
 */
export function curatedPrintableOptions(paperSize: PaperSize, variant: PrintableVariant): PuzzleOutputOptions {
  return { ...defaultPuzzleOutputOptions, paperSize, includeAnswerKey: variant === "with-answers", qrCode: false };
}

export function printableFilesFor(slug: string): PrintableFile[] {
  return printablePaperSizes.flatMap((paperSize) =>
    printableVariants.map((variant) => ({
      paperSize,
      variant,
      href: `${printablesBasePath}/${printableFileName(slug, paperSize, variant)}`,
      options: curatedPrintableOptions(paperSize, variant),
      paperLabel: paperSize === "a4" ? "A4" : "US Letter"
    }))
  );
}

/** The primary one-click download for a card: Letter, answer key included. */
export function primaryPrintable(files: PrintableFile[]) {
  return files.find((file) => file.paperSize === "letter" && file.variant === "with-answers");
}

export function isPrintableCollection(slug: string) {
  return (printableCollectionSlugs as readonly string[]).includes(slug);
}

function publishedPuzzleRecords() {
  return (routeInventory as ContentRecord[]).filter(
    (record): record is PuzzleContentRecord => record.contentType === "puzzle" && record.publicationStatus === "published"
  );
}

export function curatedPrintablesFor(childContentIds: readonly string[] | undefined): CuratedPrintable[] {
  if (!childContentIds?.length) return [];
  const byId = new Map(publishedPuzzleRecords().map((record) => [record.id, record]));
  return childContentIds
    .map((id) => byId.get(id))
    .filter((record): record is PuzzleContentRecord => Boolean(record))
    .map((record) => ({
      id: record.id,
      slug: record.slug,
      title: record.title,
      canonicalPath: record.canonicalPath,
      files: printableFilesFor(record.slug)
    }));
}

/** Every printable the exporter must write, across every opted-in collection. */
export function allCuratedPrintables(): CuratedPrintable[] {
  const collections = (routeInventory as ContentRecord[]).filter(
    (record) => record.contentType === "collection" && isPrintableCollection(record.slug)
  );
  const seen = new Set<string>();
  const out: CuratedPrintable[] = [];
  for (const collection of collections) {
    for (const printable of curatedPrintablesFor((collection as { childContentIds?: string[] }).childContentIds)) {
      if (seen.has(printable.id)) continue;
      seen.add(printable.id);
      out.push(printable);
    }
  }
  return out;
}

export function printableShareUrl(canonicalPath: string) {
  return `${SITE_URL}${canonicalPath}`;
}
