import { describe, expect, it } from "vitest";
import { parseWeeklyParsha } from "./weekly-parsha";

describe("weekly parsha", () => {
  const item = {
    title: { en: "Parashat Hashavua" },
    displayValue: { en: "Vayera", he: "וירא" },
    ref: "Genesis 18:1-22:24", heRef: "בראשית י״ח:א׳-כ״ב:כ״ד",
  };
  it("preserves the full range and links to its first verse", () => {
    expect(parseWeeklyParsha({ calendar_items: [item] })).toEqual({
      titleEn: "Vayera", titleHe: "וירא", ref: item.ref, heRef: item.heRef,
      href: "/bible/Genesis/18#1",
    });
  });
  it("handles combined portions and openings mid-chapter", () => {
    expect(parseWeeklyParsha({ calendar_items: [{
      ...item, displayValue: { en: "Matot-Masei", he: "מטות־מסעי" },
      ref: "Numbers 30:2-36:13",
    }] }).href).toBe("/bible/Numbers/30#2");
  });
  it("rejects missing portions and invalid references", () => {
    expect(() => parseWeeklyParsha({ calendar_items: [] })).toThrow();
    expect(() => parseWeeklyParsha({ calendar_items: [{ ...item, ref: "bad" }] })).toThrow();
  });
});

it('shares one daily fetch between widgets, rolls over at Jerusalem midnight and discards failures', async () => {
  const {vi} = await import('vitest');
  const {getWeeklyParsha,getDafYomi} = await import('./weekly-parsha');
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-20T21:59:00Z'));
  const request = vi.fn().mockImplementation(async () => Response.json({calendar_items:[
    {title:{en:'Daf Yomi'},displayValue:{en:'Berakhot 2a'},ref:'Berakhot 2a'},
    {title:{en:'Parashat Hashavua'},displayValue:{en:'Test',he:'א'},ref:'Genesis 1:1',heRef:'א'},
  ]}));
  request.mockResolvedValueOnce(Response.json({}));
  vi.stubGlobal('fetch',request);
  try {
    await expect(getDafYomi()).rejects.toThrow();
    await Promise.all([getWeeklyParsha(), getDafYomi()]);
    expect((await getDafYomi()).date).toBe('2026-12-20');
    expect(request).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(120000);
    expect((await getDafYomi()).date).toBe('2026-12-21');
    expect(request).toHaveBeenCalledTimes(3);
  } finally { vi.useRealTimers(); vi.unstubAllGlobals(); }
});
