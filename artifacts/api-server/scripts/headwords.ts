// Run from workspace root with scripts/node_modules/.bin/tsx and lexicon_entry.bson.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { documents } from './dictionary-source';
import { names, type Lexicon } from '../src/lib/dictionary-format';
import { buildEntryDetail, type SourceEntry } from '@workspace/shared-data/jastrow-index-details';
import { CANONICAL_BASE_URL } from '@workspace/shared-data/brand';
import manifest from '../src/data/dictionary-index.json';

const root = 'artifacts/chavrutai/src/shared/data/lexicon-headwords';
const alphabet = Array.from('אבגדהוזחטיכלמנסעפצקרשת');
const identity = (s: string) => s.normalize('NFD').replace(/\s+/g, '');
const key = (s: string) =>
  s
    .replace(/[\u0591-\u05c7]/g, '')
    .replace(/^[^א-ת]+/, '')
    .replace(/[ךםןףץ]/g, (c) => 'כמנפצ'['ךםןףץ'.indexOf(c)]);
const csv = [['Dictionary', 'Letter', 'Headword', 'Entry ID', 'Bekiut URL']];
const lexicons = Object.keys(names) as Lexicon[];
const entries = new Map(lexicons.map((d) => [d, new Map<string, SourceEntry>()]));
for await (const row of documents(process.argv[2], Object.values(names))) {
  const d = lexicons.find((k) => names[k] === row.parent_lexicon);
  if (!d) continue;
  const id = identity(row.headword);
  if (entries.get(d)!.has(id)) throw new Error('Duplicate headword ' + row.headword);
  entries.get(d)!.set(id, row as SourceEntry);
}
const updates = new Map<string, string>();
for (const d of lexicons) {
  const path =
    d === 'ben-yehuda' ? 'lib/shared-data/src/data/lexicon-headwords/ben-yehuda.json' : `${root}/${d}.json`;
  const old: string[] = JSON.parse(await readFile(path, 'utf8')).headwords;
  const rows = entries.get(d)!;
  const prior = new Set(old.map(identity));
  if (prior.size !== old.length || old.some((w) => !rows.has(identity(w))))
    throw new Error('Index drift: ' + d);
  const available = [...rows.values()].filter((r) => !manifest.gaps.includes(r.rid));
  if (available.length !== manifest.dictionaries[d].entries) throw new Error('Mismatched snapshot');
  const added = available.filter((r) => !prior.has(identity(r.headword)));
  const headwords = old
    .concat(added.map((e) => e.headword))
    .sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : a < b ? -1 : a > b ? 1 : 0));
  const counts: Record<string, number> = {};
  for (const letter of alphabet) {
    const group = headwords.filter((w) => key(w)[0] === letter);
    counts[letter] = group.length;
    const details: Record<string, unknown> = {};
    for (const hw of group) {
      const e = rows.get(identity(hw))!;
      if (d === 'jastrow')
        details[hw] = manifest.gaps.includes(e.rid) ? { status: 'unavailable' } : buildEntryDetail(e);
      if (prior.has(identity(hw))) continue;
      const url = `${CANONICAL_BASE_URL}/${d}?q=${encodeURIComponent(hw)}${d === 'bdb' ? '' : `&rid=${e.rid}`}`;
      csv.push([{ bdb: 'BDB', jastrow: 'Jastrow', 'ben-yehuda': 'Ben-Yehuda' }[d], letter, hw, e.rid, url]);
    }
    if (d === 'jastrow')
      updates.set(
        `${root}/jastrow-entry-details/${letter}.json`,
        JSON.stringify({
          source: manifest.source,
          license: 'Public Domain (Sefaria, London, Luzac, 1903)',
          generatedAt: manifest.generatedAt,
          letter,
          counting:
            'Approximate original-definition word counts including quotations and citations; excludes HTML and headwords.',
          entries: details,
        }) + '\n',
      );
  }
  if (Object.values(counts).reduce((a, b) => a + b) !== headwords.length)
    throw new Error('Unassigned headword');
  updates.set(
    path,
    JSON.stringify(
      {
        _metadata: {
          lexicon: names[d],
          source: manifest.source,
          fetched_at: manifest.generatedAt,
          total_headwords: headwords.length,
          per_letter_counts: counts,
          alphabet,
        },
        headwords,
      },
      null,
      2,
    ) + '\n',
  );
  console.log(d, old.length, added.length, headwords.length, added[0]?.headword);
}
await mkdir('generated-artifacts', { recursive: true });
if (csv.length > 1)
  await writeFile(
    'generated-artifacts/new-dictionary-entries.csv',
    '\ufeff' +
      csv.map((row) => row.map((s) => '"' + s.replaceAll('"', '""') + '"').join(',')).join('\r\n') +
      '\r\n',
  );
for (const [path, content] of updates) await writeFile(path, content);
