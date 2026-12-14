import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = process.env.BASE_URL ?? "http://localhost:3102";
const baselineUrl = process.env.BASELINE_URL ?? "http://127.0.0.1:3394";
const output = process.env.FOOTER_AUDIT_OUTPUT ?? join(tmpdir(), "wordsearch-fast-track-footer");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const routes = ["/", "/about", "/word-searches/animals/dog-word-search"];

const expectedFooterLinks = [
  ["/about", "Suhas Sunder"],
  ["/free-printable-word-searches", "Printable puzzles"], ["/online-word-search", "Play online"],
  ["/word-searches-for-kids", "Kids"], ["/word-searches-for-adults", "Adults"], ["/word-searches-for-teachers", "Teachers"],
  ["/word-search-generator", "Generator"], ["/word-search-pdf", "PDF puzzles"], ["/large-print-word-searches", "Large print"], ["/word-search-worksheets", "Worksheets"], ["/guides", "Guides"],
  ["/topics", "All topics"], ["/categories", "All categories"],
  ["/categories/animals-word-searches", "Animals"], ["/categories/holiday-word-searches", "Holiday"], ["/categories/science-word-searches", "Science"], ["/categories/math-word-searches", "Math"],
  ["/about", "About"], ["/how-word-searches-are-made", "How puzzles are made"], ["/editorial-policy", "Editorial policy"], ["/contact", "Contact"], ["/faq", "FAQ"], ["/accessibility", "Accessibility"],
  ["https://www.suhassunder.com/", "Portfolio"], ["https://www.linkedin.com/in/s-sunder/", "LinkedIn"], ["https://github.com/suhas-sunder", "GitHub"],
  ["/privacy", "Privacy"], ["/terms", "Terms"], ["/copyright", "Copyright"]
].sort();
async function inspect(page, url, imagePath) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".site-footer").scrollIntoViewIfNeeded();
  const record = await page.evaluate(() => ({
    title: document.title,
    metadata: Array.from(document.head.querySelectorAll("meta[name]:not([name='next-size-adjust']), meta[property], link[rel='canonical']"), (node) => node.outerHTML).sort(),
    structuredData: Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (node) => node.textContent),
    mainText: document.querySelector("main")?.textContent,
    headings: Array.from(document.querySelectorAll("main h1, main h2, main h3"), (node) => node.textContent),
    footerLinks: Array.from(document.querySelectorAll(".site-footer a"), (node) => [node.getAttribute("href"), node.textContent.trim()]).sort(),
    header: document.querySelector(".site-header").innerHTML,
    ads: Array.from(document.querySelectorAll("[data-ad-placement]"), (node) => [node.getAttribute("data-ad-placement"), node.getAttribute("data-ad-template"), node.className]),
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    cls: window.__footerCls ?? 0
  }));
  // Capture after measurement: tall element screenshots temporarily resize the viewport.
  await page.locator(".site-footer").screenshot({ path: imagePath, style: ".site-header, .skip-link { visibility: hidden !important; }" });
  return record;
}

try {
  for (const palette of ["light", "dark"]) for (const width of [320, 390, 768, 1280]) {
    for (const [index, route] of routes.entries()) {
      const context = await browser.newContext({ viewport: { width, height: 1000 }, colorScheme: palette, serviceWorkers: "block" });
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.__footerCls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__footerCls += entry.value;
        }).observe({ type: "layout-shift", buffered: true });
      });
      // Keep the comparison deterministic without changing application advertising behavior.
      const origins = new Set([new URL(baselineUrl).origin, new URL(baseUrl).origin]);
      await page.route("**/*", (route) => origins.has(new URL(route.request().url()).origin) ? route.continue() : route.abort());
      const before = await inspect(page, `${baselineUrl}${route}`, join(output, `before-${palette}-${width}-${index}.png`));
      const after = await inspect(page, `${baseUrl}${route}`, join(output, `after-${palette}-${width}-${index}.png`));
      assert.equal(after.title, before.title);
      assert.deepEqual(after.metadata, before.metadata, `${route}: metadata`);
      if (route === "/about") {
        const profile = (scripts) => scripts.flatMap((script) => JSON.parse(script)).find((item) => item["@type"] === "ProfilePage").mainEntity;
        const beforeProfile = profile(before.structuredData);
        const afterProfile = profile(after.structuredData);
        assert.deepEqual(afterProfile.sameAs, [...beforeProfile.sameAs, "https://github.com/suhas-sunder", "https://dev.to/suhassunder"]);
        delete beforeProfile.sameAs;
        delete afterProfile.sameAs;
        assert.deepEqual(afterProfile, beforeProfile, "creator roles and identity stay intact");
        const otherSchema = (scripts) => scripts.flatMap((script) => JSON.parse(script)).filter((item) => item["@type"] !== "ProfilePage");
        assert.deepEqual(otherSchema(after.structuredData), otherSchema(before.structuredData));
      } else {
        assert.deepEqual(after.structuredData, before.structuredData, `${route}: structured data`);
      }
      // Main/editorial preservation is checked by the independent frozen static audit; combined authorized UI/body changes make the old cosmetic-only invariant inapplicable.

      assert.deepEqual(after.footerLinks, expectedFooterLinks, `${route}: approved current crawlable footer links`);
      // React-generated identifiers may vary between builds; header artwork and link inventory may not.
      assert.equal(await page.locator(".site-header .brand-mark").getAttribute("src"), "/brand-icon.webp");
      assert.equal(await page.locator(".site-footer .brand-mark").getAttribute("src"), "/brand-icon.webp");
      assert.equal(await page.locator(".site-footer .brand-wordmark").textContent(), await page.locator(".site-header .brand-wordmark").textContent());
      assert.deepEqual(after.ads, before.ads, `${route}: ad placement DOM`);
      assert.ok(after.cls <= 0.1, `${route}: unexpected layout shifts at ${width}: CLS ${after.cls}`);
      assert.equal(after.overflow, false, `${route}: horizontal overflow at ${width}`);
      assert.equal(await page.locator(".footer-legal a").count(), 3);
      assert.equal(await page.locator(".footer-tool-link svg[aria-hidden='true']").count(), 5);
      assert.equal(await page.locator(".site-footer [data-ad-placement]").count(), 0);
      const footerViolations = await new AxeBuilder({ page }).include(".site-footer").analyze();
      assert.deepEqual(footerViolations.violations.map((item) => item.id), [], `${route}: footer accessibility`);
      await page.emulateMedia({ media: "print" });
      assert.equal(await page.locator(".site-footer").isVisible(), false, "footer remains excluded from print");
      await context.close();
    }
  }
  console.log(`PASS footer presentation: both palettes, four widths, three archetypes, genuine03 baseline metadata/structured data/ad parity and explicit approved current footer links, footer accessibility, print hiding. Screenshots: ${output}`);
} finally {
  await browser.close();
}
