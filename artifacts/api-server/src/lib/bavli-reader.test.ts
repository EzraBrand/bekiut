import { describe, expect, it, vi } from 'vitest';
import { gzipSync } from 'node:zlib';
import { Readable } from 'node:stream';
import index from '../data/bavli-index.json';
import { checkPage, decodeBook, digestOf } from './bavli-format';
import { readBavliPage } from './bavli-reader';
import { bavliFile } from './bavli-storage';

vi.mock('./bavli-storage', () => ({ bavliFile: vi.fn(() => ({
  createReadStream: () => Readable.from([Buffer.from('corrupt')]),
})) }));
vi.mock('./logger', () => ({logger:{warn:vi.fn()}}));

describe('William Davidson snapshot', () => {
  it('accounts for the entire navigation range', () => {
    const books = Object.values(index.books);
    expect(books).toHaveLength(37);
    expect(books.reduce((n, b) => n + b.count, 0)).toBe(5349);
    expect(index.missing).toEqual(['Nazir 33b']);
    expect(index.license).toBe('CC-BY-NC');
  });
  it('preserves untranslated endings without shifting subsequent text', () => {
    const he = ['א','הֲדַרַן','ב','הדרן'];
    expect(checkPage(he,['A','','B'],'test').text).toEqual(['A','','B','']);
    expect(() => checkPage(he,['A'],'test')).toThrow();
    expect(() => checkPage([],[],'test')).toThrow();
  });
  it('rejects corrupted or mislabeled copies', () => {
    const bytes = gzipSync(JSON.stringify({version:1,title:'Arakhin',pages:{'34a':{he:['א'],text:['A']}}}));
    expect(decodeBook(bytes,digestOf(bytes),'Arakhin',1)['34a'].text).toEqual(['A']);
    expect(() => decodeBook(bytes,digestOf(bytes),'Tamid',1)).toThrow();
    expect(() => decodeBook(bytes,'bad','Arakhin',1)).toThrow();
  });
  it('allows live fallback for gaps and limits repeated failures to the affected book', async () => {
    expect(await readBavliPage('Nazir','33b')).toBeUndefined();
    expect(bavliFile).not.toHaveBeenCalled();
    expect(await readBavliPage('Arakhin','34a')).toBeUndefined();
    expect(await readBavliPage('Arakhin','33b')).toBeUndefined();
    expect(bavliFile).toHaveBeenCalledTimes(1);
    expect(await readBavliPage('Niddah','2a')).toBeUndefined();
    expect(bavliFile).toHaveBeenCalledTimes(2);
  });
});
