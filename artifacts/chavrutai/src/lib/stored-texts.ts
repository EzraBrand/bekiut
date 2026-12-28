// Answers the text requests of the Bible, Mishnah, Yerushalmi and Mishneh Torah
// pages from static files (cloudflare-trial/chapter-files.mts), in the form that
// the routes of the Express server use. The clean-up is the same code, run here.
import { processEnglishText, processHebrewTextCore } from "@workspace/text-processing";
import { ALL_BIBLE_BOOKS, BIBLE_SECTIONS, getBookBySlug } from "@workspace/shared-data/bible-books";
import { getRambamHilchotInfo } from "@workspace/shared-data/rambam-data";
import { getMishnahTractateInfo, getMishnahTractateSlug } from "@workspace/shared-data/tractates";
import { getYerushalmiTractateInfo } from "@workspace/shared-data/yerushalmi-data";
import { isYerushalmiHalakhahMissing } from "@workspace/shared-data/yerushalmi-missing";
// Has no server code in it. Move it to lib/text-processing with the server's removal.
import { processEnglishVerse, processHebrewVerse } from "../../../api-server/src/lib/bible-text-processing";

type Editions = { hebrew: [string, string]; english: [string, string] };
type Sections = { hebrew: string[]; english: string[] };
type StoredChapter = Sections & { editions?: Editions };

async function readFile<T>(name: string): Promise<T | null> {
  const response = await fetch(`/texts/${name}.json`);
  // A server without these files can answer with the app's HTML page.
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) return null;
  return response.json();
}

/** For the few passages that the build leaves out, because they mix editions. */
async function askSefaria(ref: string): Promise<StoredChapter | null> {
  const response = await fetch(`https://www.sefaria.org/api/texts/${encodeURIComponent(ref)}?lang=bi&commentary=0`);
  if (!response.ok) return null;
  const data = await response.json();
  const list = (value: unknown) => (Array.isArray(value) ? value : [value]).map(s => (typeof s === "string" ? s : ""));
  const sections = { hebrew: list(data.he), english: list(data.text) };
  return [...sections.hebrew, ...sections.english].some(s => s.trim()) ? sections : null;
}

const validNumber = (value: string, max: number) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= max;

async function bible(route: string, query: URLSearchParams) {
  if (route === "books") return { books: ALL_BIBLE_BOOKS, sections: BIBLE_SECTIONS };
  const book = getBookBySlug(query.get("book") ?? "");
  if (!book) return null;
  if (route === "chapters") return { chapters: Array.from({ length: book.chapters }, (_, i) => i + 1) };
  const chapter = query.get("chapter") ?? "";
  if (route !== "text" || !validNumber(chapter, book.chapters)) return null;
  const stored = await readFile<StoredChapter>(`bible/${book.slug}/${Number(chapter)}`);
  if (!stored) return null;
  return {
    work: "Bible", editions: stored.editions, book: book.slug, chapter: Number(chapter),
    verses: stored.hebrew.map((hebrew, i) => ({
      verseNumber: i + 1,
      hebrewSegments: processHebrewVerse(hebrew),
      englishSegments: processEnglishVerse(stored.english[i] || ""),
    })),
    sefariaRef: `${book.sefaria}.${Number(chapter)}`, verseCount: stored.hebrew.length,
  };
}

async function mishnah(name: string, chapter: string) {
  const info = getMishnahTractateInfo(name);
  if (!info) return null;
  const slug = getMishnahTractateSlug(info.name);
  if (chapter === "info") {
    const counts = (await readFile<Record<string, number[]>>("mishnah/index"))?.[slug];
    return counts ? { tractate: info.name, chapters: info.chapters, mishnayotPerChapter: counts } : null;
  }
  if (!validNumber(chapter, info.chapters)) return null;
  const stored = await readFile<StoredChapter>(`mishnah/${slug}/${Number(chapter)}`);
  if (!stored) return null;
  return {
    tractate: info.name, chapter: Number(chapter), totalChapters: info.chapters, editions: stored.editions,
    hebrewSections: stored.hebrew.map(s => processHebrewTextCore(s)),
    englishSections: stored.english.map(s => processEnglishText(s)),
    sefariaRef: `${info.sefaria}.${Number(chapter)}`.replace(/_/g, " "),
    mishnayotCount: stored.hebrew.length,
  };
}

