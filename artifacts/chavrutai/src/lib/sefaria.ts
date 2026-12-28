import { processEnglishText, processHebrewTextCore } from "@workspace/text-processing";
import { getTractateSlug } from "@workspace/shared-data/tractates";
import { apiRequest } from "./queryClient";
import type { TalmudText, Chapter, TalmudLocation } from "@/types/talmud";

let pausePrefetchUntil = 0;
export const prefetchPaused = () => Date.now() < pausePrefetchUntil;

function retryAfterMs(header: string | null) {
  if (!header) return 0;
  if (/^\d+$/.test(header)) return Number(header) * 1000;
  return Math.max(0, Date.parse(header) - Date.now()) || 0;
}

export class TextLoadError extends Error {
  readonly retryAt: number;
  constructor(readonly status: number, readonly wait: number) {
    super(status === 429 ? "Text requests are temporarily limited."
      : "Unable to load this page. Please try again.");
    this.retryAt = Date.now() + textRetryDelay(0, this);
  }
}

// One foreground retry. Avoid overflowing the browser's signed timer range.
export function retryText(attempt: number, error: Error) {
  if (attempt >= 1) return false;
  if (error instanceof TextLoadError) {
    if (error.status === 429 || (error.status === 503 && error.wait > 0)) {
      return error.wait <= 2_147_483_647;
    }
    return error.wait === 0 && [408, 500, 502, 504].includes(error.status);
  }
  return error instanceof TypeError; // fetch network error
}

export function textRetryDelay(attempt: number, error: Error) {
  if (error instanceof TextLoadError && error.status === 429) return error.wait || 5000;
  const initial = 1000;
  return Math.max(initial * 2 ** attempt, error instanceof TextLoadError ? error.wait : 0);
}

// The Cloudflare build and its Worker send the sections as Sefaria gives them, because the
// clean-up can use more CPU time than its free plan allows. The Express server
// sends clean text without the mark, and that text passes through unchanged.
type TextResponse = TalmudText & { unprocessed?: true };

function cleanText(response: TextResponse | null): TalmudText | null {
  if (!response?.unprocessed) return response;
  const { unprocessed: _, ...text } = response;
  const hebrewSections = (text.hebrewSections ?? []).map(s => processHebrewTextCore(s));
  const englishSections = (text.englishSections ?? []).map(s => processEnglishText(s));
  const next = text.nextPageFirstSection;
  return {
    ...text, hebrewSections, englishSections,
    nextPageFirstSection: next
      ? { hebrew: processHebrewTextCore(next.hebrew), english: processEnglishText(next.english) }
      : null,
    hebrewText: hebrewSections.join("\n\n"),
    englishText: englishSections.join("\n\n"),
  };
}

/** The page as a static file. Null when there is none: then ask the server. */
async function getStoredText(location: TalmudLocation): Promise<TalmudText | null> {
  if (location.work !== "Talmud Bavli") return null;
  const page = `${location.folio}${location.side}`;
  try {
    const response = await fetch(`/texts/talmud/${getTractateSlug(location.tractate)}/${page}.json`);
    // A server without these files can answer with the app's HTML page.
    if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) return null;
    const stored = await response.json();
    return cleanText({
      ...location, id: stored.ref, sefariaRef: stored.ref, edition: "davidson", unprocessed: true,
      hebrewText: "", englishText: "",
      hebrewSections: stored.hebrew, englishSections: stored.english, nextPageFirstSection: stored.next,
    });
  } catch {
    return null;
  }
}

export interface SefariaAPI {
  getText(location: TalmudLocation): Promise<TalmudText>;
  getTractates(work: string): Promise<string[]>;
  getChapters(tractate: string): Promise<Chapter[]>;
}

class SefariaAPIClient implements SefariaAPI {
  getText(location: TalmudLocation): Promise<TalmudText>;
  getText(location: TalmudLocation, cacheOnly: true): Promise<TalmudText | null>;
  async getText(location: TalmudLocation, cacheOnly = false): Promise<TalmudText | null> {
    const stored = await getStoredText(location);
    if (stored) return stored;
    const params = new URLSearchParams({
      work: location.work, tractate: location.tractate,
      chapter: String(location.chapter), folio: String(location.folio), side: location.side,
    });
    if (cacheOnly) params.set("cacheOnly", "1");
    const response = await fetch(`/api/text?${params}`, { credentials: "include" });
    if (cacheOnly && response.status === 204) return null;
    if (!response.ok) {
      const wait = retryAfterMs(response.headers.get("Retry-After"));
      if (response.status === 429 || response.status >= 500) {
        pausePrefetchUntil = Math.max(pausePrefetchUntil, Date.now() + Math.max(wait, 30_000));
      }
      throw new TextLoadError(response.status, wait);
    }
    const data = cleanText(await response.json() as TextResponse | null);
    if (!data || !(data.englishText?.trim() || data.hebrewText?.trim())) {
      throw new TextLoadError(502, 0);
    }
    return data;
  }

  async getTractates(work: string): Promise<string[]> {
    try {
      const params = new URLSearchParams({ work });
      const response = await apiRequest('GET', `/api/tractates?${params}`);
      const data = await response.json();
      return data.tractates || [];
    } catch (error) {
      console.error('Error fetching tractates:', error);
      return [];
    }
  }

  async getChapters(tractate: string): Promise<Chapter[]> {
    try {
      const params = new URLSearchParams({ tractate });
      const response = await apiRequest('GET', `/api/chapters?${params}`);
      const data = await response.json();
      return data.chapters || [];
    } catch (error) {
      console.error('Error fetching chapters:', error);
      return [];
    }
  }
}

export const sefariaAPI = new SefariaAPIClient();
