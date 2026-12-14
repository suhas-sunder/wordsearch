import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { guardLocalRequests } from "./local-browser-guard.mjs";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3401";
const output = process.env.SPECIALTY_VERIFY_DIR;
const directory = "/specialty-word-search-generators";
const formats = [
  ["standard", "latin"], ["hidden-message", "latin"], ["morse-code", "morse"],
  ["hexadecimal", "hex"], ["braille", "braille"], ["binary", "binary"],
  ["greek-alphabet", "greek"], ["japanese-kana", "kana"], ["emoji", "emoji"],
  ["spanish", "spanish"], ["french", "french"]
];
const unavailable = ["asl-fingerspelling", "semaphore", "roman-numeral"];
const blockedPdf = new Set(["braille", "binary", "greek", "kana", "emoji"]);
const browser = await chromium.launch();
const results = [];
if (output) await mkdir(output, { recursive: true });

try {
  const landing = await browser.newContext({ serviceWorkers: "block" });
  const landingAds = await guardLocalRequests(landing, base);
  const start = await landing.newPage();
  await start.goto(base);
  await start.locator("[data-site-menu-trigger]").click();
  await start.getByRole("navigation", { name: "All site navigation" }).getByRole("link", { name: "Generators", exact: true }).click();
  await start.waitForURL("**" + directory);
  assert.equal(await start.getByRole("heading", { level: 1 }).innerText(), "Word search generators");
  assert.equal(await start.locator(".builder-surface").count(), 0);
  assert.equal(await start.getByRole("link", { name: "Open the standard generator" }).getAttribute("href"), "/word-search-generator");
  for (const slug of unavailable) {
    const response = await start.goto(base + "/specialty/" + slug + "-word-search-generator");
    assert.equal(response.status(), 200);
    assert.match((await start.locator('meta[name="robots"]').getAttribute("content")), /noindex/);
    await start.getByRole("note", { name: "Format readiness" }).getByText("Format not available yet").waitFor();
    assert.equal(await start.locator(".builder-surface,[data-builder-loading-shell]").count(), 0);
  }
  const legacy = Buffer.from(JSON.stringify({ title: "Saved text labels", wordsText: "CAT\nDOG", seed: "legacy-format-replay", alphabetPack: "asl" })).toString("base64url");
  await start.goto(`${base}/word-search-generator?state=${legacy}`);
  await start.locator(".builder-format-notice").getByText(/ASL text labels/).waitFor();
  const replayed = await start.locator(".builder-preview .puzzle-token").allTextContents();
  assert(replayed.some((token) => token.startsWith("ASL-")));
  const library = start.locator(".local-puzzle-library");
  await library.locator("summary").click();
  await library.getByLabel("Saved puzzle name").fill("Legacy format");
  await library.getByRole("button", { name: "Save puzzle on this device" }).click();
  await library.getByText("Puzzle saved on this device.").waitFor();
  await start.getByRole("button", { name: "Start a new A–Z puzzle", exact: true }).click();
  assert.equal(new URL(start.url()).searchParams.has("state"), false);
  assert.equal(await start.locator(".builder-format-notice").count(), 0);
  start.once("dialog", (dialog) => dialog.accept());
  await library.getByRole("button", { name: "Open saved puzzle Legacy format" }).click();
  await start.locator(".builder-format-notice").getByText(/ASL text labels/).waitFor();
  await start.locator(".builder-preview .puzzle-token").first().waitFor();
  assert.deepEqual(await start.locator(".builder-preview .puzzle-token").allTextContents(), replayed);
  await start.getByRole("textbox", { name: "Words and clues", exact: true }).fill("CAT\nΓΕΙΑ\nDOG");
  await start.locator(".builder-input-notice").getByText(/no matching grid cell/).waitFor();
  const hidden = Buffer.from(JSON.stringify({ title: "Old hidden message", wordsText: "CAT\nDOG", seed: "legacy-hidden-message", hiddenMessage: "WELL DONE" })).toString("base64url");
  await start.goto(`${base}/word-search-generator?state=${hidden}`);
  await start.locator(".builder-format-notice").getByText("Hidden-message puzzle.").waitFor();
  await start.getByRole("button", { name: "Start a new A–Z puzzle", exact: true }).click();
  assert.equal(await start.locator(".builder-format-notice").count(), 0);
  assert.equal(new URL(start.url()).searchParams.has("state"), false);
  assert.deepEqual(landingAds, []);
  await landing.close();

  for (const [index, [slug, pack]] of formats.entries()) {
    const context = await browser.newContext({
      viewport: { width: index % 2 ? 390 : 1440, height: 950 },
      colorScheme: index % 2 ? "dark" : "light",
      serviceWorkers: "block"
    });
    const ads = await guardLocalRequests(context, base);
    await context.addInitScript(() => { window.print = () => { window.printCalls = (window.printCalls ?? 0) + 1; }; });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const path = slug === "standard" ? "/word-search-generator" : "/specialty/" + slug + "-word-search-generator";
    try {
      await page.goto(base + path);
      const preview = page.locator(".builder-preview");
      const grid = preview.locator(".preview-paper-single .puzzle-token");
      await grid.first().waitFor();
      if (slug !== "standard") {
        const format = page.getByRole("note", { name: "Format readiness" });
        assert((await format.locator("code").innerText()).trim(), "the format example appears with its introduction");
        assert(await format.evaluate((note) => Boolean(note.compareDocumentPosition(document.querySelector(".builder-controls")) & Node.DOCUMENT_POSITION_FOLLOWING)), "format guidance precedes the builder controls");
      }
      const tokens = await grid.allTextContents();
      assert(tokens.length > 0);
      const href = await preview.getByRole("link", { name: "Play", exact: true }).getAttribute("href");
      const encoded = href.split("/").at(-1);
      const state = JSON.parse(Buffer.from(encoded, "base64url").toString());
      assert.equal(state.alphabetPack, pack);
      if (slug === "hidden-message") assert.equal(state.hiddenMessage, "GREAT JOB");
      if (pack === "binary") {
        assert.equal(await grid.evaluateAll(nodes => nodes.filter(node => node.getBBox().width > Number(node.previousElementSibling.getAttribute("width")) - 1).length), 0);
      }

      await preview.getByRole("button", { name: "Show Answers", exact: true }).click();
      await preview.locator(".print-answer-sheet").waitFor();
      assert.deepEqual(await grid.allTextContents(), tokens);
      assert(await preview.locator(".print-answer-sheet .puzzle-svg line").count() > 0);
      await preview.getByRole("button", { name: "Hide Answers", exact: true }).click();

      await preview.getByRole("button", { name: "Print this puzzle", exact: true }).click();
      const print = page.getByRole("dialog", { name: "Print puzzle" });
      await print.getByLabel("Answer key page").check();
      await print.getByLabel("QR code").uncheck();
      await page.waitForFunction(() => [...document.querySelectorAll(".utility-print-portal [data-fit-state]")].every(node => node.dataset.fitState === "ready"));
      assert.equal(await page.locator(".utility-print-portal .print-sheet").count(), 2);
      await print.getByRole("button", { name: "Open print dialog" }).click();
      await page.waitForFunction(() => window.printCalls === 1);

      await preview.getByRole("button", { name: "Download PDF", exact: true }).click();
      const pdfDialog = page.getByRole("dialog", { name: "Download PDF" });
      let pdfOutcome = "two pages";
      if (blockedPdf.has(pack)) {
        assert(await pdfDialog.getByText(/cannot show these symbols|wide binary cells/i).isVisible());
        await pdfDialog.getByRole("button", { name: "Download PDF", exact: true }).click();
        const alert = pdfDialog.getByRole("alert");
        await alert.waitFor();
        pdfOutcome = (await alert.innerText()).trim();
      } else {
        const pending = page.waitForEvent("download");
        await pdfDialog.getByRole("button", { name: "Download PDF", exact: true }).click();
        const pdf = getDocument({ data: new Uint8Array(await readFile(await (await pending).path())), useSystemFonts: true });
        assert.equal((await pdf.promise).numPages, 2);
        await pdf.destroy();
      }
      if (await pdfDialog.isVisible()) await page.keyboard.press("Escape");

      const exported = {};
      for (const name of ["SVG grid", "PNG grid", "Grid text", "HTML worksheet"]) {
        const pending = page.waitForEvent("download", { timeout: 12000 });
        await preview.getByRole("button", { name, exact: true }).click();
        const file = await pending;
        const payload = await readFile(await file.path());
        exported[name] = payload.length;
        assert(payload.length > 20);
        if (name === "SVG grid") assert.match(payload.toString(), /<svg/);
        if (name === "PNG grid") assert.equal(payload.subarray(1, 4).toString(), "PNG");
        if (name === "Grid text") assert.deepEqual(payload.toString().trimEnd().split(/\n|\t/), tokens);
        if (name === "HTML worksheet") assert.doesNotMatch(payload.toString(), /<script\b/i);
      }

      await preview.getByRole("button", { name: "Share", exact: true }).click();
      const share = page.getByRole("dialog", { name: "Share this puzzle" });
      const shareState = new URL(await share.getByLabel("Share URL").inputValue()).pathname.split("/").at(-1);
      assert.deepEqual(JSON.parse(Buffer.from(shareState, "base64url").toString()), state);
      await share.getByRole("img", { name: "QR code for the puzzle play link" }).waitFor();
      await page.keyboard.press("Escape");
      if (output) await page.screenshot({ path: output + "/" + slug + ".png", fullPage: true });

      if (slug !== "standard") {
        await preview.getByRole("link", { name: "Open in maker to save" }).click();
        await page.waitForURL("**/word-search-generator?state=*");
        await page.locator(".builder-preview .puzzle-token").first().waitFor();
        assert.deepEqual(await page.locator(".builder-preview .puzzle-token").allTextContents(), tokens);
      }
      await page.goto(base + href);
      await page.getByRole("button", { name: "Begin puzzle", exact: true }).click();
      const solver = page.locator("[data-solver-cell] > span");
      assert.deepEqual(await solver.allTextContents(), tokens);
      if (pack === "binary") assert.equal(await solver.evaluateAll(nodes => nodes.filter(node => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return range.getBoundingClientRect().width >= node.parentElement.getBoundingClientRect().width - 1;
      }).length), 0);
      assert.deepEqual(errors, []);
      assert.deepEqual(ads, []);
      results.push({ slug, pack, tokenCount: tokens.length, pdfOutcome, exported });
      console.log(slug, pack, pdfOutcome, exported);
    } finally { await context.close(); }
  }
} finally {
  await browser.close();
  if (output) await writeFile(output + "/results.json", JSON.stringify(results, null, 2) + "\n");
}
console.log("PASS directory, three unavailable routes and output flows for eleven usable generators");
