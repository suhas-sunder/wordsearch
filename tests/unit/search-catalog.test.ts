import { describe, expect, test } from "vitest";
import { findSearchResults, searchCatalog } from "@/lib/search/catalog";
import { rankSearchCatalog, type SearchCatalogItem } from "@/lib/search/search";

describe("curated search catalog", () => {
  test("matches a known puzzle and category from real content", () => {
    const animalResults = findSearchResults("animals");
    expect(animalResults.some((item) => item.type === "Category" && item.title === "Animals Word Searches")).toBe(true);
    expect(animalResults.some((item) => item.type === "Puzzle")).toBe(true);
  });

  test("matches audience, format, and seasonal fields", () => {
    expect(findSearchResults("teachers worksheet").some((item) => item.audience === "Teachers")).toBe(true);
    expect(findSearchResults("summer").some((item) => item.season === "summer")).toBe(true);
    expect(findSearchResults("PDF").some((item) => item.format === "PDF")).toBe(true);
  });

  test("returns no fake fallback records for an unmatched query", () => {
    expect(findSearchResults("zzzz-no-real-puzzle-zzzz")).toEqual([]);
    expect(new Set(searchCatalog.map((item) => item.id)).size).toBe(searchCatalog.length);
  });

  test("ranks single-letter title starts above title word prefixes and ignores descriptions", () => {
    const item = (title: string, description = ""): SearchCatalogItem => ({
      id: title, title, description, href: "/topics", type: "Puzzle", terms: []
    });
    const catalog = [
      item("Baking time", "Cats and chinchillas"),
      item("An Arctic Cat"),
      item("Caves"),
      item("Cats"),
      item("Practice")
    ];
    expect(rankSearchCatalog(catalog, " C ").map(({ title }) => title)).toEqual(["Cats", "Caves", "An Arctic Cat"]);
    expect(rankSearchCatalog(catalog, "cat").map(({ title }) => title)).toEqual(["Cats", "An Arctic Cat", "Baking time"]);
    expect(rankSearchCatalog(catalog, "  ")).toEqual([]);
  });
});
