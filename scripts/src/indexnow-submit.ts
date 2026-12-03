/**
 * Notify Bing (and other IndexNow search engines) about Bekiut pages.
 *
 * Usage (run AFTER publishing, so the key file is live):
 *   pnpm --filter @workspace/scripts run indexnow                 # every URL in the live sitemaps
 *   pnpm --filter @workspace/scripts run indexnow -- <url> <url>  # only these URLs
 *   pnpm --filter @workspace/scripts run indexnow -- --dry-run    # list, don't submit
 *
 * The key is public by design: IndexNow verifies ownership by fetching
 * https://bekiut.com/<key>.txt, served from artifacts/chavrutai/public.
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "bekiut.com";
const BASE = `https://${HOST}`;
const ENDPOINT = "https://api.indexnow.org/indexnow";
const BATCH_SIZE = 10_000; // IndexNow per-request maximum

const publicDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../artifacts/chavrutai/public",
);

function findKey(): string {
  const matches = readdirSync(publicDir).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (matches.length !== 1) {
    throw new Error(`Expected exactly one IndexNow key file in ${publicDir}, found ${matches.length}`);
  }
  const key = matches[0].replace(/\.txt$/, "");
  if (readFileSync(path.join(publicDir, matches[0]), "utf8").trim() !== key) {
    throw new Error("IndexNow key file content must equal its file name");
  }
  return key;
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${url} returned HTTP ${res.status}`);
  return res.text();
}

function locs(xml: string): string[] {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
}

async function sitemapUrls(): Promise<string[]> {
  const index = await fetchText(`${BASE}/sitemap.xml`);
  const children = locs(index);
  const urls = new Set<string>();
  for (const child of children) {
    for (const url of locs(await fetchText(child))) urls.add(url);
  }
  return [...urls];
}

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== "--");
  const dryRun = args.includes("--dry-run");
  const explicit = args.filter((a) => !a.startsWith("--"));

  const key = findKey();
  const keyLocation = `${BASE}/${key}.txt`;

  if (!dryRun) {
    const live = (await fetchText(keyLocation)).trim();
    if (live !== key) throw new Error(`${keyLocation} is not serving the key yet — publish first`);
  }

  const urls = explicit.length ? explicit : await sitemapUrls();
  const foreign = urls.filter((u) => new URL(u).host !== HOST);
  if (foreign.length) throw new Error(`URLs must be on ${HOST}: ${foreign.slice(0, 3).join(", ")}`);

  console.log(`${urls.length} URLs to submit`);
  if (dryRun) {
    urls.slice(0, 10).forEach((u) => console.log(`  ${u}`));
    return;
  }

  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: HOST, key, keyLocation, urlList: batch }),
      signal: AbortSignal.timeout(60_000),
    });
    const body = await res.text();
    console.log(`Batch ${i / BATCH_SIZE + 1}: ${batch.length} URLs → HTTP ${res.status} ${body.slice(0, 200)}`);
    // 200 = received, 202 = received, key validation pending.
    if (res.status !== 200 && res.status !== 202) process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