async function yerushalmi(name: string, chapter: string, halakhah?: string) {
  const info = getYerushalmiTractateInfo(name);
  if (!info) return null;
  const { default: allShapes } = await import("@workspace/shared-data/data/yerushalmi-shapes.json");
  const shapes = (allShapes as Record<string, number[][]>)[info.sefaria] ?? [];
  if (chapter === "shape") return { shapes };
  if (!halakhah || !validNumber(chapter, info.chapters)) return null;
  const total = shapes[Number(chapter) - 1]?.length ?? 0;
  if (!validNumber(halakhah, total) || isYerushalmiHalakhahMissing(info.name, Number(chapter), Number(halakhah))) return null;

  const base = `${info.sefaria}.${Number(chapter)}.${Number(halakhah)}`;
  const file = await readFile<{ editions: Editions; halakhot: Record<string, Sections> }>(`yerushalmi/${info.sefaria}/${Number(chapter)}`);
  const stored = file?.halakhot[Number(halakhah)];
  const text = stored ?? await askSefaria(base);
  if (!text) return null;
  const count = Math.max(text.hebrew.length, text.english.length);
  const rows = Array.from({ length: count }, (_, i) => i);
  return {
    tractate: info.name, chapter: Number(chapter), halakhah: Number(halakhah),
    editions: stored ? file?.editions : undefined,
    totalChapters: info.chapters, totalHalakhotInChapter: total,
    hebrewSections: rows.map(i => processHebrewTextCore(text.hebrew[i] || "")),
    englishSections: rows.map(i => processEnglishText(text.english[i] || "")),
    sefariaRef: base.replace(/_/g, " "),
    sectionRefs: rows.map(i => `${base}.${i + 1}`),
  };
}

async function rambam(name: string, chapter: string) {
  const info = getRambamHilchotInfo(name);
  if (!info) return null;
  if (chapter === "info") {
    const counts = (await readFile<Record<string, number[]>>("rambam/index"))?.[info.slug];
    return counts ? { hilchot: info.displayName, chapters: info.chapters, halachotPerChapter: counts } : null;
  }
  if (!validNumber(chapter, info.chapters)) return null;
  const ref = info.isFlat ? info.sefaria : `${info.sefaria}.${Number(chapter)}`;
  const text = await readFile<StoredChapter>(`rambam/${info.slug}/${Number(chapter)}`)
    ?? await askSefaria(ref.replaceAll(" ", "_"));
  if (!text) return null;
  // The page itself cleans the English, because it needs the footnotes.
  let english = text.english;
  if (info.isFlat) {
    english = english.slice(0, text.hebrew.length).map((section, i) => i > 0 ? section : section
      .replace(/<b>The Rambam's Introduction<\/b>/, "")
      .replace(/<b>to the Mishneh Torah<\/b>/, ""));
  }
  return {
    hilchot: info.displayName, chapter: Number(chapter), editions: text.editions, totalChapters: info.chapters,
    hebrewSections: text.hebrew.map(s => processHebrewTextCore(s)),
    englishSections: english, sefariaRef: ref, halachotCount: text.hebrew.length,
  };
}

/** The answer to a request such as /api/mishnah/Peah/1. Null: ask the server. */
export async function storedAnswer(url: string): Promise<unknown | null> {
  try {
    const { pathname, searchParams } = new URL(url, window.location.origin);
    const [work, first = "", second = "", third] = pathname.split("/").slice(2).map(decodeURIComponent);
    if (work === "bible") return await bible(first, searchParams);
    if (work === "mishnah") return await mishnah(first, second);
    if (work === "yerushalmi") return await yerushalmi(first, second, third);
    if (work === "rambam") return await rambam(first, second);
  } catch {
    // The server's own answer, or its error message, is the better one.
  }
  return null;
}
