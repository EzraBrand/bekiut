import { fetchSefaria } from "./sefaria-fetch";
import { AsyncTtlLruCache } from "./async-ttl-lru-cache";

type CalendarItem = {
  title?: { en?: string };
  displayValue?: { en?: string; he?: string };
  ref?: string;
  heRef?: string;
  url?: string;
};

export function parseWeeklyParsha(input: unknown) {
  if (!input || typeof input !== "object" || !("calendar_items" in input) || !Array.isArray(input.calendar_items)) {
    throw new Error("Invalid Sefaria calendar");
  }
  const data = input as { calendar_items: CalendarItem[] };
  const item = data.calendar_items?.find(item => item.title?.en === "Parashat Hashavua");
  const match = item?.ref?.match(/^(Genesis|Exodus|Leviticus|Numbers|Deuteronomy) (\d+):(\d+)(?:-|$)/);
  if (!match || !item?.displayValue?.en || !item.displayValue.he || !item.heRef) {
    throw new Error("Sefaria calendar has no valid weekly Torah portion");
  }
  return {
    titleEn: item.displayValue.en, titleHe: item.displayValue.he,
    ref: item.ref!, heRef: item.heRef,
    href: `/bible/${match[1]}/${match[2]}#${match[3]}`,
  };
}

const calendar = new AsyncTtlLruCache<{ calendar_items: CalendarItem[]; date: string }>(2, 25 * 3600_000);
const jerusalem = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit",
});

// The two homepage widgets share one request. A new key at local midnight
// prevents yesterday's daf from surviving across a date or DST change.
async function today() {
  const date = jerusalem.format(new Date());
  return calendar.load(date, async () => {
    const [year, month, day] = date.split("-");
    const params = new URLSearchParams({ diaspora: "0", year, month, day });
    const response = await fetchSefaria(`https://www.sefaria.org/api/calendars?${params}`);
    if (!response.ok) throw new Error(`Sefaria calendar HTTP ${response.status}`);
    const data = await response.json() as { calendar_items?: CalendarItem[] } | null;
    if (!Array.isArray(data?.calendar_items) || !data.calendar_items.length) throw new Error("Invalid calendar");
    return { calendar_items: data.calendar_items, date };
  }).value;
}

export async function getWeeklyParsha() {
  const data = await today();
  try { return parseWeeklyParsha(data); }
  catch (error) { calendar.delete(data.date); throw error; }
}

export async function getDafYomi() {
  const data = await today();
  const item = data.calendar_items.find(row => row.title?.en === "Daf Yomi");
  if (!item?.ref || !item.displayValue?.en) {
    calendar.delete(data.date);
    throw new Error("Daf Yomi not found in calendar");
  }
  return { titleEn: item.displayValue.en, titleHe: item.displayValue.he || "",
    ref: item.ref, url: item.url || "", date: data.date };
}
