// Writes the static files of the Bible, Mishnah, Yerushalmi and Mishneh Torah:
//   texts/bible/<Book>/<chapter>.json, texts/mishnah/<Tractate>/<chapter>.json,
//   texts/yerushalmi/<Tractate>/<chapter>.json (all its halakhot),
//   texts/rambam/<Hilchot>/<chapter>.json, and an index with the counts.
// Editions, exceptions and checks are those of the live site's own snapshots
// (artifacts/api-server/scripts/chapters.ts and study-books.ts). The text stays
// as in Sefaria's export; artifacts/chavrutai/src/lib/stored-texts.ts reads it.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import chapterSources from "../artifacts/api-server/scripts/chapter-sources.json";
import chapterIndex from "../artifacts/api-server/src/data/chapter-index.json";
import studyIndex from "../artifacts/api-server/src/data/study-index.json";
import { editions, validateChapter, type Edition } from "../artifacts/api-server/src/lib/chapter-format";
import { ALL_BIBLE_BOOKS } from "../lib/shared-data/src/bible-books";
import shapes from "../lib/shared-data/src/data/yerushalmi-shapes.json";
import { RAMBAM_BOOKS, RAMBAM_PREFATORY } from "../lib/shared-data/src/rambam-data";
import { MISHNAH_ONLY_TRACTATES, getMishnahTractateSlug } from "../lib/shared-data/src/tractates";
import { download } from "./talmud-files.mts";

const EXPORT_URL = "https://storage.googleapis.com/sefaria-export/json/";
const CATALOG_URL = "https://raw.githubusercontent.com/Sefaria/Sefaria-Export/master/books.json";
const PARALLEL_DOWNLOADS = 6;

type Version = readonly string[]; // Title and licence.
type StudyEdition = keyof typeof studyIndex.titles;

async function inParallel<T>(items: T[], work: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: PARALLEL_DOWNLOADS }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
  }));
}

async function edition(url: string, title: string, language: string, [versionTitle, license]: Version): Promise<any[]> {
  const data = await download(url);
  if (data.title !== title || data.versionTitle !== versionTitle || data.license !== license ||
      data.language !== language.slice(0, 2).toLowerCase() || !Array.isArray(data.text)) {
    throw new Error(`Check the edition and the licence: ${url}`);
  }
  return data.text;
}

async function save(dist: string, name: string, content: unknown) {
  const file = path.join(dist, "texts", `${name}.json`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(content));
}

function expect(what: string, found: number, wanted: number) {
  if (found !== wanted) throw new Error(`${what}: ${found}, but ${wanted} expected`);
  console.log(`${what}: ${found}`);
}

async function writeBibleAndMishnah(dist: string) {
  const mishnah = Object.values(MISHNAH_ONLY_TRACTATES).flat();
  const books = [
    ...ALL_BIBLE_BOOKS.map(book => ({ title: book.sefaria.replaceAll("_", " "), chapters: book.chapters, folder: `bible/${book.slug}` })),
    ...mishnah.map(tractate => ({
      title: tractate.name === "Avot" ? "Pirkei Avot" : tractate.sefaria.replaceAll("_", " "),
      chapters: tractate.chapters, folder: `mishnah/${getMishnahTractateSlug(tractate.name)}`,
    })),
  ];
  const mishnahCounts: Record<string, number[]> = {};
  let written = 0;

  await inParallel(books, async ({ title, chapters, folder }) => {
    const row = chapterSources.find(source => source[2] === title);
    const known = chapterIndex.books[title as keyof typeof chapterIndex.books];
    if (!row || !known) throw new Error(`No source for ${title}`);
    const load = (language: string, key: string) => {
      const version = editions[key as Edition];
      const url = EXPORT_URL + [row[0], row[1], title, language, `${version[0]}.json`].map(encodeURIComponent).join("/");
      return edition(url, title, language, version);
    };
    const [hebrew, english] = await Promise.all([load("Hebrew", known.he), load("English", known.en)]);
    const overrides = known.overrides as Record<string, string>;
    // Torat Emet ends at Bikkurim 3.
    if (title === "Mishnah Bikkurim" && hebrew.length === 3) hebrew.push((await load("Hebrew", overrides["4"]))[3]);
    if (hebrew.length !== chapters || english.length !== chapters) throw new Error(`Wrong number of chapters: ${title}`);

    for (let i = 0; i < chapters; i++) {
      const page = validateChapter(title, i + 1, hebrew[i], english[i]);
      await save(dist, `${folder}/${i + 1}`, {
        editions: { hebrew: editions[(overrides[i + 1] ?? known.he) as Edition], english: editions[known.en as Edition] },
        hebrew: page.he, english: page.text,
      });
      written++;
    }
    if (folder.startsWith("mishnah/")) mishnahCounts[folder.slice("mishnah/".length)] = hebrew.map(chapter => chapter.length);
  });
  await save(dist, "mishnah/index", mishnahCounts);
  expect("Bible and Mishnah chapters", written, books.reduce((sum, book) => sum + book.chapters, 0));
}

