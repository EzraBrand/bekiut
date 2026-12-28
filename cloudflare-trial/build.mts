// Assembles cloudflare-trial/dist: the built app, the sitemaps, the texts, and
// one small file of crawler content for each Talmud page. The crawler content comes from the
// live site's own code (renderSeoEnhancement), so it is not written twice, and
// the Worker does not spend its 10 ms of CPU time on it.
import { cp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { renderSeoEnhancement } from "../artifacts/api-server/src/routes/seo";
import { sitemapRoutes } from "../artifacts/api-server/src/routes/sitemaps";
import { writeChapterFiles } from "./chapter-files.mts";
import { writeTalmudFiles } from "./talmud-files.mts";

const here = import.meta.dirname;
const dist = path.join(here, "dist");
const app = path.join(here, "../artifacts/chavrutai/dist/public");
const FREE_PLAN_FILE_LIMIT = 20_000;

if (process.env.NODE_ENV !== "production") {
  throw new Error("Set NODE_ENV=production, or the links will point to localhost.");
}

function renderSitemap(route: string): string {
  let body: unknown;
  const response: any = new Proxy({}, {
    get: (_target, name) => (value: unknown) => {
      if (name === "send" || name === "end") body = value;
      return response;
    },
  });
  sitemapRoutes[route]({ protocol: "https", get: () => "bekiut.com" } as any, response);
  if (typeof body !== "string" || !body.includes("<loc>")) throw new Error(`Sitemap is empty: ${route}`);
  return body;
}

await rm(dist, { recursive: true, force: true });
await cp(app, dist, { recursive: true });
await writeTalmudFiles(dist);
await writeChapterFiles(dist);

const talmudPaths = new Set<string>(["/", "/talmud"]);
for (const route of Object.keys(sitemapRoutes)) {
  const xml = renderSitemap(route);
  await writeFile(path.join(dist, route), xml);
  for (const [, location] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const { pathname } = new URL(location);
    const page = pathname.match(/^\/talmud\/([A-Za-z_]+)(\/\d+[ab])?$/);
    if (page) {
      talmudPaths.add(pathname).add(`/talmud/${page[1]}`);
    }
  }
}

let done = 0;
const incomplete: string[] = [];
for (const pathname of talmudPaths) {
  const { structuredData, bodyContent, shareDescription, complete } = await renderSeoEnhancement(pathname);
  if (!complete) incomplete.push(pathname);
  const file = path.join(dist, "seo-fragments", `${pathname === "/" ? "home" : pathname}.json`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify({ structuredData, bodyContent, shareDescription }));
  if (++done % 500 === 0) console.log(`Crawler pages: ${done}/${talmudPaths.size}`);
}
console.log(`Crawler pages: ${done}/${talmudPaths.size}; without a text excerpt: ${incomplete.length}`);
if (incomplete.length) console.log(incomplete.slice(0, 40).join(" "));
if (done < 5_000) throw new Error("Too few Talmud pages: check the sitemaps.");
// The excerpt manifest lists 642 known gaps (28-Dec-2026).
if (incomplete.length > 700) throw new Error("Too many Talmud pages have no text excerpt.");

// File names in /assets/ contain a hash, so browsers can keep them.
await writeFile(path.join(dist, "_headers"), [
  "/assets/*", "  Cache-Control: public, max-age=31536000, immutable",
  "/data/*", "  Cache-Control: public, max-age=3600, must-revalidate",
  // Data for the app, not a page for search engines.
  "/texts/*", "  Cache-Control: public, max-age=3600, must-revalidate", "  X-Robots-Tag: noindex", "",
].join("\n"));

const files = (await readdir(dist, { recursive: true, withFileTypes: true })).filter(entry => entry.isFile()).length;
console.log(`Files in total: ${files} of ${FREE_PLAN_FILE_LIMIT}`);
if (files + 1_000 > FREE_PLAN_FILE_LIMIT) throw new Error("Too near the free plan's file limit.");
