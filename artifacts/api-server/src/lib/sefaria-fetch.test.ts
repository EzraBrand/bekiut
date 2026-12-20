import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
let api: typeof import("./sefaria-fetch");
// Each deadline scenario starts with an independent circuit, not three
// consecutive failures tripping the breaker before the next assertion.
beforeEach(async () => {
  vi.resetModules();
  api = await import("./sefaria-fetch");
});

afterEach(() => vi.unstubAllGlobals());

describe("Sefaria request deadlines", () => {
  it("preserves JSON and HTTP status for callers", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('{"error":"unavailable"}', { status: 503 })));
    const result = await api.fetchSefaria("https://www.sefaria.org/api/test");
    expect(result.status).toBe(503);
    expect(await result.json()).toEqual({ error: "unavailable" });
  });

  it("cancels when headers never arrive", async () => {
    vi.stubGlobal("fetch", vi.fn((_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason));
    })));
    await expect(api.fetchSefaria("https://www.sefaria.org/api/test", {}, 10)).rejects.toBeInstanceOf(api.SefariaTimeoutError);
  });

  it("keeps the deadline active while the response body stalls", async () => {
    vi.stubGlobal("fetch", vi.fn(async (_url, { signal }) => new Response(new ReadableStream({
      start(controller) {
        signal.addEventListener("abort", () => controller.error(signal.reason));
      },
    }))));
    await expect(api.fetchSefaria("https://www.sefaria.org/api/test", {}, 10)).rejects.toBeInstanceOf(api.SefariaTimeoutError);
  });

  it("preserves other network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network failed")));
    await expect(api.fetchSefaria("https://www.sefaria.org/api/test")).rejects.toThrow("network failed");
  });
});
