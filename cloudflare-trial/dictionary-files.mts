// Writes the three dictionaries as static files, texts/dictionaries/<name>/<shard>.json.
// Each file holds the entries of many headwords, by their unpointed spelling;
// dictionary-lookup.ts tells the browser which file has a word. Source, clean-up and
// checks are those of the live site's snapshots (artifacts/api-server/scripts/dictionaries.ts).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { citations, documents, linkParagraph } from "../artifacts/api-server/scripts/dictionary-source";
import { adaptBenYehudaWords } from "../artifacts/api-server/src/lib/ben-yehuda";
import {
  bucket, dictionaryKey, FILE_SHARDS, names, selectStored, type Lexicon, type StoredEntry,
} from "../artifacts/api-server/src/lib/dictionary-lookup";
import { SefariaAPI } from "../artifacts/api-server/src/storage";

// The live site's snapshot of 21-Dec-2026 has 32,506, 11,015 and 22,248 entries, and 126,234 links.
const LEAST_ENTRIES: Record<Lexicon, number> = { jastrow: 32_500, bdb: 11_000, "ben-yehuda": 21_990 };
const LEAST_LINKS = 110_000;

const api = new SefariaAPI();
const lexicons = Object.keys(names) as Lexicon[];

async function readEntries(dump: string) {
  const links = await citations(path.join(dump, "marked_up_text_chunks.bson"));
  const rows = new Map(lexicons.map(name => [name, new Map<string, StoredEntry>()]));
  const empty: string[] = [];
  let linked = 0;

  for await (const doc of documents(path.join(dump, "lexicon_entry.bson"), Object.values(names))) {
    const name = lexicons.find(key => names[key] === doc.parent_lexicon);
    if (!name) continue;
    const { rid, headword } = doc;
    if (!headword || !rid || rows.get(name)!.has(rid)) throw new Error(`Bad identity: ${name} ${rid}`);

    let row: StoredEntry;
    let paragraphs: string[];
    if (name === "ben-yehuda") {
      row = adaptBenYehudaWords([doc])[0];
      paragraphs = row.content.definition = row.content.definition.map((paragraph, i) => {
        const spans = links.get(`${names[name]}, ${headword} ${i + 1}`);
        if (!spans) return paragraph;
        const heading = i === 0 ? `<big><strong dir="rtl">${headword}</strong></big> ` : "";
        const result = linkParagraph(paragraph, heading, spans);
        linked += result.linked;
        return result.html;
      });
    } else {
      const alt = doc.alt_headwords
        ?.map((word: string | { word: string }) => (typeof word === "string" ? word : word.word))
        .filter(Boolean);
      row = api.mapEntry({ ...doc, alt_headwords: alt });
      paragraphs = row.content.senses.map(sense => sense.definition);
    }
    if (paragraphs.some(p => p.trim())) rows.get(name)!.set(rid, row);
    else empty.push(rid);
  }

  if (linked < LEAST_LINKS) throw new Error(`Only ${linked} Ben-Yehuda links: check the dump.`);
  console.log(`Ben-Yehuda links: ${linked}; entries with no definition: ${empty.join(", ") || "none"}`);
  return rows;
}

export async function writeDictionaryFiles(dist: string) {
  const dump = process.env.DICTIONARY_DUMP;
  if (!dump) throw new Error("DICTIONARY_DUMP is not set: run build.sh.");
  const rows = await readEntries(dump);

  for (const name of lexicons) {
    const entries = [...rows.get(name)!.values()].sort((a, b) => (a.rid! < b.rid! ? -1 : 1));
    if (entries.length < LEAST_ENTRIES[name]) throw new Error(`${name}: only ${entries.length} entries`);

    const shards = Array.from({ length: FILE_SHARDS[name] }, (): Record<string, StoredEntry[]> => Object.create(null));
    const shardOf = (key: string) => shards[bucket(key, shards.length)];
    for (const entry of entries) {
      const words = [entry.headword, ...("alt_headwords" in entry ? entry.alt_headwords ?? [] : [])];
      for (const key of new Set(words.map(dictionaryKey))) {
        if (key) (shardOf(key)[key] ??= []).push(entry);
      }
    }
    for (const entry of entries) {
      const key = dictionaryKey(entry.headword);
      if (!selectStored(shardOf(key)[key] ?? [], entry.headword, entry.rid).includes(entry)) {
        throw new Error(`Cannot be found by its headword: ${entry.rid}`);
      }
    }

    const folder = path.join(dist, "texts/dictionaries", name);
    await mkdir(folder, { recursive: true });
    let largest = 0;
    for (const [number, shard] of shards.entries()) {
      const content = JSON.stringify(shard);
      largest = Math.max(largest, content.length);
      await writeFile(path.join(folder, `${number}.json`), content);
    }
    console.log(`${name}: ${entries.length} entries in ${shards.length} files; the largest has ${largest} characters`);
  }
}

/** The page /bdb-prefix-test. Its data come from Sefaria's API, one form at a time. */
export async function writeBdbPrefixes(dist: string) {
  // The server's own limit for dictionary calls is 30 in 10 seconds.
  const fetchNow = globalThis.fetch;
  globalThis.fetch = async (input, init) => {
    if (String(input).includes("/v3/texts/BDB")) await new Promise(done => setTimeout(done, 400));
    return fetchNow(input, init);
  };
  try {
    const result = await api.probeBdbPrefixEntries();
    console.log(`BDB prefix forms: ${result.found} of ${result.probed}`);
    const folder = path.join(dist, "texts/dictionaries");
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, "bdb-prefixes.json"), JSON.stringify(result));
  } finally {
    globalThis.fetch = fetchNow;
  }
}
