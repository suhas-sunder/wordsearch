import { chromium } from "playwright";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const baseUrl = process.env.BASE_URL ?? "http://localhost:3231";
const foodCategory = "/categories/food-and-drink-word-searches";
const browser = await chromium.launch({ headless: true });
const failures = [];

async function checkCategoryIcons(locator, surface, viewportWidth) {
  const categories = await locator.evaluateAll((links) => links.map((link) => ({
    hrefSlug: link.getAttribute("href")?.split("/").filter(Boolean).at(-1),
    iconSlug: link.querySelector("svg[data-category-icon]")?.getAttribute("data-category-icon")
  })));
  for (const category of categories) {
    if (!category.hrefSlug || category.iconSlug !== category.hrefSlug) {
      failures.push(`${viewportWidth}px ${surface} category ${category.hrefSlug ?? "(missing href)"} has icon ${category.iconSlug ?? "(missing icon)"}`);
    }
  }
  if (!categories.length) failures.push(`${viewportWidth}px ${surface} has no category links to check`);
}

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    await guardLocalRequests(page.context(), baseUrl);
    const runtimeErrors = [];
    page.on("pageerror", (error) => runtimeErrors.push(error.message));

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await checkCategoryIcons(page.locator('.discovery-card[href^="/categories/"]'), "homepage", viewport.width);
    for (const expected of [
      ["animals/dog-word-search", "dog"], ["animals/wild-cats-word-search", "cat"],
      ["science/biology-word-search", "microscope"], ["geography/world-capitals-word-search", "globe"],
      ["history/ancient-egypt-word-search", "landmark"], ["travel/road-trip-word-search", "car"],
      ["music/musical-instruments-word-search", "music"], ["books-and-reading/reading-word-search", "book-open"],
      ["art/painting-word-search", "palette"], ["math/fractions-word-search", "calculator"], ["sports/swimming-word-search", "waves"]
    ]) {
      const [slug, icon] = expected;
      if (await page.locator('.discovery-card[href="/word-searches/' + slug + '"] svg.lucide-' + icon).count() !== 1) {
        failures.push(`${viewport.width}px featured puzzle ${slug} is missing ${icon}`);
      }
    }
    for (const selector of [".hero-choice-panel a", ".audience-grid a", ".tool-grid a", ".footer-nav-link"]) {
      if ((await page.locator(selector).evaluateAll((links) => links.filter((link) => link.querySelectorAll("svg[data-site-icon]").length !== 1).length)).length) {
        failures.push(`${viewport.width}px missing or duplicate icons in ${selector}`);
      }
    }
    const categoryCards = page.locator(`.discovery-card[href="${foodCategory}"]`);
    if (await categoryCards.locator(`svg[data-category-icon="food-and-drink-word-searches"]`).count() !== 1) {
      failures.push(`${viewport.width}px homepage food category card is missing its semantic icon`);
    }

    await page.goto(`${baseUrl}/categories`, { waitUntil: "networkidle" });
    await checkCategoryIcons(page.locator('.link-grid a[href^="/categories/"]'), "category index", viewport.width);
    const categoryGrid = page.locator(`.link-grid a[href="${foodCategory}"]`);
    if (await categoryGrid.locator(`svg[data-category-icon="food-and-drink-word-searches"]`).count() !== 1) {
      failures.push(`${viewport.width}px category grid food link is missing its semantic icon`);
    }

    await page.goto(baseUrl, { waitUntil: "networkidle" });
    const search = page.getByRole("combobox", { name: "Search puzzles and categories" });
    await search.fill("food");
    const suggestion = page.locator(`.search-suggestions a[href="${foodCategory}"]`);
    await suggestion.waitFor({ timeout: 10000 });
    if (await suggestion.locator(`svg[data-category-icon="food-and-drink-word-searches"]`).count() !== 1) {
      failures.push(`${viewport.width}px food category search suggestion is missing its semantic icon`);
    }

    await page.goto(`${baseUrl}/search?q=food`, { waitUntil: "networkidle" });
    const result = page.locator(`.search-result-list a[href="${foodCategory}"]`);
    await result.waitFor({ timeout: 10000 });
    if (await result.locator(`svg[data-category-icon="food-and-drink-word-searches"]`).count() !== 1) {
      failures.push(`${viewport.width}px food category search result is missing its semantic icon`);
    }

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) failures.push(`${viewport.width}px search surface has horizontal overflow`);
    if (runtimeErrors.length) failures.push(`${viewport.width}px runtime errors: ${runtimeErrors.join("; ")}`);
    await page.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log("All published category cards have matching icons; food category icons appear in live search suggestions and results at desktop and mobile widths.");
