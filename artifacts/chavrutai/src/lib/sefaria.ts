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
  constructor(readonly status: number, readonly wait: number) {
    super(status === 429 ? "Sefaria is limiting requests. Please wait before retrying."
      : "Unable to load this page. Please try again.");
  }
}

// Only foreground queries retry. Long server-requested delays go straight to
// the manual retry UI rather than keeping a reader on a loading screen.
export function retryText(attempt: number, error: Error) {
  if (attempt >= 1) return false;
  if (error instanceof TextLoadError) {
    return error.wait === 0 && [408, 500, 502, 504].includes(error.status);
  }
  return error instanceof TypeError; // fetch network error
}

export function textRetryDelay(attempt: number, error: Error) {
  const initial = error instanceof TextLoadError && error.status === 429 ? 3000 : 1000;
  return Math.max(initial * 2 ** attempt, error instanceof TextLoadError ? error.wait : 0);
}

export interface SefariaAPI {
  getText(location: TalmudLocation): Promise<TalmudText>;
  getTractates(work: string): Promise<string[]>;
  getChapters(tractate: string): Promise<Chapter[]>;
}

class SefariaAPIClient implements SefariaAPI {
  async getText(location: TalmudLocation): Promise<TalmudText> {
    const params = new URLSearchParams({
      work: location.work, tractate: location.tractate,
      chapter: String(location.chapter), folio: String(location.folio), side: location.side,
    });
    const response = await fetch(`/api/text?${params}`, { credentials: "include" });
    if (!response.ok) {
      const wait = retryAfterMs(response.headers.get("Retry-After"));
      if (response.status === 429 || response.status >= 500) {
        pausePrefetchUntil = Math.max(pausePrefetchUntil, Date.now() + Math.max(wait, 30_000));
      }
      throw new TextLoadError(response.status, wait);
    }
    const data: TalmudText | null = await response.json();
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
