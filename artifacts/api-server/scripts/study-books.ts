// scripts/node_modules/.bin/tsx artifacts/api-server/scripts/study-books.ts <source-dir> [--upload]
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { RAMBAM_BOOKS, RAMBAM_PREFATORY } from '@workspace/shared-data/rambam-data';
import shapes from '@workspace/shared-data/data/yerushalmi-shapes.json';
import { digestOf, decodeBook, type BavliPages } from '../src/lib/bavli-format';
import { corpusFile } from '../src/lib/bavli-storage';
import { validateChapter } from '../src/lib/chapter-format';

const dir = process.argv[2];
await mkdir(dir, { recursive: true });
const titles = {
  torat363: ['Torat Emet 363', 'CC-BY-NC'],
  torat370: ['Torat Emet 370', 'CC-BY-NC'],
  wiki: ['Wikisource Mishneh Torah', 'CC-BY-SA'],
  touger: ['Mishneh Torah, trans. by Eliyahu Touger. Jerusalem, Moznaim Pub. c1986-c2007', 'CC-BY-NC'],
  nataf: ['Sefaria Edition. Translated by R. Francis Nataf, 2019', 'CC-BY'],
  gugHe: [
    'The Jerusalem Talmud, edition by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
    'CC-BY',
  ],
  gugEn: [
    'The Jerusalem Talmud, translation and commentary by Heinrich W. Guggenheimer. Berlin, De Gruyter, 1999-2015',
    'CC-BY',
  ],
} as const;
type Edition = keyof typeof titles;
const catalog = JSON.parse(await readFile(join(dir, 'books.json'), 'utf8')).books;
async function source(title: string, language: 'Hebrew' | 'English', edition: Edition, extra = false) {
  const [versionTitle, license] = titles[edition];
  const row = catalog.find(
    (b: any) => b.title === title && b.language === language && b.versionTitle === versionTitle,
  );
  if (!row?.json_url.startsWith('https://storage.googleapis.com/sefaria-export/json/'))
    throw Error(`Missing edition: ${title} ${edition}`);
  const path = join(dir, `${extra ? '9' : title}.${language}.json`);
  const raw = await readFile(path, 'utf8').catch(async (err) => {
    if (err.code !== 'ENOENT') throw err;
    const res = await fetch(row.json_url, { signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw Error(`Download failed: ${res.status}`);
    const data = await res.text();
    await writeFile(path, data);
    return data;
  });
  const book = JSON.parse(raw);
  if (
    book.title !== title ||
    book.versionTitle !== versionTitle ||
    book.license !== license ||
    !Array.isArray(book.text)
  )
    throw Error(`Edition drift: ${title} ${edition}`);
  return book.text;
}
const files: {
  title: string;
  collection: 'rambam' | 'yerushalmi';
  bytes: Buffer;
  digest: string;
  count: number;
}[] = [];
const books: Record<string, unknown> = {};
function stage(
  title: string,
  collection: 'rambam' | 'yerushalmi',
  pages: BavliPages,
  counts: number[],
  he: Edition,
  en: Edition,
) {
  const bytes = gzipSync(JSON.stringify({ version: 1, title, pages }));
  const digest = digestOf(bytes),
    count = Object.keys(pages).length;
  decodeBook(bytes, digest, title, count);
  files.push({ title, collection, bytes, digest, count });
  books[title] = { digest, count, bytes: bytes.length, counts, he, en };
}
for (const info of [...RAMBAM_PREFATORY, ...RAMBAM_BOOKS.flatMap((b) => b.hilchot)]) {
  const title = info.sefaria;
  const he: Edition = info.isFlat ? 'wiki' : info.book === 'Sefer Ahavah' ? 'torat370' : 'torat363';
  let a = await source(title, 'Hebrew', he),
    b = await source(title, 'English', 'touger');
  if (info.isFlat) {
    a = [a];
    b = [b];
  }
  if (title === 'Mishneh Torah, Leavened and Unleavened Bread') {
    a.push((await source(title, 'Hebrew', 'wiki', true))[8]);
    b.push((await source(title, 'English', 'nataf', true))[8]);
  }
  if (a.length !== info.chapters || b.length !== info.chapters) throw Error(title);
  const pages: BavliPages = {};
  for (let i = 0; i < a.length; i++) {
    if (title === 'Mishneh Torah, Torah Study' && i === 6) continue; // Live reader uses mixed sources.
    pages[i + 1] = validateChapter(title, i + 1, a[i], b[i]);
  }
  stage(
    title,
    'rambam',
    pages,
    a.map((s: string[]) => s.length),
    he,
    'touger',
  );
}
const mixed = new Set([
  'Jerusalem_Talmud_Shabbat.16.3',
  'Jerusalem_Talmud_Beitzah.1.1',
  'Jerusalem_Talmud_Sanhedrin.6.6',
]);
for (const [key, shape] of Object.entries(shapes)) {
  const title = key.replaceAll('_', ' ');
  const a = await source(title, 'Hebrew', 'gugHe'),
    b = await source(title, 'English', 'gugEn');
  if (a.length !== shape.length || b.length !== shape.length) throw Error(title);
  const pages: BavliPages = {};
  shape.forEach((chapter, i) =>
    chapter.forEach((count, j) => {
      const ref = `${i + 1}.${j + 1}`;
      if (mixed.has(`${key}.${ref}`)) return;
      const he = a[i][j] ?? [],
        text = b[i][j] ?? [];
      if (
        !he.length &&
        !text.length &&
        ((key === 'Jerusalem_Talmud_Niddah' && i === 3 && j >= 1) ||
          (key === 'Jerusalem_Talmud_Ketubot' && ref === '4.5'))
      )
        return;
      if (he.length !== count) throw Error(`${title} ${ref}`);
      pages[ref] = validateChapter(title, i + 1, he, text);
    }),
  );
  stage(
    key,
    'yerushalmi',
    pages,
    shape.map((s) => s.length),
    'gugHe',
    'gugEn',
  );
}
for (const collection of ['rambam', 'yerushalmi']) {
  const set = files.filter((f) => f.collection === collection);
  console.log(
    collection,
    set.length,
    set.reduce((n, f) => n + f.count, 0),
    set.reduce((n, f) => n + f.bytes.length, 0),
  );
}
if (process.argv.includes('--upload')) {
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (cursor < files.length) {
        const job = files[cursor++];
        const file = corpusFile(job.collection, job.digest);
        try {
          await file.save(job.bytes, {
            resumable: false,
            contentType: 'application/gzip',
            preconditionOpts: { ifGenerationMatch: 0 },
          });
        } catch (e) {
          if ((e as { code?: number }).code !== 412) throw e;
        }
        const [stored] = await file.download();
        decodeBook(stored, job.digest, job.title, job.count);
      }
    }),
  );
  const target = new URL('../src/data/study-index.json', import.meta.url);
  const tmp = new URL(`study-index.${process.pid}.tmp`, target);
  await writeFile(tmp, JSON.stringify({ titles, books }, null, 2) + '\n');
  await rename(tmp, target);
  console.log('All objects verified');
}
