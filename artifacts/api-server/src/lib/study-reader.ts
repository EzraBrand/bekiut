import index from '../data/study-index.json';
import type { BavliPages } from './bavli-format';
import { AsyncTtlLruCache } from './async-ttl-lru-cache';
import { downloadBook } from './download-book';
import { corpusFile } from './bavli-storage';
import { logger } from './logger';

const books = new AsyncTtlLruCache<BavliPages>(10, 6 * 3600_000);
const paused = new Map<string, number>();
function metadata(title: string) {
  if (Object.hasOwn(index.books, title)) return index.books[title as keyof typeof index.books];
  return undefined;
}
export function studyCounts(title: string) {
  return metadata(title)?.counts;
}
export function studyEditions(title: string, chapter: number) {
  const meta = metadata(title);
  if (!meta) return;
  const haggadah = title === 'Mishneh Torah, Leavened and Unleavened Bread' && chapter === 9;
  return {
    hebrew: index.titles[haggadah ? 'wiki' : (meta.he as keyof typeof index.titles)],
    english: index.titles[haggadah ? 'nataf' : (meta.en as keyof typeof index.titles)],
  };
}
export async function studyBook(title: string) {
  const meta = metadata(title);
  if (!meta || (paused.get(title) ?? 0) > Date.now()) return;
  try {
    return await books.load(title, async () => {
      const file = corpusFile(title.startsWith('Jerusalem_Talmud_') ? 'yerushalmi' : 'rambam', meta.digest);
      return downloadBook(file, title, meta, meta.count);
    }).value;
  } catch {
    if ((paused.get(title) ?? 0) <= Date.now()) {
      logger.warn({ title }, 'Stored book unavailable; using live text for 30 seconds');
      paused.set(title, Date.now() + 30_000);
    }
    return;
  }
}
