// Crawler content that depends on the query, or that no build can know. The rest
// is made at build time. Follows generateCrawlerBodyContent in
// artifacts/api-server/src/routes/seo.ts, which needs the Express server.
import { findStored } from "../../artifacts/api-server/src/lib/dictionary-lookup";
import type { BenYehudaEntry } from "../../lib/shared-data/src/ben-yehuda";
import { CANONICAL_BASE_URL } from "../../lib/shared-data/src/brand";
import { getPageSEO, type SEOResult } from "../../lib/shared-data/src/seo-data";
import { findInBook, fragmentFile, type SeoFragment } from "./fragments";
import type { Env } from "./runtime";

const escapeHtml = (text: string) => text
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function builtFragment(env: Env, origin: string, pathname: string): Promise<SeoFragment | null> {
  const { file, book } = fragmentFile(pathname);
  const response = await env.ASSETS.fetch(new Request(origin + file));
  if (!response.ok) return null;
  return book ? findInBook(await response.text(), pathname) : response.json() as Promise<SeoFragment>;
}

/** Pages with no content of their own: title and description. */
function plainFragment(seo: SEOResult): SeoFragment {
  const heading = escapeHtml(seo.title.replace(/ \| Bekiut$/, "").replace(/ - Bekiut$/, ""));
  return {
    structuredData: null, shareDescription: null,
    bodyContent: `<div id="crawler-content"><nav aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; ${heading}</nav>` +
      `<h1>${heading}</h1><p>${escapeHtml(seo.description)}</p>` +
      `<footer><p><a href="${CANONICAL_BASE_URL}">Bekiut</a> — Free online Talmud and Bible study platform</p></footer></div>`,
  };
}

async function benYehudaEntries(env: Env, origin: string, query: string, rid?: string): Promise<string> {
  const entries = await findStored("ben-yehuda", query, rid, async file => {
    const response = await env.ASSETS.fetch(new Request(`${origin}/texts/${file}.json`));
    return response.ok ? response.json() : null;
  }) as BenYehudaEntry[] | undefined;
  return entries?.map(entry => `<section dir="rtl" lang="he"><h2>${escapeHtml(entry.headword)}</h2>${
    entry.content.definition.map(text => `<p>${escapeHtml(text.replace(/<[^>]*>/g, ""))}</p>`).join("")}</section>`).join("")
    || "<p>No matching entry. Try another headword or browse by letter.</p>";
}

export async function crawlerFragment(env: Env, url: URL, seo: SEOResult): Promise<SeoFragment> {
  const pathname = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  const query = url.searchParams.get("q");
  const built = pathname === "/search" ? null : await builtFragment(env, url.origin, pathname);
  if (!built) return plainFragment(seo);
  if (!query) return built;

  // The built content has the description of the page without a query.
  const general = getPageSEO(pathname, new URLSearchParams(), CANONICAL_BASE_URL).description;
  if (pathname === "/jastrow" || pathname === "/bdb") {
    built.bodyContent = built.bodyContent.replace(
      `<p>${escapeHtml(general)}</p>`, () => `<p>${escapeHtml(seo.description)}</p>`);
  }
  if (pathname === "/ben-yehuda") {
    const entries = await benYehudaEntries(env, url.origin, query, url.searchParams.get("rid") || undefined);
    built.structuredData = { ...built.structuredData, name: seo.title, description: seo.description, url: seo.canonical };
    built.bodyContent = built.bodyContent
      .replace(/<h1>.*?<\/h1>/, () => `<h1>${escapeHtml(query)} — Ben-Yehuda Dictionary</h1>`)
      .replace("</p><nav", () => `</p>${entries}<nav`);
  }
  return built;
}
