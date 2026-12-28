import { expect, it, vi } from 'vitest';
import { RAMBAM_BOOKS, RAMBAM_PREFATORY } from '@workspace/shared-data/rambam-data';
import shapes from '@workspace/shared-data/data/yerushalmi-shapes.json';
import index from '../data/study-index.json';
import { studyBook, studyCounts, studyEditions } from './study-reader';
import { downloadBook } from './download-book';
vi.mock('./download-book', () => ({ downloadBook: vi.fn() }));
vi.mock('./bavli-storage', () => ({ corpusFile: vi.fn() }));
vi.mock('./logger', () => ({ logger: { warn: vi.fn() } }));
it('matches the chapter and halakhah navigation in both readers', () => {
  for (const info of [...RAMBAM_PREFATORY, ...RAMBAM_BOOKS.flatMap((b) => b.hilchot)])
    expect(studyCounts(info.sefaria)).toHaveLength(info.chapters);
  for (const [title, chapters] of Object.entries(shapes))
    expect(studyCounts(title)).toEqual(chapters.map((c) => c.length));
  const books = Object.values(index.books);
  expect(books.filter((b) => b.en === 'touger').reduce((n, b) => n + b.count, 0)).toBe(1003);
  expect(books.filter((b) => b.en === 'gugEn').reduce((n, b) => n + b.count, 0)).toBe(2201);
});
it('credits the Haggadah separately and retains mixed-source gaps', async () => {
  const title = 'Mishneh Torah, Leavened and Unleavened Bread';
  expect(studyEditions(title, 8)?.english[0]).toContain('Touger');
  expect(studyEditions(title, 9)?.english[0]).toContain('Nataf');
  expect(studyEditions(title, 9)?.hebrew[1]).toBe('CC-BY-SA');
  vi.mocked(downloadBook).mockResolvedValueOnce({ '1.1': { he: ['א'], text: ['A'] } });
  expect((await studyBook('Jerusalem_Talmud_Shabbat'))?.['16.3']).toBeUndefined();
  expect((await studyBook('Jerusalem_Talmud_Shabbat'))?.['1.1'].text).toEqual(['A']);
  expect(downloadBook).toHaveBeenCalledTimes(1);
});
it('falls back without retrying a failing object on every lookup', async () => {
  vi.mocked(downloadBook).mockClear().mockRejectedValueOnce(new Error('offline'));
  for (let i = 0; i < 2; i++) expect(await studyBook('Jerusalem_Talmud_Berakhot')).toBeUndefined();
  expect(downloadBook).toHaveBeenCalledTimes(1);
});
