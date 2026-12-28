// scripts/node_modules/.bin/tsx artifacts/api-server/scripts/dictionaries.ts /path/to/bson [--upload]
import { writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { SefariaAPI } from '../src/storage';
import { adaptBenYehudaWords } from '../src/lib/ben-yehuda';
import { corpusFile } from '../src/lib/bavli-storage';
import { digestOf } from '../src/lib/bavli-format';
import {
  names,
  bucket,
  dictionaryKey,
  decodeShard,
  selectStored,
  type Lexicon,
  type Shard,
  type ShardMeta,
  type StoredEntry,
} from '../src/lib/dictionary-format';
import { citations, documents, linkParagraph } from './dictionary-source';

const dir = process.argv[2];
const links = await citations(join(dir, 'marked_up_text_chunks.bson'));
const api = new SefariaAPI();
const counts = { jastrow: 32, bdb: 16, 'ben-yehuda': 64 };
const dictionaries = Object.keys(names) as Lexicon[];
const rows = new Map(dictionaries.map((d) => [d, new Map<string, StoredEntry>()]));
const gaps: string[] = [];
let linked = 0;
for await (const doc of documents(join(dir, 'lexicon_entry.bson'), Object.values(names))) {
  const d = dictionaries.find((key) => names[key] === doc.parent_lexicon);
  if (!d) continue;
  const { rid, headword } = doc;
  if (!headword || !rid || rows.get(d)!.has(rid)) throw new Error(`Bad identity ${d} ${rid}`);
  let row: StoredEntry;
  if (d === 'ben-yehuda') {
    row = adaptBenYehudaWords([doc])[0];
    row.content.definition = row.content.definition.map((p, i) => {
      const spans = links.get(`${names[d]}, ${headword} ${i + 1}`);
      if (!spans) return p;
      const heading = i === 0 ? `<big><strong dir="rtl">${headword}</strong></big> ` : '';
      const result = linkParagraph(p, heading, spans);
      linked += result.linked;
      return result.html;
    });
    if (!row.content.definition.some((p) => p.trim())) {
      gaps.push(rid);
      continue;
    }
  } else {
    const alt = doc.alt_headwords
      ?.map((a: string | { word: string }) => (typeof a === 'string' ? a : a.word))
      .filter(Boolean);
    row = api.mapEntry({ ...doc, alt_headwords: alt });
    if (!row.content.senses.some((s) => s.definition.trim())) {
      gaps.push(rid);
      continue;
    }
  }
  rows.get(d)!.set(rid, row);
}
console.log({ linked, gaps, counts: dictionaries.map((d) => [d, rows.get(d)!.size]) });
const jobs: { bytes: Buffer; meta: ShardMeta; d: Lexicon; number: number }[] = [];
const catalog: Record<string, unknown> = {};
for (const d of dictionaries) {
  const records = rows.get(d)!;
  const shards: Shard[] = Array.from({ length: counts[d] }, (_, number) => ({
    dictionary: d,
    number,
    entries: Object.create(null),
  }));
  const group = (key: string) => shards[bucket(key, shards.length)].entries;
  for (const row of [...records.values()].sort((a, b) => (a.rid! < b.rid! ? -1 : 1))) {
    const words = [row.headword, ...('alt_headwords' in row ? (row.alt_headwords ?? []) : [])];
    for (const key of new Set(words.map(dictionaryKey))) {
      if (key) (group(key)[key] ??= []).push(row);
    }
  }
  for (const row of records.values()) {
    const key = dictionaryKey(row.headword);
    if (!selectStored(group(key)[key] ?? [], row.headword, row.rid).includes(row))
      throw new Error(`Unreachable ${row.rid}`);
  }
  const metas = shards.map((shard) => {
    const bytes = gzipSync(JSON.stringify(shard));
    const meta = { digest: digestOf(bytes), bytes: bytes.length, keys: Object.keys(shard.entries).length };
    decodeShard(bytes, meta, d, shard.number);
    jobs.push({ bytes, meta, d, number: shard.number });
    return meta;
  });
  console.log(
    d,
    records.size,
    metas.reduce((n, m) => n + m.bytes, 0),
    'compressed bytes',
  );
  catalog[d] = { entries: records.size, shards: metas };
}
if (process.argv.includes('--upload')) {
  if (
    rows.get('jastrow')!.size < 32500 ||
    rows.get('bdb')!.size < 11000 ||
    rows.get('ben-yehuda')!.size < 21990 ||
    linked < 110000
  )
    throw new Error('Investigate source coverage');
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (cursor < jobs.length) {
        const { meta, bytes, d, number } = jobs[cursor++];
        const file = corpusFile('dictionaries', meta.digest);
        try {
          await file.save(bytes, {
            resumable: false,
            contentType: 'application/gzip',
            preconditionOpts: { ifGenerationMatch: 0 },
          });
        } catch (e) {
          if ((e as { code?: number }).code !== 412) throw e;
        }
        const [stored] = await file.download();
        decodeShard(stored, meta, d, number);
      }
    }),
  );
  const target = new URL('../src/data/dictionary-index.json', import.meta.url);
  const tmp = new URL(`./dictionary-index.${process.pid}.tmp`, target);
  await writeFile(
    tmp,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: 'https://storage.googleapis.com/sefaria-mongo-backup/dump_small.tar.gz',
        linked,
        gaps,
        dictionaries: catalog,
      },
      null,
      2,
    ) + '\n',
  );
  await rename(tmp, target);
  console.log('Verified all', jobs.length, 'objects');
}
