// Stands in for the server's sefaria-fetch.ts and sefaria-guard.ts when the server's
// dictionary code runs in the browser (see "alias" in vite.config.ts). The server
// counts the calls of all its readers together; here each reader makes their own.
export function fetchSefaria(input: string, init: RequestInit = {}, timeoutMs = 8_000): Promise<Response> {
  const deadline = AbortSignal.timeout(timeoutMs);
  return fetch(input, { ...init, signal: init.signal ? AbortSignal.any([init.signal, deadline]) : deadline });
}

export function recordFailure() {}
