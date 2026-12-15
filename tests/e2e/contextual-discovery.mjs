import assert from "node:assert/strict";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3266";
const routes = ["/", "/free-printable-word-searches", "/word-searches/animals/dog-word-search", "/categories/animals-word-searches", "/collections/hard-printable-word-searches", "/guides/how-to-print-a-word-search", "/topics"];
const toolPaths = ["/categories#puzzle-categories", "/free-printable-word-searches", "/online-word-search", "/word-search-generator", "/word-search-pdf", "/large-print-word-searches", "/word-search-worksheets", "/pack-builder"];
const browser = await chromium.launch({ headless: true });
try {
  for (const width of [320, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, serviceWorkers: "block" });
    const blocked = await guardLocalRequests(context, base);
    const page = await context.newPage();
    for (const path of routes) {
      const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
      const html = await response.text();
      assert.ok(html.includes("Search the puzzle catalog"), `${path} server-rendered search label`);
      const tools = page.locator("main .tools-section").last();
      await tools.getByRole("heading", { name: "Find, play or make a word search", exact: true }).waitFor();
      const links = await tools.locator(".tool-grid a").evaluateAll((cards) => cards.map((card) => ({
        href: card.getAttribute("href"),
        title: card.querySelector("strong")?.textContent.trim(),
        description: card.querySelector(".catalog-card-copy > span")?.textContent.trim(),
        icons: card.querySelectorAll("[data-site-icon]").length
      })));
      assert.deepEqual(links.map(({ href }) => href), toolPaths, `${path} card destinations`);
      assert.ok(links.every(({ title, description, icons }) => title && description && icons === 1));
      assert.match(html, /href="\/categories#puzzle-categories"/, `${path} server-rendered category directory link`);
      assert.equal(links[0].title, "Browse all categories");
      assert.equal(links[0].href, "/categories#puzzle-categories");
      const input = tools.getByRole("combobox", { name: "Search the puzzle catalog" });
      await input.fill("food");
      await tools.locator('[role="option"]').first().waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
      const overlap = await tools.locator(".search-suggestions").evaluate((suggestions) => {
        const panel = suggestions.getBoundingClientRect();
        return [...document.querySelectorAll("[data-ad-placement]")].some((ad) => {
          const r = ad.getBoundingClientRect();
          return r.width && r.height && r.top < panel.bottom && r.bottom > panel.top && r.left < panel.right && r.right > panel.left;
        });
      });
      assert.equal(overlap, false, `${path} suggestions stay clear of ads`);
      const axe = await new AxeBuilder({ page }).include("main .tools-section").analyze();
      assert.deepEqual(axe.violations.filter((issue) => ["serious", "critical"].includes(issue.impact)), []);
      await input.press("Escape");
      assert.equal(await tools.locator(".search-suggestions").count(), 0);
      // Native search inputs can clear their query on Escape; submit a fresh query.
      await input.fill("food");
      await tools.getByRole("button", { name: "Search", exact: true }).focus();
      await page.keyboard.press("Enter");
      await page.waitForURL("**/search?q=food");
    }
    await page.goto(base);
    await page.getByRole("link", { name: /^Browse all categories Find puzzles by subject/ }).click();
    await page.waitForURL("**/categories#puzzle-categories");
    const grid = page.locator("#puzzle-categories");
    await grid.getByRole("heading", { name: "Browse by Category", exact: true }).waitFor();
    await page.waitForFunction(() => {
      const heading = document.querySelector("#puzzle-categories h2");
      return heading && heading.getBoundingClientRect().top >= 0 && heading.getBoundingClientRect().bottom < innerHeight;
    });
    const sitemap = await (await context.request.get(`${base}/sitemap.xml`)).text();
    const categoryPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(([, url]) => new URL(url).pathname).filter((path) => path.startsWith("/categories/")).sort();
    assert.ok(categoryPaths.length > 0);
    assert.deepEqual(await grid.locator("a.catalog-card").evaluateAll((cards) => cards.map((card) => card.getAttribute("href")).sort()), categoryPaths);
    assert.deepEqual(blocked, []);
    await context.close();
  }
  const page = await browser.newPage({ serviceWorkers: "block" });
  await guardLocalRequests(page.context(), base);
  await page.goto(`${base}/word-search-generator`, { waitUntil: "networkidle" });
  assert.ok(await page.locator("main .faq-list summary").count() > 0, "authored generator FAQ survives");
  await page.goto(`${base}/faq`, { waitUntil: "networkidle" });
  assert.equal(await page.locator("main .faq-list summary").count(), 3, "dedicated FAQ retains three existing answers");
  await page.close();
} finally { await browser.close(); }
console.log("PASS seven templates at mobile and desktop: descriptive tool cards, category directory navigation, in-flow search clear of ads, keyboard/axe and explicit FAQs");
