import { gunzipSync } from 'node:zlib';
import { digestOf } from './bavli-format';
import type { Lexicon, StoredEntry } from './dictionary-lookup';

export * from './dictionary-lookup';
export type Shard = { dictionary: Lexicon; number: number; entries: Record<string, StoredEntry[]> };
export type ShardMeta = { digest: string; bytes: number; keys: number };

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
