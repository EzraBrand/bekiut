import { afterEach, expect, it, vi } from 'vitest';
import { Window } from 'happy-dom';
import { QueryClient } from '@tanstack/react-query';
import { offerChunkRefresh } from './chunk-recovery';
import { prefetchPaused, retryText, sefariaAPI, TextLoadError, textRetryDelay } from './sefaria';

const page = { work: 'Talmud Bavli', tractate: 'Berakhot', chapter: 1, folio: 2, side: 'a' } as const;
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('rejects unavailable and empty text instead of caching a successful null', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json(null))
    .mockResolvedValueOnce(new Response('', { status: 404 }))
    .mockResolvedValueOnce(Response.json({ englishText: 'From when?' })));
  await expect(sefariaAPI.getText(page)).rejects.toMatchObject({status: 502});
  await expect(sefariaAPI.getText(page)).rejects.toMatchObject({status: 404});
  await expect(sefariaAPI.getText(page)).resolves.toMatchObject({englishText: 'From when?'});
});

it('bounds retries and pauses prefetch on a rate limit', async () => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 429, headers: { 'Retry-After': '5' } })));
  await expect(sefariaAPI.getText(page)).rejects.toMatchObject({status: 429, wait: 5000});
  expect(prefetchPaused()).toBe(true);
  vi.advanceTimersByTime(31_000);
  expect(prefetchPaused()).toBe(false);
  const limited = new TextLoadError(429, 5000);
  expect(textRetryDelay(0, limited)).toBe(5000);
  expect(retryText(0, limited)).toBe(true);
  expect(retryText(1, limited)).toBe(false);
  expect(retryText(0, new TextLoadError(429, 0))).toBe(true);
  expect(textRetryDelay(0, new TextLoadError(429, 0))).toBe(5000);
  expect(retryText(0, new TextLoadError(503, 0))).toBe(false);
  expect(retryText(0, new TextLoadError(502, 0))).toBe(true);
  expect(retryText(1, new TextLoadError(502, 0))).toBe(false);
  expect(retryText(2, limited)).toBe(false);
  expect(retryText(0, new TextLoadError(404, 0))).toBe(false);
  expect(retryText(0, new TextLoadError(429, 60000))).toBe(true);
  expect(textRetryDelay(0, new TextLoadError(429, 60000))).toBe(60000);
});

it('waits for Retry-After before recovering the open folio automatically', async () => {
  vi.useFakeTimers();
  const client = new QueryClient();
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, {status: 429, headers: {'Retry-After':'18'}}))
    .mockResolvedValueOnce(Response.json({englishText:'From when?'}));
  vi.stubGlobal('fetch', fetch);
  const queryKey = ['reader-recovery'];
  const result = client.fetchQuery({
    queryKey, queryFn: () => sefariaAPI.getText(page), retry: retryText, retryDelay: textRetryDelay,
  });
  await vi.advanceTimersByTimeAsync(17_999);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(client.getQueryState(queryKey)?.fetchFailureReason).toMatchObject({status:429, wait:18000});
  await vi.advanceTimersByTimeAsync(1);
  await expect(result).resolves.toHaveProperty('englishText', 'From when?');
  expect(fetch).toHaveBeenCalledTimes(2);
  client.clear();
});

it('does not mistake a speculative miss for a foreground result', async () => {
  const fetch = vi.fn().mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(Response.json({englishText:'From when?'}));
  vi.stubGlobal('fetch', fetch);
  await expect(sefariaAPI.getText(page, true)).resolves.toBeNull();
  expect(fetch.mock.calls[0][0]).toContain('cacheOnly=1');
  await expect(sefariaAPI.getText(page)).resolves.toHaveProperty('englishText');
  expect(fetch.mock.calls[1][0]).not.toContain('cacheOnly');
});

it('offers a single user-controlled refresh even after repeated chunk errors', () => {
  const dom = new Window();
  const reload = vi.fn();
  vi.stubGlobal('document', dom.document);
  vi.stubGlobal('window', {location: {reload}});
  const event = new Event('vite:preloadError', {cancelable: true});
  offerChunkRefresh(event);
  offerChunkRefresh(event);
  expect(event.defaultPrevented).toBe(true);
  expect(dom.document.querySelectorAll('#chunk-refresh')).toHaveLength(1);
  expect(reload).not.toHaveBeenCalled();
  dom.document.querySelector('button')!.click();
  expect(reload).toHaveBeenCalledTimes(1);
  dom.close();
});
