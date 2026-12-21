import { expect, it, vi } from 'vitest';
import { isValidPage } from '@workspace/shared-data/talmud-navigation';
import { getDafYomi, getWeeklyParsha } from './weekly-parsha';

it('calculates both links without a network request, even at Jerusalem midnight', () => {
  const fetch = vi.fn(() => { throw new Error('offline'); });
  vi.stubGlobal('fetch',fetch);
  try {
    expect(getDafYomi(new Date('2026-12-20T21:59:59Z')).ref).toBe('Arakhin 33');
    const date = new Date('2026-12-20T22:00:00Z');
    expect(getDafYomi(date)).toMatchObject({date:'2026-12-21',ref:'Arakhin 34',href:'/talmud/Arakhin/34a'});
    expect(getWeeklyParsha(date)).toMatchObject({titleEn:'Vayechi',ref:'Genesis 47:28-50:26',href:'/bible/Genesis/47#28'});
    expect(getDafYomi(new Date('2026-06-30T21:00:00Z')).date).toBe('2026-07-01');
    expect(fetch).not.toHaveBeenCalled();
  } finally { vi.unstubAllGlobals(); }
});

it('uses the Israeli schedule, handles combined and festival readings, and includes today on Shabbat', () => {
  expect(getWeeklyParsha(new Date('2026-05-23T10:00Z')).titleEn).toBe('Nasso');
  expect(getWeeklyParsha(new Date('2026-07-11T10:00Z'))).toMatchObject({titleEn:'Matot-Masei',ref:'Numbers 30:2-36:13',href:'/bible/Numbers/30#2'});
  expect(getWeeklyParsha(new Date('2026-04-04T10:00Z')).ref).toBe('Exodus 33:12-34:26');
  expect(getWeeklyParsha(new Date('2026-10-03T10:00Z')).href).toBe('/bible/Deuteronomy/33#1');
  expect(getWeeklyParsha(new Date('2026-10-03T22:00Z')).href).toBe('/bible/Genesis/1#1');
});

it('links an entire 2,711-day cycle to supported reader pages', () => {
  const exceptions = [];
  for (let i=0;i<2711;i++) {
    const {href} = getDafYomi(new Date(Date.UTC(2020,0,5+i,12)));
    const match = /^\/talmud\/([^/]+)\/(\d+)a$/.exec(href);
    if (!match) exceptions.push(href);
    else if (!isValidPage(match[1],Number(match[2]),'a')) throw new Error(href);
  }
  expect(exceptions).toHaveLength(28);
  expect(exceptions[0]).toBe('/yerushalmi/Shekalim/1.1#1');
  expect(exceptions[21]).toBe('/mishnah/Kinnim/2#1');
  expect(exceptions[27]).toBe('/mishnah/Middot/4#3');
  expect(exceptions.every(path=>/\d+#\d+$/.test(path))).toBe(true);
});
