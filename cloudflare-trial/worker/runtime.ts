// The few Cloudflare types that the trial uses, so that it needs no new package.
export interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  TEXT_LIMIT?: RateLimit;
  SEARCH_LIMIT?: RateLimit;
}

export interface WorkerContext {
  waitUntil(promise: Promise<unknown>): void;
}

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

/** One shared budget for each kind of call, to protect Sefaria. */
export async function overLimit(limiter: RateLimit | undefined, key: string): Promise<boolean> {
  return limiter ? !(await limiter.limit({ key })).success : false;
}

export function tooManyRequests(retryAfter = "10"): Response {
  return json({ error: "Please try again shortly." }, 429, { "Retry-After": retryAfter });
}

/** Pass on an error status from Sefaria, with its waiting time. */
export function upstreamError(response: Response, message: string): Response {
  const retryAfter = response.headers.get("Retry-After");
  const status = response.status >= 400 ? response.status : 502;
  return json({ error: message }, status, retryAfter ? { "Retry-After": retryAfter } : {});
}

export function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}
