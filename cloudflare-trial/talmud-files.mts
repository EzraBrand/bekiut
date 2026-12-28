// Writes one static file for each Talmud page: texts/talmud/<Tractate>/<page>.json.
// The editions, the page list and the checks are those of the live site's own
// snapshot (artifacts/api-server/scripts/bavli.ts). The text stays as Sefaria's
// export gives it; the browser cleans it (artifacts/chavrutai/src/lib/sefaria.ts).
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { checkPage, type BavliPage } from "../artifacts/api-server/src/lib/bavli-format";
import { SEDER_TRACTATES, getTractateSlug } from "../lib/shared-data/src/tractates";
import {
  ENGLISH_VERSION, EXPECTED_PAGE_COUNT, HEBREW_VERSION, LICENSE, enumeratePages, exportIndex,
} from "../scripts/src/generate-talmud-excerpts";

const EXPORT_URL = "https://storage.googleapis.com/sefaria-export/json/Talmud/Bavli";
const KNOWN_GAPS = ["Nazir 33b"];
const PARALLEL_TRACTATES = 4;

export async function download(url: string): Promise<any> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      if (attempt === 3) throw new Error(`Download failed: ${url}`, { cause: error });
      await new Promise(resolve => setTimeout(resolve, attempt * 2_000));
    }
  }
}

async function source(order: string, title: string, language: string, code: string, version: string): Promise<string[][]> {
  const url = `${EXPORT_URL}/${[`Seder ${order}`, title, language, `${version}.json`].map(encodeURIComponent).join("/")}`;
  const data = await download(url);
  if (data.title !== title || data.versionTitle !== version || data.license !== LICENSE ||
      data.language !== code || !Array.isArray(data.text)) {
    throw new Error(`Check the edition and the licence: ${url}`);
  }
  return data.text;
}

/** Returns the number of files. Any failed check stops the build. */
export async function writeTalmudFiles(dist: string): Promise<number> {
  const queue = Object.entries(SEDER_TRACTATES).flatMap(([seder, books]) => books.map(book => ({ seder, book })));
  const tractates = queue.length;
  const missing: string[] = [];
  let written = 0;

  async function worker() {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { seder, book } = next;
      const title = book.name;
      // Sefaria's export spells this order differently from the app.
      const order = seder === "tohorot" ? "Tahorot" : seder[0].toUpperCase() + seder.slice(1);
      const [english, hebrew] = await Promise.all([
        source(order, title, "English", "en", ENGLISH_VERSION),
        source(order, title, "Hebrew", "he", HEBREW_VERSION),
      ]);

      const pages = new Map<string, BavliPage>();
      for (const key of enumeratePages(book)) {
        const index = exportIndex(parseInt(key), key.endsWith("a") ? "a" : "b");
        const ref = `${title} ${key}`;
        if (KNOWN_GAPS.includes(ref) && !hebrew[index]?.length && !english[index]?.length) {
          missing.push(ref);
          continue;
        }
        pages.set(key, checkPage(hebrew[index], english[index], ref));
      }

      const folder = path.join(dist, "texts/talmud", getTractateSlug(title));
      await mkdir(folder, { recursive: true });
      for (const [key, page] of pages) {
        const folio = parseInt(key);
        const following = pages.get(key.endsWith("a") ? `${folio}b` : `${folio + 1}a`);
        await writeFile(path.join(folder, `${key}.json`), JSON.stringify({
          ref: `${title}.${key}`,
          editions: { hebrew: [HEBREW_VERSION, LICENSE], english: [ENGLISH_VERSION, LICENSE] },
          hebrew: page.he,
          english: page.text,
          // For the "continued on next page" preview.
          next: following ? { hebrew: following.he[0], english: following.text[0] } : null,
        }));
        written++;
      }
    }
  }
  await Promise.all(Array.from({ length: PARALLEL_TRACTATES }, worker));

  if (tractates !== 37 || written + missing.length !== EXPECTED_PAGE_COUNT) {
    throw new Error(`Incomplete Talmud: ${tractates} tractates, ${written} pages, missing: ${missing.join(", ")}`);
  }
  console.log(`Talmud text files: ${written}; not in the export: ${missing.join(", ") || "none"}`);
  return written;
}
