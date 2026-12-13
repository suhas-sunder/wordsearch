import { directionVariantLabel, directionVariantPath } from "@/lib/puzzle/direction-variants";
import { SiteIcon } from "@/components/layout/SiteIcon";
import type { PuzzleContentRecord } from "@/content/model";

/**
 * An optional harder variant of a reviewed puzzle, offered only where the reviewed
 * direction set is not already all eight.
 *
 * The copy is deliberately about directions, not difficulty. The variant keeps this
 * topic's own reviewed grid size and word count, so it is NOT the equivalent of one of
 * the reviewed 18 x 18, twenty-word Hard puzzles, and the wording must not imply that.
 *
 * It links into /play/<state>, a utility route that is already outside the sitemap and
 * already served X-Robots-Tag: noindex, nofollow, so nothing indexable is created and
 * no new page exists to duplicate.
 *
 * Deliberately NOT rel="nofollow". audit:routes rejects nofollow on normal internal
 * links — the same signal Cloudflare AI Labyrinth was injecting, which cost real
 * investigation time — and the existing /play link in WordSearchBuilder carries no
 * nofollow either. The target is already noindex, so there is nothing to protect
 * against by adding it.
 */
export function DirectionVariantLink({ record }: { record: PuzzleContentRecord }) {
  const href = directionVariantPath(record);
  if (!href) return null;

  return (
    <p className="direction-variant-offer">
      <a className="icon-text-link" href={href}><SiteIcon href="/play" size={16} />{directionVariantLabel}</a>
      {" — the same word list and the same "}
      {record.puzzle.rows && record.puzzle.columns ? `${record.puzzle.rows} × ${record.puzzle.columns} ` : ""}
      {"grid, with words also running backwards and upwards. Generated on request and not separately reviewed."}
    </p>
  );
}
