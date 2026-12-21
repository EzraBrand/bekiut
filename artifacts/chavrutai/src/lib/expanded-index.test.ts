import { expect, it } from 'vitest';
import { loadLexiconIndex, searchHeadwords, normalizeHebrew } from './lexicon-index';

it.each([
  ['jastrow', 32508, '*אֵבוּז'],
  ['bdb', 11015, '(ה)גבול'],
  ['ben-yehuda', 22248, 'אוֹת IV'],
] as const)('groups every %s headword and suggests newly indexed spellings', async (name, total, word) => {
  const index = await loadLexiconIndex(name);
  expect(new Set(index.headwords).size).toBe(total);
  const counts: Record<string, number> = {};
  for (const normalized of index.normalized) counts[normalized[0]] = (counts[normalized[0]] ?? 0) + 1;
  expect(counts).toEqual(index.perLetterCounts);
  expect(Object.keys(counts)).toHaveLength(22);
  expect(searchHeadwords(index, normalizeHebrew(word)).map((hit) => hit.voweled)).toContain(word);
});
