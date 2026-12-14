import assert from "node:assert/strict";
import { chromium } from "playwright";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3262";
const browser = await chromium.launch();
const item = (title, href = "/topics", description = "") => ({
  id: title, title, description, href, type: "Puzzle", terms: []
});
const catalog = [
  item("Cat Word Search", "/word-searches/animals/cat-word-search"),
  item("Cave puzzles"), item("Cedar puzzles"), item("Celery puzzles"), item("Cloud puzzles"),
  item("Comet puzzles"), item("Copper puzzles"), item("Copper research"), item("Lunar Calendar"),
  item("Orbits", "/topics", "A picture of a comet"), item("A Pacific Voyage")
];

async function waitForSize(options, count) {
  await options.first().waitFor();
  assert.equal(await options.count(), count, "only the expected query should rank");
}

try {
  for (const surface of ["header", "homepage", "search"]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
    const adRequests = await guardLocalRequests(context, base);
    const page = await context.newPage();
    let requests = 0;
    let releaseRequest;
    const requestGate = new Promise(resolve => { releaseRequest = resolve; });
    await page.route("**/search-index.json", async (route) => {
      requests++;
      await requestGate;
      await route.fulfill({ json: catalog });
    });
    try {
      await page.goto(base + (surface === "search" ? "/search" : "/"), { waitUntil: "networkidle" });
      if (surface === "header") {
        await page.locator(".theme-toggle:not(:disabled)").waitFor();
        await page.locator("[data-site-menu-trigger]").click();
      }
      const label = { header: "Find a word search", homepage: "Search the puzzle catalog", search: "Search puzzles and categories" }[surface];
      const input = page.getByRole("combobox", { name: label, exact: true });
      const search = input.locator("xpath=ancestor::form/..");
      const options = search.getByRole("option");

      await input.fill("   ");
      assert.equal(await search.locator(".search-suggestions").count(), 0);
      await input.fill(" c");
      await search.getByRole("status").filter({ hasText: "Searching reviewed puzzles…" }).waitFor();
      assert.equal(await options.count(), 0);
      await input.fill("ce");
      await input.fill("");
      assert.equal(await search.locator(".search-suggestions").count(), 0);
      await input.fill("C");
      releaseRequest();
      await waitForSize(options, surface === "homepage" ? 8 : 6);
      assert.match(await options.first().innerText(), /^Cat Word Search/);
      assert.equal(await options.getByText("Orbits", { exact: true }).count(), 0);
      assert.equal(await input.getAttribute("aria-activedescendant"), null);

      await input.press("ArrowDown");
      assert.equal(await options.first().getAttribute("aria-selected"), "true");
      await input.press("ArrowUp");
      assert.equal(await options.last().getAttribute("aria-selected"), "true");

      await input.fill("cat");
      assert.equal(await options.count(), 0, "old suggestions disappear before the next debounce completes");
      await waitForSize(options, 1);
      assert.match(await options.first().innerText(), /^Cat Word Search/);
      await input.press("Backspace");
      await input.press("Backspace");
      await waitForSize(options, surface === "homepage" ? 8 : 6);
      assert.equal(await input.getAttribute("aria-activedescendant"), null);

      await input.fill("zzzzz");
      await search.getByRole("status").filter({ hasText: "No matching puzzle or category found." }).waitFor();
      assert.equal(await input.getAttribute("aria-activedescendant"), null);
      await input.fill("cat");
      await waitForSize(options, 1);
      await input.press("Escape");
      assert.equal(await search.locator(".search-suggestions").count(), 0);
      if (surface === "header") {
        assert.equal(await page.locator("[data-site-menu-trigger]").evaluate(el => el === document.activeElement), true);
        await page.locator("[data-site-menu-trigger]").click();
      }
      await input.fill("ca");
      await input.fill("cat");
      await waitForSize(options, 1);
      assert.equal(requests, 1, "the catalog is loaded once across query changes");
      if (surface === "header") {
        await input.press("Enter");
        await page.waitForURL("**/search?q=cat");
        await page.getByRole("heading", { name: "Results for “cat”" }).waitFor();
      } else {
        await input.press("ArrowDown");
        await input.press("Enter");
        await page.waitForURL("**/word-searches/animals/cat-word-search");
      }
      assert.deepEqual(adRequests, []);
    } finally {
      releaseRequest();
      await context.close();
    }
  }

  const context = await browser.newContext({ serviceWorkers: "block" });
  const adRequests = await guardLocalRequests(context, base);
  const page = await context.newPage();
  let attempts = 0;
  await page.route("**/search-index.json", (route) => ++attempts === 1
    ? route.fulfill({ status: 503 })
    : route.fulfill({ json: catalog }));
  await page.goto(base + "/search", { waitUntil: "networkidle" });
  const input = page.getByRole("combobox", { name: "Search puzzles and categories" });
  await input.fill("c");
  await page.getByText("Suggestions are temporarily unavailable.").waitFor();
  assert.equal(await input.getAttribute("aria-expanded"), "false");
  assert.equal(await page.getByRole("option").count(), 0);
  assert.equal(await page.locator("main").getByRole("button", { name: "Search", exact: true }).isEnabled(), true);
  await input.fill("cat");
  await waitForSize(page.getByRole("option"), 1);
  assert.equal(attempts, 2);
  assert.deepEqual(adRequests, []);
  await context.close();
} finally {
  await browser.close();
}

console.log("PASS first-character autocomplete, stale-result suppression, catalog cache, loading/empty/error, and keyboard navigation on all three search surfaces");