async function writeRambamAndYerushalmi(dist: string) {
  const catalog: any[] = (await download(CATALOG_URL)).books;
  const load = (title: string, language: string, key: StudyEdition) => {
    const version = studyIndex.titles[key];
    const row = catalog.find(book => book.title === title && book.language === language && book.versionTitle === version[0]);
    if (!row?.json_url.startsWith(EXPORT_URL)) throw new Error(`Not in Sefaria's catalog: ${title}, ${version[0]}`);
    return edition(row.json_url, title, language, version);
  };
  const known = studyIndex.books as unknown as Record<string, { he: StudyEdition; en: StudyEdition; count: number }>;

  const hilchot = [...RAMBAM_PREFATORY, ...RAMBAM_BOOKS.flatMap(book => book.hilchot)];
  const rambamCounts: Record<string, number[]> = {};
  let chapters = 0;
  await inParallel(hilchot, async info => {
    const title = info.sefaria;
    const { he, en } = known[title];
    let [hebrew, english] = await Promise.all([load(title, "Hebrew", he), load(title, "English", en)]);
    if (info.isFlat) [hebrew, english] = [[hebrew], [english]];
    // Touger's export has no text for the Haggadah chapter.
    const haggadah = title === "Mishneh Torah, Leavened and Unleavened Bread";
    if (haggadah) {
      hebrew.push((await load(title, "Hebrew", "wiki"))[8]);
      english.push((await load(title, "English", "nataf"))[8]);
    }
    if (hebrew.length !== info.chapters || english.length !== info.chapters) throw new Error(`Wrong number of chapters: ${title}`);
    for (let i = 0; i < info.chapters; i++) {
      // This chapter mixes editions at Sefaria, so the app asks Sefaria for it.
      if (title === "Mishneh Torah, Torah Study" && i === 6) continue;
      const page = validateChapter(title, i + 1, hebrew[i], english[i]);
      const special = haggadah && i === 8;
      await save(dist, `rambam/${info.slug}/${i + 1}`, {
        editions: { hebrew: studyIndex.titles[special ? "wiki" : he], english: studyIndex.titles[special ? "nataf" : en] },
        hebrew: page.he, english: page.text,
      });
      chapters++;
    }
    rambamCounts[info.slug] = hebrew.map(chapter => chapter.length);
  });
  await save(dist, "rambam/index", rambamCounts);
  expect("Mishneh Torah chapters", chapters, hilchot.reduce((sum, info) => sum + known[info.sefaria].count, 0));

  // These also mix editions at Sefaria.
  const mixed = new Set(["Jerusalem_Talmud_Shabbat.16.3", "Jerusalem_Talmud_Beitzah.1.1", "Jerusalem_Talmud_Sanhedrin.6.6"]);
  const tractates = Object.entries(shapes as Record<string, number[][]>);
  let halakhot = 0;
  await inParallel(tractates, async ([key, shape]) => {
    const title = key.replaceAll("_", " ");
    const [hebrew, english] = await Promise.all([load(title, "Hebrew", "gugHe"), load(title, "English", "gugEn")]);
    if (hebrew.length !== shape.length || english.length !== shape.length) throw new Error(`Wrong number of chapters: ${title}`);
    for (const [i, counts] of shape.entries()) {
      const stored: Record<string, { hebrew: string[]; english: string[] }> = {};
      for (const [j, count] of counts.entries()) {
        const ref = `${i + 1}.${j + 1}`;
        const he = hebrew[i][j] ?? [], text = english[i][j] ?? [];
        const knownGap = (key === "Jerusalem_Talmud_Niddah" && i === 3 && j >= 1) || (key === "Jerusalem_Talmud_Ketubot" && ref === "4.5");
        if (mixed.has(`${key}.${ref}`) || (knownGap && !he.length && !text.length)) continue;
        if (he.length !== count) throw new Error(`Wrong number of sections: ${title} ${ref}`);
        const page = validateChapter(title, i + 1, he, text);
        stored[j + 1] = { hebrew: page.he, english: page.text };
        halakhot++;
      }
      if (!Object.keys(stored).length) continue;
      await save(dist, `yerushalmi/${key}/${i + 1}`, {
        editions: { hebrew: studyIndex.titles.gugHe, english: studyIndex.titles.gugEn }, halakhot: stored,
      });
    }
  });
  expect("Yerushalmi halakhot", halakhot, tractates.reduce((sum, [key]) => sum + known[key].count, 0));
}

/** Any failed check stops the build. */
export async function writeChapterFiles(dist: string) {
  await writeBibleAndMishnah(dist);
  await writeRambamAndYerushalmi(dist);
}
