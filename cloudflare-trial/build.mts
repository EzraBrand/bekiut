// Assembles cloudflare-trial/dist: the built app, the sitemaps, the texts and
// dictionaries, and the crawler content of the pages. The crawler content comes from the
// live site's own code (renderSeoEnhancement), so it is not written twice, and
// the Worker does not spend its 10 ms of CPU time on it.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { renderSeoEnhancement } from "../artifacts/api-server/src/routes/seo";
import { sitemapRoutes } from "../artifacts/api-server/src/routes/sitemaps";
import { writeChapterFiles } from "./chapter-files.mts";
import { writeBdbPrefixes, writeDictionaryFiles } from "./dictionary-files.mts";
import { writeSmallFiles } from "./small-files.mts";
import { writeTalmudFiles } from "./talmud-files.mts";
import { bookLine, fragmentFile } from "./worker/fragments";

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

async function save(name: string, content: string) {
  const file = path.join(dist, name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content);
}

await rm(dist, { recursive: true, force: true });
await cp(app, dist, { recursive: true });
await Promise.all([
  writeTalmudFiles(dist).then(() => writeChapterFiles(dist)),
  writeBdbPrefixes(dist),
  writeSmallFiles(dist),
]);
await writeDictionaryFiles(dist);

const biblicalIndex: { books: { displayName: string }[] } =
  JSON.parse(await readFile(path.join(dist, "data/biblical-index/index.json"), "utf8"));
const pages = new Set<string>(biblicalIndex.books
  .map(book => `/biblical-index/book/${encodeURIComponent(book.displayName.toLowerCase().replace(/ /g, "_"))}`));
for (const route of Object.keys(sitemapRoutes)) {
  const xml = renderSitemap(route);
  await writeFile(path.join(dist, route), xml);
  // The older spelling still works on the live site.
  if (route === "/sitemap-seder-taharot.xml") await writeFile(path.join(dist, "sitemap-seder-tohorot.xml"), xml);
  if (route === "/sitemap.xml") continue; // It lists the other sitemaps.
  for (const [, location] of xml.matchAll(/<loc>(.*?)<\/loc>/g)) pages.add(new URL(location).pathname);
}

let done = 0;
const incomplete: string[] = [];
const books = new Map<string, string>();
for (const pathname of pages) {
  const { structuredData, bodyContent, shareDescription, complete } = await renderSeoEnhancement(pathname);
  if (!complete) incomplete.push(pathname);
  const fragment = { structuredData, bodyContent, shareDescription };
  const { file, book } = fragmentFile(pathname);
  if (book) books.set(file, (books.get(file) ?? "") + bookLine(pathname, fragment));
  else await save(file, JSON.stringify(fragment));
  if (++done % 1000 === 0) console.log(`Crawler pages: ${done}/${pages.size}`);
}
for (const [file, content] of books) await save(file, content);
console.log(`Crawler pages: ${done}/${pages.size}; without a text excerpt: ${incomplete.length}`);
if (incomplete.length) console.log(incomplete.slice(0, 40).join(" "));
// 28-Dec-2026: about 5,350 Talmud pages and 4,700 others.
if (done < 9_500) throw new Error("Too few pages: check the sitemaps.");
// The excerpt manifest lists 642 known gaps (28-Dec-2026).
if (incomplete.length > 700) throw new Error("Too many pages have no text excerpt.");

// These headers also go out with a 404. For a minute after a deploy, a location can
// lack a new file, so a long time here would keep the app broken for that reader.
await writeFile(path.join(dist, "_headers"), [
  "/assets/*", "  Cache-Control: public, max-age=300, must-revalidate",
  "/data/*", "  Cache-Control: public, max-age=3600, must-revalidate",
  // Data for the app, not a page for search engines.
  "/texts/*", "  Cache-Control: public, max-age=3600, must-revalidate", "  X-Robots-Tag: noindex", "",
].join("\n"));

const files = (await readdir(dist, { recursive: true, withFileTypes: true })).filter(entry => entry.isFile()).length;
console.log(`Files in total: ${files} of ${FREE_PLAN_FILE_LIMIT}`);
if (files + 1_000 > FREE_PLAN_FILE_LIMIT) throw new Error("Too near the free plan's file limit.");
