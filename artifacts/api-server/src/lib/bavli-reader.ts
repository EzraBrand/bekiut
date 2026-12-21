import index from '../data/bavli-index.json';
import { AsyncTtlLruCache } from './async-ttl-lru-cache';
import { decodeBook, type BavliPages } from './bavli-format';
import { bavliFile } from './bavli-storage';
import { logger } from './logger';

const books = new AsyncTtlLruCache<BavliPages>(8, 6 * 60 * 60 * 1000);
const unavailableUntil = new Map<string, number>();
const gaps = new Set<string>(index.missing);

async function download(title: keyof typeof index.books) {
  const meta = index.books[title];
  const stream = bavliFile(meta.digest).createReadStream({decompress:false});
  const timer = setTimeout(() => stream.destroy(new Error('Storage deadline exceeded')), 6000);
  try {
    const parts: Buffer[] = [];
    let size = 0;
    for await (const part of stream) {
      size += part.length;
      if (size > meta.bytes) throw new Error('Unexpected object length');
      parts.push(part);
    }
    return decodeBook(Buffer.concat(parts), meta.digest, title, meta.count);
  } finally {
    clearTimeout(timer);
  }
}

export function cachedBavliPage(title: string, key: string) {
  return books.get(title)?.[key];
}

export async function readBavliPage(title: string, key: string) {
  if (!Object.hasOwn(index.books, title) || gaps.has(`${title} ${key}`)) return;
  if ((unavailableUntil.get(title) ?? 0) > Date.now()) return;
  try {
    const pages = await books.load(title, () => download(title as keyof typeof index.books)).value;
    return pages[key];
  } catch {
    // Never cache a failed download as a missing page or log storage credentials.
    if ((unavailableUntil.get(title) ?? 0) <= Date.now()) {
      logger.warn({title}, 'Bavli snapshot unavailable; using live text for 30 seconds');
      unavailableUntil.set(title, Date.now() + 30_000);
    }
    return;
  }
}
