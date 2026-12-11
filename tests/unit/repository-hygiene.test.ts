import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { describe, expect, test } from "vitest";

/**
 * A lightweight guard against committing raw proprietary analytics exports, credentials
 * or private reports. This repository is public: a push is a publication.
 *
 * It deliberately does not forbid aggregate figures quoted in prose. Release records on
 * main already publish exact click and impression counts with the owner's knowledge.
 * What it forbids is machine-readable provider data and anything secret-shaped.
 */

const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  .split("\0")
  .filter(Boolean);

const TEXT = /\.(csv|tsv|json|jsonl|ndjson|md|txt|ts|tsx|mjs|js|yml|yaml|env|toml)$/i;
const ALLOW_PATHS = new Set(["tests/unit/repository-hygiene.test.ts"]);

function readable(file: string) {
  try {
    if (statSync(file).size > 4 * 1024 * 1024) return null;
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

describe("repository hygiene", () => {
  test("no provider analytics export file names", () => {
    // Search Console, Bing Webmaster, AdSense and Analytics export naming, in any folder.
    const pattern = /(^|\/)(gsc|bing|adsense|ga4|search-console|searchconsole|webmaster)[-_][^/]*\.(csv|tsv|json|jsonl|ndjson)$/i;
    const offenders = tracked.filter((file) => pattern.test(file));
    expect(offenders, `Provider exports belong in ~/.config/pwa-private, not in a public repository: ${offenders.join(", ")}`).toEqual([]);
  });

  test("no machine-readable rows of provider performance data", () => {
    // The shape that matters: a delimited file whose header carries two or more provider
    // performance metrics. Catches a renamed export that slipped past the name check.
    const metrics = ["clicks", "impressions", "ctr", "average_position", "avg_position", "average position", "position"];
    const offenders: string[] = [];
    for (const file of tracked) {
      if (ALLOW_PATHS.has(file)) continue;
      if (!/\.(csv|tsv)$/i.test(file)) continue;
      const text = readable(file);
      if (!text) continue;
      const header = text.split(/\r?\n/).find((line) => line.trim() && !line.startsWith("#"));
      if (!header) continue;
      const columns = header.toLowerCase().split(/[,\t]/).map((value) => value.trim().replace(/^"|"$/g, ""));
      const hits = metrics.filter((metric) => columns.includes(metric));
      if (hits.length >= 2) offenders.push(`${file} (${hits.join(", ")})`);
    }
    expect(offenders, `Keep provider rows private and quote aggregates in prose instead: ${offenders.join("; ")}`).toEqual([]);
  });

  test("no credentials or private keys", () => {
    const secrets: Array<[RegExp, string]> = [
      [/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/, "private key block"],
      [/\bya29\.[\w-]{20,}/, "Google OAuth access token"],
      [/\b1\/\/[\w-]{30,}/, "Google OAuth refresh token"],
      [/\bAIza[\w-]{35}\b/, "Google API key"],
      [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, "GitHub token"],
      [/"client_secret"\s*:\s*"[^"]{8,}"/, "OAuth client secret"],
      [/"refresh_token"\s*:\s*"[^"]{20,}"/, "stored refresh token"],
      [/\bnfp_[A-Za-z0-9]{30,}\b/, "Netlify personal access token"]
    ];
    const offenders: string[] = [];
    for (const file of tracked) {
      if (ALLOW_PATHS.has(file)) continue;
      if (!TEXT.test(file)) continue;
      const text = readable(file);
      if (!text) continue;
      for (const [pattern, label] of secrets) if (pattern.test(text)) offenders.push(`${file}: ${label}`);
    }
    expect(offenders, `Credentials must never be committed: ${offenders.join("; ")}`).toEqual([]);
  });

  test("no private report or secret-store files", () => {
    const pattern = /(^|\/)(pwa-private|\.config\/pwa-private)\//;
    const names = /(^|\/)(api-key|api_key|token|tokens|credentials|secrets|desktop-client|consent)\.(json|txt|key|pem)$/i;
    const offenders = tracked.filter((file) => pattern.test(file) || names.test(file));
    expect(offenders, `Private state stays outside the repository: ${offenders.join(", ")}`).toEqual([]);
  });
});
