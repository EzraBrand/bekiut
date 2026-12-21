import type { DictionaryEntry } from '@workspace/db';
import type { BenYehudaEntry } from '@workspace/shared-data/ben-yehuda';
import index from '../data/dictionary-index.json';
import { corpusFile } from './bavli-storage';
import { downloadBytes } from './download-book';
import { AsyncTtlLruCache } from './async-ttl-lru-cache';
import {
  bucket,
  decodeShard,
  dictionaryKey,
  selectStored,
  type Shard,
  type Lexicon,
} from './dictionary-format';
import { logger } from './logger';

// Keep at most one compressed copy of each immutable object (~38 MB total).
// Only the hottest shards need to stay expanded as JS strings and objects.
const objects = new AsyncTtlLruCache<Buffer>(112, 24 * 3600_000);
const shards = new AsyncTtlLruCache<Shard>(16, 6 * 3600_000);
const backoff = new Map<string, number>();

export function localEntries(
  name: 'jastrow' | 'bdb',
  query: string,
  rid?: string,
): Promise<DictionaryEntry[] | undefined>;
export function localEntries(
  name: 'ben-yehuda',
  query: string,
  rid?: string,
): Promise<BenYehudaEntry[] | undefined>;
export async function localEntries(name: Lexicon, query: string, rid?: string) {
  const key = dictionaryKey(query);
  if (!/[א-ת]/.test(key)) return;
  const catalog = index.dictionaries[name].shards;
  const number = bucket(key, catalog.length);
  const meta = catalog[number];
  if (!meta || (backoff.get(meta.digest) ?? 0) > Date.now()) return;
  try {
    const shard = await shards.load(meta.digest, async () => {
      const cached = objects.get(meta.digest);
      const bytes = cached ?? await downloadBytes(corpusFile('dictionaries', meta.digest), meta.bytes);
      const decoded = decodeShard(bytes, meta, name, number);
      if (!cached) objects.set(meta.digest, bytes);
      return decoded;
    }).value;
    if (!Object.hasOwn(shard.entries, key)) return;
    const matches = selectStored(shard.entries[key], query, rid);
    // Unindexed inflections, unknown IDs and gaps still get live recovery.
    return matches.length ? matches : undefined;
  } catch {
    if ((backoff.get(meta.digest) ?? 0) <= Date.now()) {
      logger.warn({ name, number }, 'Dictionary shard unavailable; using live lookup for 30 seconds');
      backoff.set(meta.digest, Date.now() + 30_000);
    }
    return;
  }
}
