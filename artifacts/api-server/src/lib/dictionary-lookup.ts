// Finds a word in the stored dictionaries. No server code here: the browser and
// the Cloudflare Worker use it too.
import type { DictionaryEntry } from '@workspace/db';
import type { BenYehudaEntry } from '@workspace/shared-data/ben-yehuda';
import { cleanDictionaryQuery } from './dictionary-recovery';

export const names = {
  jastrow: 'Jastrow Dictionary',
  bdb: 'BDB Dictionary',
  'ben-yehuda': 'Ben Yehuda Dictionary',
} as const;
export type Lexicon = keyof typeof names;
export type StoredEntry = DictionaryEntry | BenYehudaEntry;

// Number of static files for each dictionary (cloudflare-trial/dictionary-files.mts):
// about 70 KB each, compressed. The Express server has its own, larger shards.
export const FILE_SHARDS: Record<Lexicon, number> = { jastrow: 160, bdb: 80, 'ben-yehuda': 320 };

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

/** Entries from the static files. Undefined: not stored, so ask Sefaria. */
export async function findStored(
  name: Lexicon,
  query: string,
  rid: string | undefined,
  readFile: (name: string) => Promise<Record<string, StoredEntry[]> | null>,
): Promise<StoredEntry[] | undefined> {
  const key = dictionaryKey(query);
  if (!/[א-ת]/.test(key)) return;
  const shard = await readFile(`dictionaries/${name}/${bucket(key, FILE_SHARDS[name])}`);
  if (!shard || !Object.hasOwn(shard, key)) return;
  const matches = selectStored(shard[key], query, rid);
  return matches.length ? matches : undefined;
}
