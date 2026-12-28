import { describe, it, expect } from 'vitest';
import { gzipSync } from 'node:zlib';
import { digestOf } from './bavli-format';
import { bucket, decodeShard, dictionaryKey, selectStored } from './dictionary-format';

const make = (headword: string, rid: string) => ({
  headword,
  rid,
  parent_lexicon: 'Jastrow Dictionary',
  content: { senses: [{ definition: 'entry' }] },
});
const rows = [
  make('אָב I', 'A00013'),
  make('אָב II', 'A00014'),
  make('אָב II ²', 'A00015'),
  make('אֵב', 'A00016'),
];

describe('stored dictionary index', () => {
  it('keeps editorial signs and homograph numbers out of the lookup key', () => {
    for (const query of ['*אָב I', 'אב', 'אָב II ²', 'אב²', 'אַב־', 'אֵב']) {
      expect(dictionaryKey(query)).toBe('אב');
      expect(bucket(dictionaryKey(query), 32)).toBe(bucket('אב', 32));
    }
    expect(dictionaryKey('אַב בַּיִת')).toBe('אבבית');
  });
  it('returns multiple consonantal results but isolates a requested ID, reading or suffix', () => {
    expect(selectStored(rows, 'אב')).toEqual(rows);
    expect(selectStored(rows, 'אב', 'A00015')).toEqual([rows[2]]);
    expect(selectStored(rows, 'אָב II', 'A00013')).toEqual([]);
    expect(selectStored(rows, 'אב IV')).toEqual([]);
    expect(selectStored(rows, 'אב II ²')).toEqual([rows[2]]);
    expect(selectStored(rows, 'אֵב')).toEqual([rows[3]]);
    expect(selectStored(rows, 'אב', 'A12345')).toEqual([]);
  });
  it('retains exact alternate spellings and distinct BDB roots', () => {
    const entries = [make('הָלַל', 'BDB02419'), make('הָלַל²', 'BDB02421')];
    expect(selectStored(entries, 'הלל²')).toEqual([entries[1]]);
    expect(selectStored(entries, 'הָלַל')).toEqual([entries[0]]);
    const alias = { ...rows[3], alt_headwords: ['אֵיב'] };
    expect(selectStored([alias], 'איב')).toEqual([alias]);
  });
  it('rejects corrupt bytes and cross-dictionary shards', () => {
    const bytes = gzipSync(JSON.stringify({ dictionary: 'jastrow', number: 3, entries: { אב: rows } }));
    const meta = { digest: digestOf(bytes), bytes: bytes.length, keys: 1 };
    expect(decodeShard(bytes, meta, 'jastrow', 3).entries['אב']).toEqual(rows);
    expect(() => decodeShard(bytes, meta, 'bdb', 3)).toThrow();
    expect(() => decodeShard(bytes, meta, 'jastrow', 2)).toThrow();
    expect(() => decodeShard(Buffer.alloc(bytes.length), meta, 'jastrow', 3)).toThrow();
  });
});
