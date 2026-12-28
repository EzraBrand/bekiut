// Cloudflare trial of Bekiut: Talmud pages, text search and crawler pages.
// No chatbot, no database. Routing rules come from the shared library, so they
// match the live site; the crawler content is made at build time (build.mts).
import { CANONICAL_BASE_URL } from "../../lib/shared-data/src/brand";
import { getPageSEO } from "../../lib/shared-data/src/seo-data";
import { injectJsonLd } from "../../lib/shared-data/src/json-ld";
import { getNotFoundSEO, isKnownAppPath } from "../../lib/shared-data/src/route-validation";
import { resolveLegacyRedirect } from "../../lib/shared-data/src/legacy-redirects";
import { getTalmudPathCanonicalization } from "../../lib/shared-data/src/talmud-canonical";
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

interface SeoFragment {
  structuredData: object | null;
  bodyContent: string;
  shareDescription: string | null;
}

async function loadFragment(env: Env, origin: string, pathname: string): Promise<SeoFragment | null> {
  const name = pathname === "/" ? "/home" : pathname;
  const response = await env.ASSETS.fetch(new Request(`${origin}/seo-fragments${name}.json`));
  return response.ok ? await response.json() as SeoFragment : null;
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
  const fragment = await loadFragment(env, url.origin, url.pathname);
  let html = injectMeta(await shell.text(), fragment?.shareDescription
    ? { ...seo, description: fragment.shareDescription, ogDescription: fragment.shareDescription }
    : seo);
  if (fragment?.structuredData) html = injectJsonLd(html, fragment.structuredData);
  if (fragment?.bodyContent) html = injectBody(html, fragment.bodyContent);
  return new Response(html, { headers });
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
  if (url.pathname.startsWith("/api/")) {
    return json({ error: "This function is not part of the Cloudflare trial." }, 501);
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
