import { groupFor, recordFailure, SefariaGuard } from "./sefaria-guard";
/** Deadline includes downloading the body, not just receiving HTTP headers. */
export const SEFARIA_TIMEOUT_MS = 8_000;
export const SEFARIA_TIMEOUT_MESSAGE = "Sefaria is taking too long to respond. Please try again shortly.";

export class SefariaTimeoutError extends Error {
  constructor() {
    super(SEFARIA_TIMEOUT_MESSAGE);
    this.name = "SefariaTimeoutError";
  }
}

async function download(
  input: string,
  init: RequestInit = {},
  timeoutMs = SEFARIA_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const signal = init.signal
    ? AbortSignal.any([init.signal, controller.signal])
    : controller.signal;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(input, { ...init, signal });
    // Buffer under the same deadline; callers can retain their existing JSON/status handling.
    const body = await response.arrayBuffer();
    return new Response([204, 205, 304].includes(response.status) ? null : body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  } catch (error) {
    if (controller.signal.aborted) throw new SefariaTimeoutError();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

const guard = new SefariaGuard();
const pending = new Map<string, Promise<Response>>();

async function guarded(input: string, init: RequestInit, timeoutMs: number) {
  const group = groupFor(input);
  const wait = await guard.admit(group);
  if (wait) {
    recordFailure(group, 'deferred');
    return Response.json({ error: 'Please try again shortly.' }, {
      status: 429, headers: { 'Retry-After': String(wait) },
    });
  }
  let response: Response;
  try {
    response = await download(input, init, timeoutMs);
  } catch (error) {
    if (init.signal?.aborted) guard.finish(group, 499);
    else guard.finish(group, error instanceof SefariaTimeoutError ? 504 : 502);
    throw error;
  }
  const delay = guard.finish(group, response.status, response.headers.get('Retry-After'));
  if (delay) response.headers.set('Retry-After', String(delay));
  return response;
}

export async function fetchSefaria(input: string, init: RequestInit = {}, timeoutMs = SEFARIA_TIMEOUT_MS) {
  // Only identical public GETs without caller-specific options share a download.
  if (Object.keys(init).length) return guarded(input, init, timeoutMs);
  const key = `${timeoutMs}:${input}`;
  const existing = pending.get(key);
  if (existing) return (await existing).clone();
  const load = guarded(input, init, timeoutMs).finally(() => pending.delete(key));
  pending.set(key, load);
  return (await load).clone();
}
