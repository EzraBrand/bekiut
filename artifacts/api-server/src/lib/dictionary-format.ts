import type { DictionaryEntry } from '@workspace/db';
import type { BenYehudaEntry } from '@workspace/shared-data/ben-yehuda';
import { gunzipSync } from 'node:zlib';
import { digestOf } from './bavli-format';
import { cleanDictionaryQuery } from './dictionary-recovery';

export const names = {
  jastrow: 'Jastrow Dictionary',
  bdb: 'BDB Dictionary',
  'ben-yehuda': 'Ben Yehuda Dictionary',
} as const;
export type Lexicon = keyof typeof names;
export type StoredEntry = DictionaryEntry | BenYehudaEntry;
export type Shard = { dictionary: Lexicon; number: number; entries: Record<string, StoredEntry[]> };
export type ShardMeta = { digest: string; bytes: number; keys: number };

// The suffix belongs to the identity, not the lookup bucket. Keep both
// primary and alternate spellings in the same index, never overwrite siblings.
const suffix = /(?:\s*[IVXLCDM]+)?(?:\s*[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?$/;
const marks = /[\u0591-\u05c7]/g;
const identity = (s: string) => cleanDictionaryQuery(s).normalize('NFD').replace(/\s+/g, '');
export function dictionaryKey(word: string) {
  return identity(word).replace(suffix, '').replace(marks, '');
}
export function bucket(key: string, count: number) {
  let value = 0;
  for (const ch of key) value = (Math.imul(value, 31) + ch.charCodeAt(0)) >>> 0;
  return value % count;
}

export function selectStored<T extends StoredEntry>(entries: T[], query: string, rid?: string): T[] {
  const wanted = identity(query);
  const candidates = rid ? entries.filter((e) => e.rid === rid) : entries;
  const exact = candidates.filter((e) => identity(e.headword) === wanted);
  if (exact.length && (wanted !== dictionaryKey(query) || rid)) return exact;
  if (wanted.replace(suffix, '') !== wanted) {
    // A numbered homograph must not resolve to another spelling or sibling.
    return candidates.filter((e) => identity(e.headword).replace(marks, '') === wanted.replace(marks, ''));
  }
  const primary = candidates.filter((e) => dictionaryKey(e.headword) === dictionaryKey(query));
  return [...new Set([...exact, ...primary, ...candidates])];
}

export function decodeShard(bytes: Buffer, meta: ShardMeta, dictionary: Lexicon, number: number): Shard {
  if (bytes.length !== meta.bytes || digestOf(bytes) !== meta.digest)
    throw new Error('Dictionary checksum mismatch');
  const shard: Shard = JSON.parse(gunzipSync(bytes, { maxOutputLength: 16 * 1024 * 1024 }).toString());
  if (
    shard.dictionary !== dictionary ||
    shard.number !== number ||
    Object.keys(shard.entries).length !== meta.keys
  ) {
    throw new Error('Unexpected dictionary coverage');
  }
  return shard;
}
