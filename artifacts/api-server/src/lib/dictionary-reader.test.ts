import { expect, it, vi } from 'vitest';
import { Readable } from 'node:stream';
import { localEntries } from './dictionary-reader';
import { corpusFile } from './bavli-storage';
import index from '../data/dictionary-index.json';

vi.mock('./bavli-storage', () => ({
  corpusFile: vi.fn(() => ({ createReadStream: () => Readable.from([Buffer.from('truncated')]) })),
}));
vi.mock('./logger', () => ({ logger: { warn: vi.fn() } }));

it('allows live recovery for a corrupt shard and backs off only that shard', async () => {
  expect(await localEntries('jastrow', 'not-hebrew')).toBeUndefined();
  expect(corpusFile).not.toHaveBeenCalled();
  expect(await localEntries('jastrow', 'אב')).toBeUndefined();
  expect(await localEntries('jastrow', 'אָב II')).toBeUndefined();
  expect(corpusFile).toHaveBeenCalledTimes(1);
  expect(await localEntries('bdb', 'אב')).toBeUndefined();
  expect(corpusFile).toHaveBeenCalledTimes(2);
});

it('pins coverage across the three dictionaries', () => {
  expect(index.dictionaries.jastrow.entries).toBeGreaterThan(32500);
  expect(index.dictionaries.bdb.entries).toBeGreaterThanOrEqual(11015);
  expect(index.dictionaries['ben-yehuda'].entries).toBeGreaterThanOrEqual(21999);
  expect(index.linked).toBeGreaterThan(110000);
  for (const dictionary of Object.values(index.dictionaries)) {
    for (const shard of dictionary.shards) {
      expect(shard.keys).toBeGreaterThan(0);
      expect(shard.digest).toMatch(/^[0-9a-f]{64}$/);
    }
  }
});
