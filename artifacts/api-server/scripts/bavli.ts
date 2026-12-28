// From the workspace root: scripts/node_modules/.bin/tsx artifacts/api-server/scripts/bavli.ts --upload
// Without --upload, check all sources without changing the deployed snapshot.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { SEDER_TRACTATES } from '../../../lib/shared-data/src/tractates';
import { ENGLISH_VERSION, HEBREW_VERSION, LICENSE, enumeratePages, exportIndex, EXPECTED_PAGE_COUNT } from '../../../scripts/src/generate-talmud-excerpts';
import { checkPage, decodeBook, digestOf, type BavliPages } from '../src/lib/bavli-format';
import { bavliFile } from '../src/lib/bavli-storage';

const upload = process.argv.includes('--upload');
const target = new URL('../src/data/bavli-index.json', import.meta.url);
const sources = Object.entries(SEDER_TRACTATES).flatMap(([seder, books]) => books.map(book => ({seder, book})));
const index: Record<string, {digest:string; count:number; bytes:number; english:string; hebrew:string}> = {};
const staged: Buffer[] = [];
const missing: string[] = [];
let total = 0, endings = 0;
for (const {seder, book} of sources) {
  const title = book.name;
  const order = seder === 'tohorot' ? 'Tahorot' : seder[0].toUpperCase() + seder.slice(1);
  async function source(language: string, version: string, code: string) {
    const path = [`Seder ${order}`, title, language, `${version}.json`].map(encodeURIComponent).join('/');
    const url = `https://storage.googleapis.com/sefaria-export/json/Talmud/Bavli/${path}`;
    const directory = process.argv.find(x => x.startsWith('--source-dir='))?.slice(13);
    const data = directory ? JSON.parse(await readFile(join(directory,`${title}.${language}.json`),'utf8')) :
      await fetch(url, {signal:AbortSignal.timeout(45000)}).then(async res => {
        if (!res.ok) throw new Error(`${url}: ${res.status}`);
        return res.json();
      });
    if (data.title !== title || data.versionTitle !== version || data.license !== LICENSE || data.language !== code ||
        data.categories.join('/') !== `Talmud/Bavli/Seder ${order}` || !Array.isArray(data.text)) throw new Error(`Review ${url}`);
    return {url, pages:data.text as string[][]};
  }
  const [en,he] = await Promise.all([source('English',ENGLISH_VERSION,'en'),source('Hebrew',HEBREW_VERSION,'he')]);
  const pages: BavliPages = {};
  for (const key of enumeratePages(book)) {
    const i = exportIndex(parseInt(key),key.endsWith('a') ? 'a' : 'b');
    const ref = `${title} ${key}`;
    if (ref === 'Nazir 33b' && he.pages[i]?.length === 0 && en.pages[i]?.length === 0) { missing.push(ref); continue; }
    const page = checkPage(he.pages[i],en.pages[i],ref);
    endings += page.text.filter(s=>!s.trim()).length;
    pages[key] = page;
    total++;
  }
  const bytes = gzipSync(JSON.stringify({version:1,title,pages}), {level:9});
  const digest = digestOf(bytes);
  index[title] = {digest,count:Object.keys(pages).length,bytes:bytes.length,english:en.url,hebrew:he.url};
  staged.push(bytes);
}
if (total + missing.length !== EXPECTED_PAGE_COUNT || Object.keys(index).length !== 37) throw new Error('Incomplete coverage');
console.log({total, missing, endings, bytes:staged.reduce((n,b)=>n+b.length,0)});
if (upload) {
  const entries = Object.entries(index);
  let cursor = 0;
  await Promise.all(Array.from({length:4}, async () => {
    while (cursor < entries.length) {
      const i = cursor++;
      const [title, meta] = entries[i];
      const file = bavliFile(meta.digest);
      try {
        await file.save(staged[i], {resumable:false,contentType:'application/gzip',preconditionOpts:{ifGenerationMatch:0}});
      } catch (error) {
        if ((error as {code?:number}).code !== 412) throw error;
      }
      const [stored] = await file.download();
      decodeBook(stored, meta.digest, title, meta.count);
      console.log('Verified',title,meta.count);
    }
  }));
  const tmp = new URL(`./bavli-index.${process.pid}.tmp`,target);
  await writeFile(tmp,JSON.stringify({version:1,generatedAt:new Date().toISOString(),english:ENGLISH_VERSION,hebrew:HEBREW_VERSION,license:LICENSE,total,missing,endings,books:index},null,2)+'\n');
  await rename(tmp,target);
}
