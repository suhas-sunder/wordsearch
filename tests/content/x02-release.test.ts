import { describe, expect, test } from "vitest";
import { getRouteRecord, getSitemapRecords, routeInventory } from "@/content/registry";
import { christmasCandidates } from "@/content/staged/christmas";
import { allStagedCandidates } from "@/content/staged/catalog";
import { searchCatalog } from "@/lib/search/catalog";
import { generatedPuzzleFingerprints } from "@/lib/content/fingerprint";
import type { PuzzleContentRecord } from "@/content/model";
import { validateArchivedStaged, validateStaged } from "@/lib/content/staged-validation";
import { curatedTopics } from "@/content/curated-topics";
import { curatedTopicsPrompt6 } from "@/content/curated-topics-prompt6";

describe("X02 isolated release", () => {
  test("promotes exactly one frozen puzzle and keeps other candidate URLs absent", () => {
    const frozen = christmasCandidates.find(candidate => candidate.id === "X02")!;
    const record = getRouteRecord(frozen.proposedPath);
    expect(record?.contentType).toBe("puzzle");
    if (record?.contentType !== "puzzle") throw new Error("Missing X02");
    expect(record.puzzle).toEqual(frozen.puzzle);
    expect(record.indexable).toBe(true);
    expect(record.publicationStatus).toBe("published");
    expect(getSitemapRecords().filter(item => item.canonicalPath === frozen.proposedPath)).toHaveLength(1);
    expect(searchCatalog.filter(item => item.href === frozen.proposedPath)).toHaveLength(1);
    const original = { ...record, puzzle: frozen.puzzle } as PuzzleContentRecord;
    expect(generatedPuzzleFingerprints(record)).toEqual(generatedPuzzleFingerprints(original));
    for (const candidate of allStagedCandidates.filter(candidate => candidate.id !== "X02")) {
      expect(getRouteRecord(candidate.proposedPath), candidate.id).toBeUndefined();
      expect(getSitemapRecords().some(item => item.canonicalPath === candidate.proposedPath), candidate.id).toBe(false);
      expect(searchCatalog.some(item => item.href === candidate.proposedPath), candidate.id).toBe(false);
    }
    expect(routeInventory.filter(item => item.contentType === "puzzle" && item.indexable)).toHaveLength(151);
    expect(getSitemapRecords()).toHaveLength(218);
    const originalPaths = [...curatedTopics, ...curatedTopicsPrompt6].map(topic => `/word-searches/${topic.routeSlug}`);
    expect(originalPaths).toHaveLength(150);
    expect(getSitemapRecords().filter(item => item.contentType === "puzzle").map(item => item.canonicalPath).sort()).toEqual([...originalPaths, frozen.proposedPath].sort());
    expect(validateStaged([frozen]).issues.some(issue => issue.code === "public-source")).toBe(true);
    expect(validateArchivedStaged([frozen]).issues).toEqual([]);
    expect(validateArchivedStaged([{ ...frozen, puzzle: { ...frozen.puzzle, seed: "drift" } }]).issues.some(issue => issue.code === "public-source")).toBe(true);
  });
});
