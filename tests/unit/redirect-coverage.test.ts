import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { routeInventory } from "@/content/registry";
import { topicRedirects, topics } from "@/content/topics";

/**
 * Two drifts are possible between the registry and the file Netlify actually serves,
 * and both produce live 404s on URLs the site itself once generated:
 *
 *   1. A redirect is declared in the registry but missing from public/_redirects.
 *   2. A topic slug is curated under a different category segment, which silently drops
 *      the old seeded draft route from `topics`, with no redirect replacing it.
 *
 * The second drift is how /word-searches/holidays/back-to-school-word-search and
 * /word-searches/wellness/gratitude-word-search came to return 404 in production while
 * their classroom-values canonicals returned 200.
 */

const root = process.cwd();

const servedPermanentRedirects = new Map(
  readFileSync(`${root}/public/_redirects`, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.endsWith("301!"))
    .map((line) => {
      const [source, target] = line.split(/\s+/);
      return [source, target] as const;
    })
);

/**
 * Every category/slug pair this repository has generated a draft route for. The seed map
 * in content/topics.ts is the only place a topic slug is tied to a category segment
 * before curation moves it, so it is the only record of which aliases once existed.
 */
const seededAliases = (() => {
  const source = readFileSync(`${root}/content/topics.ts`, "utf8");
  const blocks = [...source.matchAll(/const seeds: Record<string, string\[\]> = \{([\s\S]*?)\n\};/g)];
  const body = blocks.at(-1)?.[1] ?? "";
  const aliases = new Set<string>();
  for (const entry of body.matchAll(/^\s*"?([a-z-]+)"?:\s*\[([^\]]*)\]/gm)) {
    for (const slug of entry[2].matchAll(/"([^"]+)"/g)) {
      aliases.add(`${entry[1]}/${slug[1]}-word-search`);
    }
  }
  return aliases;
})();

describe("redirect coverage", () => {
  test("the seed map was parsed, so the alias guard below is meaningful", () => {
    expect(seededAliases.size).toBeGreaterThan(100);
    expect(seededAliases.has("holidays/earth-day-word-search")).toBe(true);
  });

  test("every redirect record in the registry is served as a permanent redirect", () => {
    const missing = routeInventory
      .filter((record) => record.publicationStatus === "redirect")
      .map((record) => record.canonicalPath)
      .filter((path) => !servedPermanentRedirects.has(path));

    expect(missing).toEqual([]);
  });

  test("declared topic redirects match the served targets exactly", () => {
    const mismatched = Object.entries(topicRedirects)
      .map(([source, target]) => ({
        source: `/word-searches/${source}`,
        expected: `/word-searches/${target}`,
        served: servedPermanentRedirects.get(`/word-searches/${source}`)
      }))
      .filter((entry) => entry.served !== entry.expected);

    expect(mismatched).toEqual([]);
  });

  test("a seeded alias dropped by curation leaves a redirect behind", () => {
    const liveRoutes = new Set(topics.map((topic) => topic.slug));
    const publishedSlugs = new Set(topics.map((topic) => topic.topicSlug));

    const orphaned = [...seededAliases].filter((alias) => {
      if (liveRoutes.has(alias)) return false;
      if (topicRedirects[alias]) return false;
      // Only an alias whose slug is published somewhere else is a lost URL rather than
      // a draft that was never promoted at all.
      const slug = alias.slice(alias.indexOf("/") + 1);
      return publishedSlugs.has(slug);
    });

    expect(orphaned).toEqual([]);
  });
});
