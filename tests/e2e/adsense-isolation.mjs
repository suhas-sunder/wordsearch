import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const base = new URL(process.env.BASE_URL ?? "http://127.0.0.1:3000").origin;
const approved = "https://www.ilovewordsearch.com";
const approvedBuild = process.env.EXPECT_ADSENSE_ENABLED === "on";
const loader = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
const simulatedCreative = "https://googleads.g.doubleclick.net/pagead/local-fixture";
const routes = ["/", "/word-searches/animals/dog-word-search", "/privacy", "/search"];
const viewport = { width: 1280, height: 900 };
const browser = await chromium.launch();
const results = [];

// The fixture models the provider's consent decision. Real CMP/account settings are not exercised.
function mockedProvider(allowAds) {
  return `(() => {
    const pending = Array.isArray(window.adsbygoogle) ? window.adsbygoogle : [];
    const queue = window.adsbygoogle = [];
    let attempted = false;
    queue.push = function (...units) {
      const count = Array.prototype.push.apply(this, units);
      window.__mockProviderUnits = count;
      if (${allowAds} && units.length && !attempted) {
        attempted = true;
        fetch(${JSON.stringify(simulatedCreative)}).catch(() => {});
      }
      return count;
    };
    queue.push(...pending);
    window.__mockProviderReady = true;
  })();`;
}

async function validate(origin, { local = false, javaScriptEnabled = true, accepted = false, navigate = true } = {}) {
  const context = await browser.newContext({ viewport, javaScriptEnabled, serviceWorkers: "block" });
  const requests = await guardLocalRequests(context, base, {
    ...(local ? {} : { replayOrigin: origin }),
    adScript: mockedProvider(accepted)
  });
  const page = await context.newPage();
  const expected = approvedBuild && origin === approved && javaScriptEnabled;
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    const response = await page.goto(`${origin}/`, { waitUntil: "networkidle" });
    assert.equal(response.status(), 200);
    const source = await response.text();
    assert.doesNotMatch(source, /<ins[^>]*adsbygoogle|<(?:link|script)[^>]+(?:googlesyndication|doubleclick|fundingchoices|googleadservices)/i);
    assert.match(source, /data-ad-mode="placeholder"/);
    if (javaScriptEnabled) await page.locator(".theme-toggle:not(:disabled)").waitFor();

    if (expected) {
      await page.waitForFunction(() => window.__mockProviderReady && window.__mockProviderUnits > 0);
      assert.equal(await page.locator("head script[data-ilws-adsense-loader]").count(), 1);
      assert.equal(await page.locator("ins.adsbygoogle[data-ad-client]").count(), 4);
      assert.deepEqual(requests, accepted ? [loader, simulatedCreative] : [loader]);
    } else {
      assert.equal(await page.locator("script[data-ilws-adsense-loader], ins.adsbygoogle").count(), 0);
      assert.equal(await page.locator('[data-ad-mode="placeholder"]').count(), 6);
      assert.deepEqual(requests, []);
    }

    if (navigate && javaScriptEnabled) {
      const before = requests.length;
      await page.locator('.site-header nav[aria-label="Primary navigation"] a[href="/free-printable-word-searches"]').click();
      await page.waitForURL(`${origin}/free-printable-word-searches`);
      await page.waitForLoadState("networkidle");
      assert.equal(requests.length, before, "link navigation must not install another provider loader");
      if (!expected) assert.equal(await page.locator("script[data-ilws-adsense-loader], ins.adsbygoogle").count(), 0);
      await page.locator('footer a[href="/privacy"]').click();
      await page.waitForURL(`${origin}/privacy`);
      await page.waitForLoadState("networkidle");
      assert.equal(await page.locator("[data-ad-placement], script[data-ilws-adsense-loader], ins.adsbygoogle").count(), 0);
      assert.equal(requests.length, before, "the ad-free document attempted a provider request");
    }

    if (local) {
      for (const path of routes.slice(1)) {
        await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
        assert.equal(await page.locator("script[data-ilws-adsense-loader], ins.adsbygoogle").count(), 0);
      }
      assert.deepEqual(requests, []);
    }
    assert.deepEqual(errors, []);
    results.push({ origin, javaScriptEnabled, approvedProductionBuild: approvedBuild, mockedConsent: accepted, requests });
  } finally {
    await context.close();
  }
}

try {
  await validate(base, { local: true });
  for (const origin of [
    "http://localhost:3000", "http://[::1]:3000", "http://www.ilovewordsearch.com",
    "https://ilovewordsearch.com", "https://main--ilovewordsearch.netlify.app",
    "https://deploy-preview-131--ilovewordsearch.netlify.app",
    "https://6b1c80365ee56b543cc4fb15--ilovewordsearch.netlify.app",
    "https://staging.ilovewordsearch.com", "https://www.ilovewordsearch.com.example.test"
  ]) await validate(origin);
  await validate(approved, { accepted: false });
  await validate(approved, { accepted: true });
  await validate(approved, { javaScriptEnabled: false });
} finally {
  await browser.close();
  if (process.env.AD_ISOLATION_OUTPUT) {
    await writeFile(process.env.AD_ISOLATION_OUTPUT, JSON.stringify(results, null, 2) + "\n");
  }
}
console.log(`PASS ${results.length} local and replay fixtures, reviewed production context ${approvedBuild ? "on" : "off"}, zero real advertising requests`);
