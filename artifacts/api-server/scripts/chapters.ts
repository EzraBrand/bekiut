// From workspace root: scripts/node_modules/.bin/tsx artifacts/api-server/scripts/chapters.ts [--upload]
// The checked-in catalog pins editions and GCS paths, not the text itself.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { ALL_BIBLE_BOOKS } from '../../../lib/shared-data/src/bible-books';
import { MISHNAH_ONLY_TRACTATES } from '../../../lib/shared-data/src/tractates';
import { corpusFile } from '../src/lib/bavli-storage';
import { digestOf, decodeBook } from '../src/lib/bavli-format';
import { editions, validateChapter, type Edition, type Collection, type Chapter } from '../src/lib/chapter-format';
import catalog from './chapter-sources.json';

const target = new URL('../src/data/chapter-index.json', import.meta.url);
const directory = process.argv.find(x => x.startsWith('--source-dir='))?.slice(13);
const jobs: Array<{collection:Collection; title:string; digest:string; bytes:Buffer; count:number}> = [];
const books: Record<string, {digest:string; bytes:number; counts:number[]; en:Edition; he:Edition; overrides:Record<string,Edition>}> = {};
for (const row of catalog) {
  const [kind, section, title, english] = row;
  const collection:Collection = kind === 'Tanakh' ? 'tanakh' : 'mishnah';
  const he = collection === 'tanakh' ? 'mam' : 'torat';
  const en = english as Edition;
  async function load(language:string, edition:Edition) {
    const [version,license] = editions[edition];
    const path = ['json',kind,section,title,language,`${version}.json`];
    const url = 'https://storage.googleapis.com/sefaria-export/'+path.map(encodeURIComponent).join('/');
    const raw = directory ? await readFile(join(directory,path.join('_')),'utf8') : await fetch(url,{signal:AbortSignal.timeout(30000)}).then(r=>{
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.text();
    });
    const data = JSON.parse(raw);
    if (data.title !== title || data.versionTitle !== version || data.license !== license || data.language !== language.slice(0,2).toLowerCase() || !Array.isArray(data.text)) throw new Error(`Review source ${url}`);
    return data.text as string[][];
  }
  const [source,translation] = await Promise.all([load('Hebrew',he),load('English',en)]);
  const overrides:Record<string,Edition> = {};
  if (title === 'Mishnah Bikkurim' && source.length === 3) {
    source.push((await load('Hebrew','vocalized'))[3]);
    overrides['4'] = 'vocalized';
  }
  if (!source.length || source.length !== translation.length || Object.hasOwn(books,title)) throw new Error(`Invalid book: ${title}`);
  const pages:Record<string,Chapter> = {};
  const counts = source.map((lines,i)=>{
    pages[i+1] = validateChapter(title,i+1,lines,translation[i]);
    return lines.length;
  });
  const bytes = gzipSync(JSON.stringify({version:1,title,pages}),{level:9});
  const digest = digestOf(bytes);
  books[title] = {digest,bytes:bytes.length,counts,he,en,overrides};
  jobs.push({collection,title,digest,bytes,count:counts.length});
}
for (const book of [...ALL_BIBLE_BOOKS,...Object.values(MISHNAH_ONLY_TRACTATES).flat()]) {
  const title = book.name === 'Avot' ? 'Pirkei Avot' : book.sefaria.replaceAll('_',' ');
  if (books[title]?.counts.length !== book.chapters) throw new Error(`Check navigation: ${title} ${book.chapters} vs ${books[title]?.counts.length}`);
}
for (const collection of ['mishnah','tanakh']) {
  const batch = jobs.filter(j=>j.collection===collection);
  const chapters = batch.reduce((n,j)=>n+j.count,0);
  if (collection === 'mishnah' ? batch.length!==63 || chapters!==525 : batch.length!==39 || chapters!==929) throw new Error('Missing chapters');
  console.log(collection, batch.length, chapters, batch.reduce((n,j)=>n+j.bytes.length,0));
}
if (process.argv.includes('--upload')) {
  let cursor=0;
  await Promise.all(Array.from({length:6},async()=>{
    while(cursor<jobs.length) {
      const job=jobs[cursor++];
      const file=corpusFile(job.collection,job.digest);
      try {
        await file.save(job.bytes,{resumable:false,contentType:'application/gzip',preconditionOpts:{ifGenerationMatch:0}});
      } catch(error) {
        if ((error as {code?:number}).code !== 412) throw error;
      }
      const [stored]=await file.download();
      decodeBook(stored,job.digest,job.title,job.count);
      console.log('Verified',job.title);
    }
  }));
  const tmp=new URL(`./chapter-index.${process.pid}.tmp`,target);
  await writeFile(tmp,JSON.stringify({generatedAt:new Date().toISOString(),editions,books},null,2)+'\n');
  await rename(tmp,target);
}
