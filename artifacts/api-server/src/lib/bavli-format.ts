import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

export interface BavliPage { he: string[]; text: string[] }
export type BavliPages = Record<string, BavliPage>;
export const digestOf = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

// Chapter endings have no translation. Some exports include an empty slot,
// others omit the final slot. Never remove a slot or shift later translations.
export function checkPage(he: string[], text: string[], ref: string): BavliPage {
  if (!Array.isArray(he) || !Array.isArray(text) || !he.length || !text.length || text.length > he.length) {
    throw new Error(`Missing or misaligned page: ${ref}`);
  }
  const aligned = he.map((source, i) => {
    const english = i < text.length ? text[i] : '';
    if (typeof source !== 'string' || !source.trim() || typeof english !== 'string' ||
        (!english.trim() && !source.replace(/[\u0591-\u05c7]/g, '').includes('הדרן'))) {
      throw new Error(`Incomplete segment: ${ref}:${i + 1}`);
    }
    return english;
  });
  return { he, text: aligned };
}

export function decodeBook(bytes: Buffer, digest: string, title: string, count: number): BavliPages {
  if (digestOf(bytes) !== digest) throw new Error('Bavli object integrity mismatch');
  const book = JSON.parse(gunzipSync(bytes, {maxOutputLength: 16 * 1024 * 1024}).toString('utf8'));
  if (book.version !== 1 || book.title !== title || Object.keys(book.pages).length !== count) {
    throw new Error('Unexpected Bavli edition or coverage');
  }
  return book.pages;
}
