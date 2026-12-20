import { AsyncTtlLruCache } from './async-ttl-lru-cache';
import { DictionaryUnavailableError } from './dictionary-recovery';
import { recordFailure } from './sefaria-guard';

// Public entries only. Do not extend the stale deadline on failures, and
// invalidate a previous match if the source explicitly returns no results.
export class DictionaryCache<T> {
  private readonly saved = new AsyncTtlLruCache<{ rows: T[]; freshUntil: number }>(256, 6 * 3600_000);
  private readonly pending = new Map<string, Promise<T[]>>();

  async lookup(key: string, load: () => Promise<T[]>): Promise<T[]> {
    const saved = this.saved.get(key);
    if (saved && saved.freshUntil > Date.now()) return saved.rows;
    const pending = this.pending.get(key);
    if (pending) return pending;
    const request = load().then(rows => {
      if (rows.length) this.saved.set(key, { rows, freshUntil: Date.now() + 10 * 60_000 });
      else this.saved.delete(key);
      return rows;
    }).catch(error => {
      const fallback = this.saved.get(key);
      if (!(error instanceof DictionaryUnavailableError) || !fallback) throw error;
      recordFailure('dictionary', 'stale-served');
      return fallback.rows;
    }).finally(() => this.pending.delete(key));
    this.pending.set(key, request);
    return request;
  }
}
