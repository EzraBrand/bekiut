// Port of /api/text, /api/tractates and /api/chapters from
// artifacts/api-server/src/routes/talmud.ts. One difference: the text goes out as
// Sefaria gives it, marked "unprocessed", and the browser cleans it
// (artifacts/chavrutai/src/lib/sefaria.ts). The clean-up alone can use more than
// the 10 ms of CPU time that the free plan allows for a request.
import {
  TRACTATE_FOLIO_RANGES, TRACTATE_LISTS, isValidTractate, normalizeSefariaTractateName,
} from "../../lib/shared-data/src/tractates";
import { isValidPage } from "../../lib/shared-data/src/talmud-navigation";
import {
  isTimeout, json, overLimit, tooManyRequests, upstreamError, type Env, type WorkerContext,
} from "./runtime";

const CACHE_SECONDS = 6 * 60 * 60;
const HEBREW_VERSION = "William Davidson Edition - Vocalized Aramaic";
const ENGLISH_VERSION = "William Davidson Edition - English";

declare const caches: { default: Cache };

function sections(value: unknown): string[] {
  return (Array.isArray(value) ? value : [value]).map(s => (typeof s === "string" ? s : ""));
}

export async function handleText(url: URL, env: Env, ctx: WorkerContext): Promise<Response> {
  const query = url.searchParams;
  const work = query.get("work");
  const tractate = query.get("tractate");
  const chapter = Number(query.get("chapter") ?? NaN);
  const folio = Number(query.get("folio") ?? NaN);
  const side = query.get("side");
  if (!work || !tractate || Number.isNaN(chapter) || Number.isNaN(folio) || (side !== "a" && side !== "b")) {
    return json({ message: "Invalid request parameters" }, 400);
  }
  if (!isValidTractate(tractate)) return json({ error: `Invalid tractate: ${tractate}` }, 404);
  if (!isValidPage(tractate, folio, side)) {
    return json({ error: `Page does not exist: ${tractate} ${folio}${side}` }, 404);
  }

  const key = new URL("/api/text", url.origin);
  key.search = new URLSearchParams({ work, tractate, chapter: String(chapter), folio: String(folio), side, format: "unprocessed-2" }).toString();
  const cacheKey = new Request(key.toString());
  const cached = await caches.default.match(cacheKey);
  if (cached) return browserCopy(cached, "hit");
  // Looking ahead to the next page must never cost a call to Sefaria.
  if (query.get("cacheOnly") === "1") {
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
  if (await overLimit(env.TEXT_LIMIT, "sefaria-text")) return tooManyRequests();

  const sefariaRef = `${normalizeSefariaTractateName(tractate)}.${folio}${side}`;
  let data: { he?: unknown; text?: unknown; heVersionTitle?: unknown; versionTitle?: unknown };
  try {
    const response = await fetch(
      `https://www.sefaria.org/api/texts/${sefariaRef}?lang=bi&commentary=0`,
      { signal: AbortSignal.timeout(8_000) },
    );
    if (!response.ok) return upstreamError(response, "Failed to fetch text from Sefaria");
    data = await response.json() as typeof data;
  } catch (error) {
    if (isTimeout(error)) {
      const message = "Sefaria is taking too long to respond. Please try again shortly.";
      return json({ error: message, message }, 504);
    }
    return json({ error: "Failed to fetch text from Sefaria" }, 502);
  }

  const hebrewSections = sections(data.he);
  const englishSections = sections(data.text);
  if (![...hebrewSections, ...englishSections].some(s => s.trim())) {
    return json({ error: "Failed to fetch text from Sefaria" }, 502);
  }

  // The page shows the edition credit only for this mark, so send it only when
  // Sefaria names this edition for both languages.
  const isDavidson = data.heVersionTitle === HEBREW_VERSION && data.versionTitle === ENGLISH_VERSION;

  const result = json({
    id: sefariaRef, work, tractate, chapter, folio, side,
    unprocessed: true, hebrewSections, englishSections, sefariaRef,
    // The live server fills this only when the next page is already in its
    // memory. The page works without it.
    nextPageFirstSection: null,
    ...(isDavidson && { edition: "davidson" }),
  }, 200, { "Cache-Control": `public, max-age=${CACHE_SECONDS}` });
  ctx.waitUntil(caches.default.put(cacheKey, result.clone()));
  return browserCopy(result, "miss");
}

/** Cloudflare keeps the text for six hours; the browser asks again each time. */
function browserCopy(response: Response, outcome: "hit" | "miss"): Response {
  const copy = new Response(response.body, response);
  copy.headers.set("Cache-Control", "no-cache");
  copy.headers.set("X-Trial-Cache", outcome);
  return copy;
}

export function handleTractates(url: URL): Response {
  const work = url.searchParams.get("work");
  if (work === null) return json({ message: "Invalid work parameter" }, 400);
  return json({ tractates: TRACTATE_LISTS[work as keyof typeof TRACTATE_LISTS] || [] });
}

export function handleChapters(url: URL): Response {
  const tractate = url.searchParams.get("tractate");
  if (tractate === null) return json({ message: "Invalid tractate parameter" }, 400);
  const maxFolio = TRACTATE_FOLIO_RANGES[tractate as keyof typeof TRACTATE_FOLIO_RANGES] || 150;
  return json({ chapters: [{ number: 1, folioRange: `2-${maxFolio}` }] });
}
