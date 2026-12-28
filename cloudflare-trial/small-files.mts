// Writes the small data sets that the live server works out for each request:
// the study calendar, the glossary and the numbers of the site map page.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getDafYomi, getWeeklyParsha } from "../artifacts/api-server/src/lib/weekly-parsha";
import glossary from "../lib/shared-data/src/data/glossary_v4.json";
import { SEDER_TRACTATES, getTractateSlug } from "../lib/shared-data/src/tractates";

// The site goes on for this long without a new build.
const CALENDAR_YEARS = 20;
const DAY = 24 * 60 * 60 * 1000;

const SEDARIM = {
  zeraim: ["Zeraim", "Order of Seeds - Agricultural laws and blessings"],
  moed: ["Moed", "Order of Appointed Times - Sabbath and festivals"],
  nashim: ["Nashim", "Order of Women - Marriage and divorce laws"],
  nezikin: ["Nezikin", "Order of Damages - Civil and criminal law"],
  kodashim: ["Kodashim", "Order of Holy Things - Temple service and ritual slaughter"],
  tohorot: ["Tohorot", "Order of Purities - Ritual purity laws"],
} as const;

/** texts/calendar/<year>.json: the page of each day, and the reading of each Shabbat. */
async function writeCalendar(folder: string) {
  await mkdir(path.join(folder, "calendar"), { recursive: true });
  const first = new Date().getUTCFullYear();
  let withoutReading = 0;
  for (let year = first; year < first + CALENDAR_YEARS; year++) {
    const daf: Record<string, unknown> = {};
    const readings: Record<string, unknown> = {};
    for (let time = Date.UTC(year, 0, 1, 10); new Date(time).getUTCFullYear() === year; time += DAY) {
      const now = new Date(time); // 10:00 UTC is the same date in Jerusalem.
      const date = now.toISOString().slice(0, 10);
      daf[date] = getDafYomi(now);
      const shabbat = new Date(time + (6 - now.getUTCDay()) * DAY).toISOString().slice(0, 10);
      if (shabbat in readings) continue;
      try {
        readings[shabbat] = getWeeklyParsha(now);
      } catch {
        // The live server answers with an error on such a week.
        readings[shabbat] = null;
        withoutReading++;
      }
    }
    await writeFile(path.join(folder, "calendar", `${year}.json`), JSON.stringify({ daf, readings }));
  }
  console.log(`Calendar: ${first}-${first + CALENDAR_YEARS - 1}; weeks without a reading: ${withoutReading}`);
}

type Tractate = { name: string; folios: number; lastSide: "a" | "b"; startFolio?: number; startSide?: "a" | "b" };

/** The answer of /api/sitemap (artifacts/api-server/src/register-routes.ts). */
function siteMap() {
  const sedarim = Object.entries(SEDER_TRACTATES).map(([seder, list]) => {
    const [name, description] = SEDARIM[seder as keyof typeof SEDARIM];
    const tractates = (list as readonly Tractate[]).map(t => {
      const { startFolio = 2, startSide = "a" } = t;
      return {
        name: t.name, folios: t.folios, lastSide: t.lastSide, startFolio, startSide, slug: getTractateSlug(t.name),
        pages: (t.folios - startFolio) * 2 + 2 - (startSide === "b" ? 1 : 0) - (t.lastSide === "a" ? 1 : 0),
      };
    });
    return {
      seder, name, description, tractates, totalTractates: tractates.length,
      totalFolios: tractates.reduce((sum, t) => sum + t.folios, 0),
      totalPages: tractates.reduce((sum, t) => sum + t.pages, 0),
    };
  });
  const total = (key: "totalTractates" | "totalFolios" | "totalPages") => sedarim.reduce((sum, s) => sum + s[key], 0);
  return {
    sedarim,
    summary: {
      totalSedarim: 6, totalTractates: total("totalTractates"),
      totalFolios: total("totalFolios"), totalPages: total("totalPages"),
    },
  };
}

export async function writeSmallFiles(dist: string) {
  const folder = path.join(dist, "texts");
  await writeCalendar(folder);
  await writeFile(path.join(folder, "glossary.json"), JSON.stringify(glossary));
  await writeFile(path.join(folder, "sitemap.json"), JSON.stringify(siteMap()));
}
