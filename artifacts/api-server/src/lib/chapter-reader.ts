import index from '../data/chapter-index.json';
import { AsyncTtlLruCache } from './async-ttl-lru-cache';
import { corpusFile } from './bavli-storage';
import { downloadBook } from './download-book';
import { editions, type Chapter, type Edition } from './chapter-format';
import { logger } from './logger';

const books = new AsyncTtlLruCache<Record<string, Chapter>>(16, 6 * 3600_000);
const unavailableUntil = new Map<string, number>();

function metadata(title: string) {
  if (!Object.hasOwn(index.books, title)) return;
  return index.books[title as keyof typeof index.books];
}

export function mishnahTitle(ref: string) {
  return ref === 'Mishnah_Avot' ? 'Pirkei Avot' : ref.replaceAll('_',' ');
}

export function chapterCounts(title: string) { return metadata(title)?.counts; }

export function chapterEditions(title: string, chapter: number) {
  const meta = metadata(title);
  if (!meta?.counts[chapter - 1]) return;
  const he = (meta.overrides as Record<string,string>)[chapter] ?? meta.he;
  return { hebrew: editions[he as Edition], english: editions[meta.en as Edition] };
}

export async function readChapter(title: string, chapter: number) {
  const meta = metadata(title);
  if (!meta?.counts[chapter - 1] || (unavailableUntil.get(title) ?? 0) > Date.now()) return;
  const collection = meta.he === 'mam' ? 'tanakh' : 'mishnah';
  try {
    const pages = await books.load(title, async () => {
      const file = corpusFile(collection, meta.digest);
      return downloadBook(file, title, meta, meta.counts.length);
    }).value;
    return pages[chapter];
  } catch {
    if ((unavailableUntil.get(title) ?? 0) <= Date.now()) {
      logger.warn({title}, 'Stored chapter unavailable; using live text for 30 seconds');
      unavailableUntil.set(title, Date.now() + 30_000);
    }
    return;
  }
}
