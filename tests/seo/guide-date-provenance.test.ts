import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import { guides } from "@/content/guides";
import { topics } from "@/content/topics";
import { getSitemapRecords } from "@/content/registry";
import { articleJsonLd } from "@/lib/seo/structured-data";
import sitemap from "@/app/sitemap";

describe("guide date provenance under owner issue117", () => {
  test("retains stored dates but withdraws exactly twelve unverified guide lastmod claims", () => {
    const indexedGuides = getSitemapRecords().filter(record => record.contentType === "guide");
    expect(indexedGuides).toHaveLength(12);
    for (const record of indexedGuides) {
      expect(guides.find(guide => `/guides/${guide.slug}` === record.canonicalPath)?.reviewedOn).toBe("2026-07-25");
      expect(record.lastReviewed).toBe("2026-07-25");
      expect(record.metadata.lastModified).toBeUndefined();
      expect(sitemap().find(entry => entry.url.endsWith(record.canonicalPath))).not.toHaveProperty("lastModified");
    }
    // 217 + the one easy Christmas puzzle published by the W49 X02 release.
    expect(sitemap()).toHaveLength(218);
    // Every puzzle lastmod must trace to that puzzle's own stored reviewedOn rather than a
    // blanket constant. The 150 issue117 puzzles keep 2026-07-25. The W49 X02 release is the
    // only newer page, and it correctly claims its own review date: backdating a page that
    // did not exist in July would be exactly the unverified lastmod claim issue117 withdrew.
    const puzzleRecords = getSitemapRecords().filter(record => record.contentType === "puzzle");
    expect(puzzleRecords).toHaveLength(151);
    for (const record of puzzleRecords) {
      expect(record.metadata.lastModified).toBe(topics.find(topic => `/word-searches/${topic.slug}` === record.canonicalPath)?.reviewedOn);
    }
    expect(puzzleRecords.filter(record => record.metadata.lastModified === "2026-07-25")).toHaveLength(150);
    expect(puzzleRecords.filter(record => record.metadata.lastModified !== "2026-07-25").map(record => record.canonicalPath))
      .toEqual(["/word-searches/holidays/easy-christmas-word-search"]);
  });
  test("omits an absent Article date and preserves an explicitly supplied date", () => {
    const input = { headline: "Guide", description: "Useful task help", path: "/guides/example", authorName: "Suhas Sunder", authorPath: "/about" };
    expect(articleJsonLd(input)).not.toHaveProperty("dateModified");
    expect(articleJsonLd({ ...input, dateModified: "2026-07-25" })).toEqual({ ...articleJsonLd(input), dateModified: "2026-07-25" });
    const source = readFileSync("app/guides/[slug]/page.tsx", "utf8");
    expect(source).not.toContain("Reviewed on");
    expect(source).not.toContain("dateModified:");
    expect(source).toContain("Written by");
  });
});
