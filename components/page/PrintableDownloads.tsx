import { SiteIcon } from "@/components/layout/SiteIcon";
import { primaryPrintable, type PrintableFile, type PrintableVariant } from "@/lib/printables/curated-printables";
import styles from "./PrintableDownloads.module.css";

/**
 * Direct, crawlable download links for a curated puzzle's statically exported PDFs.
 *
 * Plain anchors to real files: one click, no JavaScript, shareable, cacheable. The
 * primary control is US Letter with the answer key on page two; A4 sits beside it so the
 * row stays short. The puzzle-only variants are offered on the puzzle page itself rather
 * than crowding every card.
 */
export function PrintableDownloads({ title, files }: { title: string; files: PrintableFile[] }) {
  const primary = primaryPrintable(files);
  const a4 = files.find((file) => file.paperSize === "a4" && file.variant === "with-answers");
  if (!primary) return null;
  return (
    <div className={styles.row}>
      <a className={styles.primary} href={primary.href} download>
        <SiteIcon href="/word-search-pdf" size={17} />Download PDF
        <span className="sr-only"> of {title}, US Letter, with answer key</span>
      </a>
      {a4 && (
        <a className={styles.alternate} href={a4.href} download>
          <SiteIcon href="/word-search-pdf" size={16} />A4<span className="sr-only"> PDF of {title}, with answer key</span>
        </a>
      )}
      <p className={styles.note}>Answer key on page 2. No sign-up.</p>
    </div>
  );
}

/**
 * The full set for a puzzle page: both paper sizes, with and without the answer key.
 * Four plain anchors, grouped so the common choice reads first.
 */
export function PrintableDownloadSet({ title, files }: { title: string; files: PrintableFile[] }) {
  const order: Array<[string, PrintableVariant]> = [["With answer key", "with-answers"], ["Puzzle only", "puzzle-only"]];
  return (
    <div className={styles.set}>
      {order.map(([label, variant]) => {
        const group = files.filter((file) => file.variant === variant);
        if (group.length === 0) return null;
        return (
          <p key={variant} className={styles.setRow}>
            <span className={styles.setLabel}>{label}</span>
            {group.map((file) => (
              <a key={file.href} className={styles.alternate} href={file.href} download>
                <SiteIcon href="/word-search-pdf" size={16} />{file.paperLabel}
                <span className="sr-only"> PDF of {title}, {label.toLowerCase()}</span>
              </a>
            ))}
          </p>
        );
      })}
    </div>
  );
}
