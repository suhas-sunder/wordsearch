import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const base = process.env.BASE_URL ?? "http://localhost:3262";
const browser = await chromium.launch({ headless: true });
const destinations = [
  "/", "/free-printable-word-searches", "/online-word-search", "/specialty-word-search-generators",
  "/categories", "/large-print-word-searches", "/word-searches-for-teachers", "/guides",
  "/word-searches-for-kids", "/word-searches-for-adults", "/word-search-worksheets",
  "/word-search-pdf", "/topics", "/about", "/how-word-searches-are-made", "/contact",
  "/editorial-policy", "/accessibility", "/search"
];

const geometry = (page) => page.evaluate(() => ({
  scroll: scrollY,
  height: document.documentElement.scrollHeight,
  header: document.querySelector(".site-header").getBoundingClientRect().toJSON(),
  main: document.querySelector("main").getBoundingClientRect().toJSON(),
  ads: [...document.querySelectorAll("[data-ad-placement]")].map((ad) => ad.getBoundingClientRect().toJSON())
}));

try {
  for (const width of [320, 390, 768, 1100, 1280, 1600, 1920]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: width === 320 || width === 768 || width === 1600 ? "dark" : "light", serviceWorkers: "block" });
    await guardLocalRequests(context, base);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(base, { waitUntil: "networkidle" });
    await page.locator(".theme-toggle:not(:disabled)").waitFor();
    const trigger = page.locator("header [data-site-menu-trigger]");
    const input = page.getByRole("combobox", { name: "Find a word search" });
    const panel = page.getByRole("navigation", { name: "All site navigation" });
    assert.equal(await trigger.count(), 1, "one finder trigger");
    assert.equal(await trigger.getAttribute("aria-label"), "Search word searches");
    assert.equal(await page.getByText("More", { exact: true }).and(page.locator("header.site-header *")).count(), 0);
    const toggleBox = await page.locator(".site-header .theme-toggle").boundingBox();
    const searchBox = await trigger.boundingBox();
    assert.ok(toggleBox.x + toggleBox.width < searchBox.x, "search is to the right of the theme toggle");

    const initial = await geometry(page);
    await page.evaluate(() => {
      window.finderFades = 0;
      document.querySelector("[data-site-menu-overlay]").addEventListener("transitionrun", (event) => {
        if (event.target === event.currentTarget && event.propertyName === "opacity") window.finderFades++;
      });
    });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await panel.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "combobox");
    await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-site-menu-overlay]")).opacity === "1");
    assert.equal(await page.evaluate(() => window.finderFades), 1, "one entry fade for the overlay");
    assert.deepEqual(await geometry(page), initial, `opening does not move the page at ${width}px`);
    const links = await panel.getByRole("link").evaluateAll((items) => items.map((link) => ({
      href: link.getAttribute("href"),
      icons: link.querySelectorAll('svg[data-site-icon][aria-hidden="true"]').length
    })));
    assert.deepEqual(links.map(({ href }) => href), destinations);
    assert.ok(links.every(({ icons }) => icons === 1), "every finder destination has one semantic icon");

    const layout = await page.evaluate(() => {
      const finder = document.getElementById("site-menu-panel");
      const rect = finder.getBoundingClientRect();
      const shell = document.querySelector(".site-header .site-shell").getBoundingClientRect();
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const form = finder.querySelector(".search-control").getBoundingClientRect();
      const scrim = document.querySelector("[data-site-menu-scrim]");
      const backdrop = scrim.getBoundingClientRect();
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        withinViewport: rect.x >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight,
        nearHeader: Math.abs(rect.top - header.bottom - 8) < 1,
        aligned: Math.abs(rect.left - shell.left) < 1 && Math.abs(rect.right - shell.right) < 1,
        fullSearchRow: Math.abs((form.left - rect.left) - (rect.right - form.right)) <= 18,
        opaquePanel: getComputedStyle(finder).opacity === "1" && getComputedStyle(finder).backgroundColor.startsWith("rgb("),
        translucentScrim: getComputedStyle(scrim).backgroundColor === "rgba(0, 0, 0, 0.4)",
        continuousSurface: scrim.childElementCount === 0 && getComputedStyle(scrim).maskImage === "none"
          && finder.parentElement === scrim.parentElement && finder.parentElement.hasAttribute("data-site-menu-overlay")
          && Math.abs(backdrop.top - header.bottom) < 1 && backdrop.left === 0
          && backdrop.right === innerWidth && backdrop.bottom === innerHeight,
        receivesBackgroundClicks: document.elementFromPoint(2, innerHeight - 2) === scrim,
        scrollable: getComputedStyle(finder).overflowY === "auto"
      };
    });
    assert.deepEqual(layout, { overflow: false, withinViewport: true, nearHeader: true, aligned: true, fullSearchRow: true, opaquePanel: true, translucentScrim: true, continuousSurface: true, receivesBackgroundClicks: true, scrollable: true }, `finder geometry at ${width}px`);
    const axe = await new AxeBuilder({ page }).include("header.site-header").analyze();
    assert.deepEqual(axe.violations.filter(({ impact }) => ["serious", "critical"].includes(impact)), []);
    if (process.env.NAV_VISUAL_OUTPUT) {
      await mkdir(process.env.NAV_VISUAL_OUTPUT, { recursive: true });
      await page.screenshot({ path: `${process.env.NAV_VISUAL_OUTPUT}/finder-${width}.png` });
    }

    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    await page.waitForFunction(() => !document.querySelector("[data-site-menu-trigger]").parentElement.open);
    assert.equal(await page.evaluate(() => window.finderFades), 2, "the overlay fades out while the panel is already inaccessible");
    assert.equal(await trigger.evaluate((element) => element === document.activeElement && element.matches(":focus-visible")), true);
    assert.deepEqual(await geometry(page), initial, `closing does not move the page at ${width}px`);
    await page.waitForFunction(() => [...document.querySelectorAll("[data-ad-placement]")].every((ad) => !ad.inert));

    await trigger.click();
    await input.fill("food");
    await page.locator('.site-header [role="option"]').first().waitFor();
    await page.locator(".site-header form").getByRole("button", { name: "Search", exact: true }).click();
    await page.waitForURL("**/search?q=food");
    await panel.waitFor({ state: "hidden" });

    await trigger.click();
    await panel.waitFor();
    await page.mouse.click(2, 160);
    await panel.waitFor({ state: "hidden" });

    await trigger.click();
    await input.fill("biology");
    await page.locator('.site-header [role="option"]').first().waitFor();
    await input.press("ArrowDown");
    const selected = await page.locator('.site-header [aria-selected="true"]').getAttribute("href");
    await input.press("Enter");
    await page.waitForURL(`**${selected}`);
    await panel.waitFor({ state: "hidden" });

    assert.deepEqual(errors, []);
    await context.close();
  }

  const safeAd = await browser.newContext({ viewport: { width: 390, height: 900 }, hasTouch: true, serviceWorkers: "block" });
  await guardLocalRequests(safeAd, base);
  const page = await safeAd.newPage();
  async function placeSimulatedAd(status) {
    await page.goto(base, { waitUntil: "networkidle" });
    await page.locator(".theme-toggle:not(:disabled)").waitFor();
    await page.evaluate((state) => {
      sessionStorage.removeItem("unsafe-overlay");
      const banner = document.querySelector('[data-ad-placement="top-banner"]');
      banner.dataset.adMode = "live";
      banner.style.cssText = "position:relative;pointer-events:auto";
      const unit = document.createElement("ins");
      unit.className = "adsbygoogle";
      if (state) unit.dataset.adStatus = state;
      unit.style.cssText = "position:absolute;inset:0;display:grid;place-items:center";
      const simulatedAd = document.createElement("button");
      simulatedAd.textContent = "Simulated creative";
      simulatedAd.onclick = () => sessionStorage.setItem("activated-creative", "true");
      unit.append(simulatedAd);
      banner.append(unit);
      const menu = document.querySelector("[data-site-menu-trigger]").parentElement;
      new MutationObserver(() => {
        if (menu.hasAttribute("data-overlay-ready") && !["unfilled", "unfill-optimized"].includes(unit.dataset.adStatus)) {
          sessionStorage.setItem("unsafe-overlay", "true");
        }
      }).observe(menu, { attributes: true, attributeFilter: ["data-overlay-ready"] });
      const button = document.createElement("button");
      button.id = "background-fixture";
      button.style.cssText = "position:fixed;bottom:0;left:0;width:10px;height:24px;z-index:2";
      button.onclick = () => { document.body.dataset.backgroundClicks = "1"; };
      document.body.append(button);
    }, status);
  }

  const trigger = page.locator("header [data-site-menu-trigger]");
  const scrim = page.locator("[data-site-menu-scrim]");
  const nav = page.getByRole("navigation", { name: "All site navigation" });
  for (const status of ["filled", "pending", null]) {
    await placeSimulatedAd(status);
    assert.equal(await page.locator('[data-ad-placement="top-banner"]').evaluate((banner) => banner.inert), false);
    await trigger.tap();
    await page.waitForURL("**/search");
    await page.getByRole("heading", { name: "Search Word Searches", exact: true }).waitFor();
    assert.equal(await scrim.isVisible(), false);
    assert.equal(await page.locator("ins.adsbygoogle,[data-ad-placement]").count(), 0);
    assert.equal(await page.evaluate(() => sessionStorage.getItem("unsafe-overlay")), null);
    assert.equal(await page.evaluate(() => sessionStorage.getItem("activated-creative")), null);
  }

  await placeSimulatedAd("unfilled");
  const before = await geometry(page);
  await trigger.tap();
  await nav.waitFor();
  assert.deepEqual(await geometry(page), before);
  const backgroundBox = await page.locator("#background-fixture").boundingBox();
  await page.touchscreen.tap(backgroundBox.x + 2, backgroundBox.y + 2);
  await nav.waitFor({ state: "hidden" });
  assert.equal(await page.locator("body").getAttribute("data-background-clicks"), null, "the dismissal click must not activate a page control");
  assert.equal(await trigger.evaluate((node) => document.activeElement === node), true);
  assert.deepEqual(await geometry(page), before);

  // An asynchronously filled unit cannot remain under the backdrop. Keep the current query.
  await trigger.tap();
  await nav.waitFor();
  await page.getByRole("combobox", { name: "Find a word search" }).fill("biology");
  await page.locator("ins.adsbygoogle").evaluate((unit) => { unit.dataset.adStatus = "filled"; });
  await page.waitForURL("**/search?q=biology");
  await page.getByRole("combobox", { name: "Search puzzles and categories" }).waitFor();
  assert.equal(await page.getByRole("combobox", { name: "Search puzzles and categories" }).inputValue(), "biology");
  assert.equal(await page.evaluate(() => sessionStorage.getItem("unsafe-overlay")), null);

  // A fill during an intentional dismissal removes the layer immediately without redirecting.
  await placeSimulatedAd("unfilled");
  await trigger.tap();
  await nav.waitFor();
  await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-site-menu-overlay]")).opacity === "1");
  await page.evaluate(() => {
    document.querySelector("[data-site-menu-scrim]").click();
    if (!document.querySelector("#site-menu-panel").inert) throw new Error("The exiting panel still accepts focus");
    document.querySelector("ins.adsbygoogle").dataset.adStatus = "filled";
  });
  await scrim.waitFor({ state: "hidden" });
  assert.equal(page.url(), new URL("/", base).href);
  assert.equal(await page.evaluate(() => sessionStorage.getItem("unsafe-overlay")), null);
  await safeAd.close();

  const reducedMotion = await browser.newContext({ reducedMotion: "reduce", serviceWorkers: "block" });
  await guardLocalRequests(reducedMotion, base);
  const reducedPage = await reducedMotion.newPage();
  await reducedPage.goto(base);
  await reducedPage.locator(".theme-toggle:not(:disabled)").waitFor();
  const reducedTrigger = reducedPage.locator("[data-site-menu-trigger]");
  await reducedTrigger.click();
  const reducedPanel = reducedPage.locator("[data-site-menu-overlay]");
  await reducedPage.getByRole("navigation", { name: "All site navigation" }).waitFor();
  assert.equal(await reducedPanel.evaluate((node) => node.getAnimations().length), 0);
  await reducedPage.keyboard.press("Escape");
  assert.equal(await reducedTrigger.evaluate((node) => node.parentElement.open), false);
  await reducedMotion.close();

  const noScript = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await guardLocalRequests(noScript, base);
  const pageWithoutScripts = await noScript.newPage();
  await pageWithoutScripts.goto(base);
  await pageWithoutScripts.locator("header [data-site-menu-trigger]").click();
  const nativeMenu = pageWithoutScripts.getByRole("navigation", { name: "All site navigation" });
  assert.equal(await nativeMenu.isVisible(), true);
  assert.equal(await nativeMenu.getByRole("link", { name: "Open the full search page" }).getAttribute("href"), "/search");
  await noScript.close();
} finally { await browser.close(); }
console.log("PASS continuous search backdrop, no reflow or click-through, keyboard and touch access, and ad-free search fallback");
