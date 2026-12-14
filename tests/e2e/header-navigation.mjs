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
    await trigger.focus();
    await page.keyboard.press("Enter");
    await panel.waitFor();
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "combobox");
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
      const form = finder.querySelector(".search-control").getBoundingClientRect();
      const scrim = document.querySelector("[data-site-menu-scrim]");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        withinViewport: rect.x >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight,
        overlap: [...document.querySelectorAll("[data-ad-placement]")].some((ad) => {
          const box = ad.getBoundingClientRect();
          return box.width && box.height && box.top < rect.bottom && box.bottom > rect.top && box.left < rect.right && box.right > rect.left;
        }),
        adsInert: [...document.querySelectorAll("[data-ad-placement]")].every((ad) => ad.inert),
        aligned: Math.abs(rect.left - shell.left) < 1 && Math.abs(rect.right - shell.right) < 1,
        fullSearchRow: Math.abs((form.left - rect.left) - (rect.right - form.right)) <= 18,
        opaquePanel: getComputedStyle(finder).opacity === "1" && getComputedStyle(finder).backgroundColor.startsWith("rgb("),
        scrimTransparentToInput: getComputedStyle(scrim).pointerEvents === "none",
        scrimCutouts: scrim.querySelector("mask path").getAttribute("d").split("M").length > 2,
        scrollable: getComputedStyle(finder).overflowY === "auto"
      };
    });
    assert.deepEqual(layout, { overflow: false, withinViewport: true, overlap: false, adsInert: true, aligned: true, fullSearchRow: true, opaquePanel: true, scrimTransparentToInput: true, scrimCutouts: true, scrollable: true }, `finder protection at ${width}px`);
    const axe = await new AxeBuilder({ page }).include("header.site-header").analyze();
    assert.deepEqual(axe.violations.filter(({ impact }) => ["serious", "critical"].includes(impact)), []);
    if (process.env.NAV_VISUAL_OUTPUT) {
      await mkdir(process.env.NAV_VISUAL_OUTPUT, { recursive: true });
      await page.screenshot({ path: `${process.env.NAV_VISUAL_OUTPUT}/finder-${width}.png` });
    }

    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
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

  const safeAd = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
  await guardLocalRequests(safeAd, base);
  const page = await safeAd.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.body.dataset.adClicks = "0";
    const simulatedAd = document.createElement("button");
    simulatedAd.textContent = "Simulated creative";
    simulatedAd.onclick = () => { document.body.dataset.adClicks = "1"; };
    const banner = document.querySelector('[data-ad-placement="top-banner"]');
    banner.dataset.adStatus = "filled";
    banner.append(simulatedAd);
  });
  await page.locator("header [data-site-menu-trigger]").click();
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor();
  const box = await page.getByText("Simulated creative").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  assert.equal(await page.locator("body").getAttribute("data-ad-clicks"), "0", "dismissal over a simulated creative never activates it");
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor({ state: "hidden" });
  await safeAd.close();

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
console.log("PASS search-only finder, icons and retained links, no reflow/advertising overlap, keyboard, pointer, native disclosure and accessibility at seven widths");
