import { afterEach, describe, expect, it, vi } from 'vitest';
import { SefariaGuard, reserve, sharePause, recordFailure } from './sefaria-guard';
import { logger } from './logger';
import { fetchSefaria } from './sefaria-fetch';
import { DictionaryCache } from './dictionary-cache';
import { DictionaryUnavailableError } from './dictionary-recovery';

vi.mock('./logger', () => ({ logger: { warn: vi.fn() } }));
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('summarizes identical failures without logging each request', () => {
  vi.useFakeTimers();
  for (let i = 0; i < 100; i++) recordFailure('text', 429);
  expect(logger.warn).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60_000);
  expect(logger.warn).toHaveBeenCalledTimes(2);
  expect(logger.warn).toHaveBeenLastCalledWith({counts:{'text:429':100}}, expect.any(String));
});

it('coalesces GETs, honors Retry-After within a group and probes once before recovery', async () => {
  vi.useFakeTimers();
  const upstream = vi.fn().mockResolvedValueOnce(new Response('', { status: 429, headers: {'Retry-After':'75'} }))
    .mockResolvedValueOnce(Response.json(['Arakhin 34a']))
    .mockResolvedValueOnce(Response.json(['recovered'])).mockResolvedValueOnce(Response.json(['ok']));
  vi.stubGlobal('fetch', upstream);
  const url = 'https://www.sefaria.org/api/';
  const pair = await Promise.all([fetchSefaria(url+'words/a'), fetchSefaria(url+'words/a')]);
  expect(pair.map(r => r.status)).toEqual([429,429]);
  vi.advanceTimersByTime(60_000);
  expect(await (await fetchSefaria(url+'texts/Arakhin.34a')).json()).toEqual(['Arakhin 34a']);
  expect((await fetchSefaria(url+'words/b')).headers.get('Retry-After')).toBe('15');
  expect(upstream).toHaveBeenCalledTimes(2);
  vi.advanceTimersByTime(15_001);
  const [probe, other] = await Promise.all([fetchSefaria(url+'words/b'),fetchSefaria(url+'words/c')]);
  expect(await probe.json()).toEqual(['recovered']);
  expect(other.status).toBe(429);
  expect((await fetchSefaria(url+'words/c')).ok).toBe(true);
  expect(upstream).toHaveBeenCalledTimes(4);
});

it('opens on recent failures, increases the delay for failed probes and ignores 404s', async () => {
  vi.useFakeTimers();
  const gate = new SefariaGuard();
  for (const status of [404,502,504,503]) {
    expect(await gate.admit('text')).toBe(0);
    gate.finish('text', status);
  }
  expect(await gate.admit('calendar')).toBe(0);
  expect(await gate.admit('text')).toBe(3);
  vi.advanceTimersByTime(10_000);
  expect(await gate.admit('text')).toBe(0);
  expect(gate.finish('text',429,'0')).toBe(10);
});

it('limits dictionary work separately without charging reader requests', async () => {
  const gate = new SefariaGuard();
  for (let i=0;i<30;i++) expect(await gate.admit('dictionary')).toBe(0);
  expect(await gate.admit('dictionary')).toBeGreaterThan(0);
  expect(await gate.admit('text')).toBe(0);
});

it('serves recent positive entries only on unavailability, never extends stale lifetime', async () => {
  vi.useFakeTimers();
  const cache = new DictionaryCache<string>();
  const offline = async () => { throw new DictionaryUnavailableError(); };
  expect(await cache.lookup('q', async () => ['entry'])).toEqual(['entry']);
  vi.advanceTimersByTime(11*60_000);
  expect(await cache.lookup('q',offline)).toEqual(['entry']);
  await expect(cache.lookup('other',offline)).rejects.toThrow();
  vi.advanceTimersByTime(350*60_000);
  await expect(cache.lookup('q',offline)).rejects.toThrow();
  await cache.lookup('q', async () => ['new']);
  vi.advanceTimersByTime(11*60_000);
  expect(await cache.lookup('q', async () => [])).toEqual([]);
  await expect(cache.lookup('q',offline)).rejects.toThrow();
});

describe.skipIf(!process.env.DATABASE_URL)('shared production admission SQL', () => {
  it('shares budgets and never shortens a cooldown', async () => {
    const { pool } = await import('@workspace/db');
    const client = await pool.connect();
    try {
      await client.query('CREATE TEMP TABLE chat_usage_limits (key text PRIMARY KEY, used integer NOT NULL, resets_at timestamptz NOT NULL)');
      for (let i=0;i<4;i++) expect(await reserve(client,'calendar')).toBe(0);
      expect(await reserve(client,'calendar')).toBe(10);
      expect(await reserve(client,'text')).toBe(0);
      await sharePause(client,'dictionary',80);
      await sharePause(client,'dictionary',10);
      expect(await reserve(client,'dictionary')).toBeGreaterThan(70);
      expect(await reserve(client,'text')).toBe(0);
      await client.query("UPDATE pg_temp.chat_usage_limits SET resets_at=clock_timestamp()-interval '1 second'");
      expect(await reserve(client,'calendar')).toBe(0);
    } finally {
      await client.query('DROP TABLE IF EXISTS pg_temp.chat_usage_limits');
      client.release();
    }
  },30000);
});
