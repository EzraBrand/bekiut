export type Collection = 'tanakh' | 'mishnah';
export type Chapter = { he: string[]; text: string[] };
export type Edition = 'mam' | 'koren' | 'torat' | 'kulp' | 'davidson' | 'vocalized';
export const editions = {
  mam: ['Miqra according to the Masorah','CC-BY-SA'],
  koren: ['The Koren Jerusalem Bible','CC-BY-NC'],
  torat: ['Torat Emet 357','CC-BY-NC'],
  kulp: ['Mishnah Yomit by Dr. Joshua Kulp','CC-BY'],
  davidson: ['William Davidson Edition - English','CC-BY-NC'],
  vocalized: ['Version of the Gemara - vocalized','Public Domain'],
} as const;

export function validateChapter(title: string, chapter: number, he: string[], text: string[]): Chapter {
  if (!Array.isArray(he) || !Array.isArray(text) || !he.length || he.length !== text.length) {
    throw new Error(`Unaligned chapter: ${title} ${chapter}`);
  }
  for (let i = 0; i < he.length; i++) {
    // The Masorah and Koren preserve two unpopulated verse numbers here.
    if (title === 'Joshua' && chapter === 21 && [35,36].includes(i) && he[i] === '—' && text[i] === '') continue;
    if (typeof he[i] !== 'string' || !he[i].trim() || typeof text[i] !== 'string' || !text[i].trim()) {
      throw new Error(`Missing segment: ${title} ${chapter}:${i+1}`);
    }
  }
  return {he, text};
}
