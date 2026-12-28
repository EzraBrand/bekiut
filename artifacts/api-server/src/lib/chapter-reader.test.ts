import { expect, it, vi } from 'vitest';
import index from '../data/chapter-index.json';
import { ALL_BIBLE_BOOKS } from '@workspace/shared-data/bible-books';
import { MISHNAH_ONLY_TRACTATES } from '@workspace/shared-data/tractates';
import { validateChapter } from './chapter-format';
import { chapterCounts, chapterEditions, mishnahTitle, readChapter } from './chapter-reader';
import { downloadBook } from './download-book';

vi.mock('./download-book', () => ({downloadBook: vi.fn()}));
vi.mock('./bavli-storage', () => ({corpusFile: vi.fn()}));
vi.mock('./logger', () => ({logger:{warn:vi.fn()}}));

it('covers every reader chapter and the full Mishnah collection', () => {
  for (const b of ALL_BIBLE_BOOKS) expect(chapterCounts(b.name)).toHaveLength(b.chapters);
  for (const b of Object.values(MISHNAH_ONLY_TRACTATES).flat()) expect(chapterCounts(mishnahTitle(b.sefaria))).toHaveLength(b.chapters);
  const books = Object.values(index.books);
  expect(books).toHaveLength(102);
  expect(books.filter(b=>b.he==='torat').flatMap(b=>b.counts)).toHaveLength(525);
  expect(books.filter(b=>b.he==='mam').flatMap(b=>b.counts)).toHaveLength(929);
  expect(chapterEditions('Mishnah Bikkurim',4)?.hebrew[1]).toBe('Public Domain');
  expect(chapterEditions('Mishnah Bikkurim',3)?.hebrew[0]).toBe('Torat Emet 357');
  expect(chapterEditions('Mishnah Shekalim',1)?.english[0]).toContain('Davidson');
});

it('preserves Joshua placeholders but rejects unexpected gaps and mismatched lengths', () => {
  const he = Array(45).fill('א'), en = Array(45).fill('A');
  he[35]=he[36]='—'; en[35]=en[36]='';
  expect(validateChapter('Joshua',21,he,en).text[37]).toBe('A');
  expect(()=>validateChapter('Joshua',20,he,en)).toThrow();
  expect(()=>validateChapter('Genesis',1,['א'],[])).toThrow();
});

it('shares downloads, keeps cache hits available and returns control for live fallback', async () => {
  const page={he:['א'],text:['A']};
  vi.mocked(downloadBook).mockResolvedValueOnce({'1':page}).mockRejectedValueOnce(new Error('offline'));
  expect(await Promise.all([readChapter('Genesis',1),readChapter('Genesis',1)])).toEqual([page,page]);
  expect(await readChapter('Mishnah Peah',1)).toBeUndefined();
  expect(await readChapter('Mishnah Peah',2)).toBeUndefined();
  expect(await readChapter('Genesis',1)).toEqual(page);
  expect(downloadBook).toHaveBeenCalledTimes(2);
});
