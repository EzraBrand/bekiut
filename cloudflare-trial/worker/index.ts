// Cloudflare trial of Bekiut. The texts and dictionaries are static files, so this
// Worker does only the text search, the blog feed, redirects, 404s and crawler
// pages. No chatbot, no database. Routing rules come from the shared library, so they
// match the live site; the crawler content is made at build time (build.mts).
import { CANONICAL_BASE_URL } from "../../lib/shared-data/src/brand";
import { getPageSEO } from "../../lib/shared-data/src/seo-data";
import { injectJsonLd } from "../../lib/shared-data/src/json-ld";
import { getNotFoundSEO, isKnownAppPath } from "../../lib/shared-data/src/route-validation";
import { resolveLegacyRedirect } from "../../lib/shared-data/src/legacy-redirects";
import { getTalmudPathCanonicalization } from "../../lib/shared-data/src/talmud-canonical";
import { crawlerFragment } from "./crawler";
import { handleSearch } from "./search";
import { handleChapters, handleText, handleTractates } from "./text";
import { injectBody, injectMeta } from "./html";
import { json, type Env, type WorkerContext } from "./runtime";

const LEGACY_HOSTS = new Set([
  "chavrutai.com", "www.chavrutai.com", "www.bekiut.com",
  "bekiut.net", "www.bekiut.net", "bekiut.org", "www.bekiut.org",
]);

// Same lists as artifacts/chavrutai/src/server/index.ts. "bot", "crawler" and
// "spider" cover the other names that end that way.
const CRAWLER_RE =
  /bot|crawler|spider|slurp|facebookexternalhit|whatsapp/i;
const ASSET_EXTENSION_RE =
  /\.(js|mjs|css|map|png|jpg|jpeg|gif|svg|webp|ico|webmanifest|html|json|txt|xml|woff|woff2|ttf|eot)$/i;

const BLOG_FEED_URL = "https://www.ezrabrand.com/feed";

/** The feed as it is. The browser reads the posts out of it (stored-pages.ts). */
async function serveBlogFeed(): Promise<Response> {
  // "cf" keeps the feed at Cloudflare for 15 minutes.
  const options = { cf: { cacheEverything: true, cacheTtl: 900 }, signal: AbortSignal.timeout(10_000) };
  const feed = await fetch(BLOG_FEED_URL, options as RequestInit);
  if (!feed.ok) return json({ error: "Failed to fetch RSS feed" }, 502);
  return new Response(feed.body, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}

async function serveFile(request: Request, env: Env, url: URL, file: string): Promise<Response> {
  const response = await env.ASSETS.fetch(new Request(url.origin + file, { headers: request.headers }));
  const copy = new Response(response.body, response);
  copy.headers.set("Cache-Control", "no-cache");
  return copy;
}

async function servePage(request: Request, env: Env, url: URL): Promise<Response> {
  // html_handling is "none", so files are found only by their exact names.
  const shell = await env.ASSETS.fetch(new Request(`${url.origin}/index.html`));
  if (!shell.ok) return new Response("Page template unavailable", { status: 503 });

  const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" };

  if (!isKnownAppPath(url.pathname)) {
    const html = injectMeta(await shell.text(), getNotFoundSEO(url.pathname, CANONICAL_BASE_URL));
    return new Response(html, { status: 404, headers });
  }

  // Readers get the plain app shell, as on the live site.
  if (!CRAWLER_RE.test(request.headers.get("User-Agent") ?? "")) {
    return new Response(shell.body, { headers });
  }

  const seo = getPageSEO(url.pathname, url.searchParams, CANONICAL_BASE_URL);
  const fragment = await crawlerFragment(env, url, seo);
  let html = injectMeta(await shell.text(), fragment.shareDescription
    ? { ...seo, description: fragment.shareDescription, ogDescription: fragment.shareDescription }
    : seo);
  if (fragment.structuredData) html = injectJsonLd(html, fragment.structuredData);
  return new Response(injectBody(html, fragment.bodyContent), { headers });
}

async function route(request: Request, env: Env, ctx: WorkerContext): Promise<Response> {
  const url = new URL(request.url);

  if (LEGACY_HOSTS.has(url.hostname)) {
    return Response.redirect(`${CANONICAL_BASE_URL}${url.pathname}${url.search}`, 301);
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json({ error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
  }

  if (url.pathname === "/api/healthz") return json({ status: "ok" });
  if (url.pathname === "/api/text") return handleText(url, env, ctx);
  if (url.pathname === "/api/tractates") return handleTractates(url);
  if (url.pathname === "/api/chapters") return handleChapters(url);
  if (url.pathname === "/api/search/text") return handleSearch(url, env);
  if (url.pathname === "/api/blog-feed") return serveBlogFeed();
  if (url.pathname === "/api/glossary") return serveFile(request, env, url, "/texts/glossary.json");
  if (url.pathname === "/api/sitemap") return serveFile(request, env, url, "/texts/sitemap.json");
  if (url.pathname.startsWith("/api/")) {
    return json({ error: "Not found" }, 404);
  }

  const talmud = getTalmudPathCanonicalization(url.pathname);
  const target = talmud && !talmud.isCanonical
    ? talmud.canonicalPath
    : resolveLegacyRedirect(url.pathname);
  if (target) return Response.redirect(`${url.origin}${target}${url.search}`, 301);

  // The fragments are for this Worker only, not a public page.
  if (ASSET_EXTENSION_RE.test(url.pathname) && !url.pathname.startsWith("/seo-fragments/")) {
    return env.ASSETS.fetch(request);
  }
  return servePage(request, env, url);
}

export default {
  async fetch(request: Request, env: Env, ctx: WorkerContext): Promise<Response> {
    let response: Response;
    try {
      response = await route(request, env, ctx);
    } catch (error) {
      console.error("Unhandled error", error);
      response = json({ error: "Internal server error" }, 500);
    }
    const result = new Response(request.method === "HEAD" ? null : response.body, response);
    // Keep the trial copy out of search results.
    if (new URL(request.url).origin !== CANONICAL_BASE_URL) {
      result.headers.set("X-Robots-Tag", "noindex");
    }
    return result;
  },
};
