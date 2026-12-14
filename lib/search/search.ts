import { boundSearchQuery } from "@/lib/search/query";

export type SearchResultType = "Puzzle" | "Category" | "Collection" | "Guide" | "Tool";

export interface SearchCatalogItem {
  id: string;
  href: string;
  title: string;
  description: string;
  type: SearchResultType;
  category?: string;
  difficulty?: string;
  format?: string;
  audience?: string;
  season?: string;
  terms: string[];
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function scoreItem(item: SearchCatalogItem, normalizedQuery: string, tokens: string[]) {
  const title = normalize(item.title);
  if (normalizedQuery.length === 1) {
    // Single letters match title word prefixes only. Description fragments are too broad.
    if (title.startsWith(normalizedQuery)) return 2;
    return title.split(" ").some((word) => word.startsWith(normalizedQuery)) ? 1 : 0;
  }
  const category = normalize(item.category ?? "");
  const haystack = normalize([
    item.title,
    item.description,
    item.category,
    item.difficulty,
    item.format,
    item.audience,
    item.season,
    ...item.terms
  ].filter(Boolean).join(" "));

  if (!tokens.every((token) => haystack.includes(token))) return 0;
  let score = tokens.length * 5;
  if (title === normalizedQuery) score += 100;
  else if (title.startsWith(normalizedQuery)) score += 55;
  else if (title.includes(normalizedQuery)) score += 35;
  score += tokens.filter((token) => title.includes(token)).length * 12;
  score += tokens.filter((token) => category.includes(token)).length * 6;
  if (item.type === "Puzzle") score += 2;
  return score;
}

export function rankSearchCatalog(catalog: SearchCatalogItem[], query: string, limit = 24) {
  const normalizedQuery = normalize(boundSearchQuery(query));
  if (!normalizedQuery) return [];
  const tokens = normalizedQuery.split(" ");
  return catalog
    .map((item) => ({ item, score: scoreItem(item, normalizedQuery, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    .slice(0, limit)
    .map((entry) => entry.item);
}
