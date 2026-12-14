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
      const header = document.querySelector(".site-header").getBoundingClientRect();
      const form = finder.querySelector(".search-control").getBoundingClientRect();
      const scrim = document.querySelector("[data-site-menu-scrim]");
      return {
        overflow: document.documentElement.scrollWidth > innerWidth,
        withinViewport: rect.x >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight,
        nearHeader: Math.abs(rect.top - header.bottom - 8) < 1,
        aligned: Math.abs(rect.left - shell.left) < 1 && Math.abs(rect.right - shell.right) < 1,
        fullSearchRow: Math.abs((form.left - rect.left) - (rect.right - form.right)) <= 18,
        opaquePanel: getComputedStyle(finder).opacity === "1" && getComputedStyle(finder).backgroundColor.startsWith("rgb("),
        opaqueScrim: getComputedStyle(scrim).color.startsWith("rgb("),
        scrimTransparentToInput: getComputedStyle(scrim).pointerEvents === "none",
        onlyHeaderCutout: scrim.querySelector("mask path").getAttribute("d").split("M").length === 2,
        scrollable: getComputedStyle(finder).overflowY === "auto"
      };
    });
    assert.deepEqual(layout, { overflow: false, withinViewport: true, nearHeader: true, aligned: true, fullSearchRow: true, opaquePanel: true, opaqueScrim: true, scrimTransparentToInput: true, onlyHeaderCutout: true, scrollable: true }, `finder geometry at ${width}px`);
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

  const safeAd = await browser.newContext({ viewport: { width: 390, height: 900 }, hasTouch: true, serviceWorkers: "block" });
  await guardLocalRequests(safeAd, base);
  const page = await safeAd.newPage();
  await page.goto(base, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    document.body.dataset.adClicks = "0";
    const simulatedAd = document.createElement("button");
    simulatedAd.textContent = "Simulated creative";
    simulatedAd.onclick = () => { document.body.dataset.adClicks = "1"; };
    const banner = document.querySelector('[data-ad-placement="top-banner"]');
    const unit = document.createElement("ins");
    unit.className = "adsbygoogle";
    unit.dataset.adStatus = "filled";
    unit.append(simulatedAd);
    banner.append(unit);
    const button = document.createElement("button");
    button.id = "background-fixture";
    button.style.cssText = "position:fixed;bottom:0;left:0;width:10px;height:24px;z-index:2;";
    button.onclick = () => { document.body.dataset.backgroundClicks = "1"; };
    document.body.append(button);
  });
  await page.locator("header [data-site-menu-trigger]").click();
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor();
  const box = await page.getByText("Simulated creative").boundingBox();
  await page.waitForFunction(() => {
    const banner = document.querySelector('[data-ad-placement="top-banner"]');
    const panel = document.getElementById("site-menu-panel");
    const scrim = document.querySelector("[data-site-menu-scrim]");
    return banner.inert && panel.getBoundingClientRect().top >= banner.getBoundingClientRect().bottom + 15
      && scrim.querySelector("mask path").getAttribute("d").split("M").length > 2;
  });
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  assert.equal(await page.locator("body").getAttribute("data-ad-clicks"), "0", "dismissal over a simulated creative never activates it");
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor({ state: "hidden" });
  await page.locator("header [data-site-menu-trigger]").click();
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor();
  await page.locator("ins.adsbygoogle").evaluate((unit) => { unit.dataset.adStatus = "unfilled"; });
  await page.waitForFunction(() => Math.abs(document.getElementById("site-menu-panel").getBoundingClientRect().top - document.querySelector("header.site-header").getBoundingClientRect().bottom - 8) < 1);
  await page.locator("ins.adsbygoogle").evaluate((unit) => { delete unit.dataset.adStatus; });
  await page.waitForFunction(() => document.getElementById("site-menu-panel").getBoundingClientRect().top >= document.querySelector('[data-ad-placement="top-banner"]').getBoundingClientRect().bottom + 15);
  const backgroundBox = await page.locator("#background-fixture").boundingBox();
  await page.touchscreen.tap(backgroundBox.x + 2, backgroundBox.y + 2);
  await page.getByRole("navigation", { name: "All site navigation" }).waitFor({ state: "hidden" });
  assert.equal(await page.locator("body").getAttribute("data-background-clicks"), null, "the dismissal click must not activate a page control");
  assert.equal(await page.locator("header [data-site-menu-trigger]").evaluate(trigger => document.activeElement === trigger), true);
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
