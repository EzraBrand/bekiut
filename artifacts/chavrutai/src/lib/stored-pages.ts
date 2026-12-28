// Answers the requests of the Sugya Viewer, the scholarship pages, the blog reader
// and the study calendar in the browser: from static files, or from Sefaria. The
// answers are those of the Express server's routes (artifacts/api-server/src/routes:
// talmud.ts, scholarship.ts, feed.ts, bdb.ts).
import { processEnglishText, processHebrewTextCore, removeNikud } from "@workspace/text-processing";
import { SCHOLARSHIP_WORKS, getScholarshipWork } from "@workspace/shared-data/data/scholarship-works";
import { getTractateSlug, normalizeSefariaTractateName } from "@workspace/shared-data/tractates";
import { fetchSefaria } from "./browser-sefaria-fetch";
import { readStoredFile } from "./stored-file";

const SEFARIA = "https://www.sefaria.org/api";
const failure = (error: string, status: number) => Response.json({ error }, { status });

// ── Sugya Viewer ─────────────────────────────────────────────────────────────

type Page = { hebrew: string[]; english: string[] };

async function talmudPage(tractate: string, page: string): Promise<Page | Response> {
  const stored = await readStoredFile<Page>(`talmud/${getTractateSlug(tractate)}/${page}`).catch(() => null);
  if (stored) return stored;
  const response = await fetchSefaria(`${SEFARIA}/texts/${encodeURIComponent(`${tractate}.${page}`)}?lang=bi&commentary=0`);
  if (!response.ok) return failure("Failed to fetch text from Sefaria", response.status);
  const data = await response.json();
  if (data.error) return failure("Failed to fetch text from Sefaria", 404);
  const list = (value: unknown): string[] => (Array.isArray(value) ? value : [value || ""]);
  return { hebrew: list(data.he), english: list(data.text) };
}

/** The pages from "16b" to "17a", with both. */
function pagesBetween(first: string, last: string): string[] {
  const number = (page: string) => parseInt(page) * 2 + (page.endsWith("b") ? 1 : 0);
  const pages: string[] = [];
  for (let n = number(first); n <= number(last); n++) pages.push(`${n >> 1}${n % 2 ? "b" : "a"}`);
  // As on the server: a range that ends before its first page gives the first page.
  return pages.length ? pages : [first];
}

async function sugya(query: URLSearchParams): Promise<Response> {
  let tractate: string, first: string, last: string, from: number | undefined, to: number | undefined;
  let span: string | undefined;
  if (query.get("inputMethod") === "url") {
    const reference = (query.get("url") ?? "").split("?")[0].split("/").pop();
    if (!reference) return failure("Invalid URL format", 400);
    const across = reference.match(/^([^.]+)\.(\d+[ab])\.(\d+)-(\d+[ab])\.(\d+)$/);
    const within = reference.match(/^([^.]+)\.(\d+[ab])(?:\.(\d+)(?:-(\d+))?)?$/);
    if (across) {
      [, tractate, first] = across;
      [from, last, to] = [Number(across[3]), across[4], Number(across[5])];
      span = `${tractate} ${first}:${from}-${last}:${to}`;
    } else if (within) {
      [, tractate, first] = within;
      last = first;
      from = within[3] ? Number(within[3]) : undefined;
      to = within[4] ? Number(within[4]) : from;
      if (from !== undefined) span = `${tractate} ${first}:${from}${within[4] ? `-${to}` : ""}`;
    } else return failure("Invalid reference format", 400);
  } else if (query.get("inputMethod") === "dropdown") {
    tractate = query.get("tractate") ?? "";
    first = last = query.get("page") ?? "";
    const section = query.get("section");
    if (section && section !== "all") {
      from = to = Number(section);
      span = `${tractate} ${first}:${from}`;
    }
  } else return failure("Invalid input method", 400);

  const hebrewSections: string[] = [], englishSections: string[] = [];
  const sectionRefs: { page: string; sectionNum: number }[] = [];
  const pages = pagesBetween(first, last);
  const texts = await Promise.all(pages.map(page => talmudPage(normalizeSefariaTractateName(tractate), page)));
  for (const [i, text] of texts.entries()) {
    if (text instanceof Response) return text;
    const page = pages[i];
    const start = page === first ? from ?? 1 : 1;
    // On the server, a range inside one page that is written as two pages runs to the page's end.
    const end = page === last && (first !== last || !span?.includes(`-${last}:`)) ? to : undefined;
    const hebrew = text.hebrew.slice(start - 1, end);
    hebrewSections.push(...hebrew.map(s => processHebrewTextCore(s || "")));
    englishSections.push(...text.english.slice(start - 1, end).map(s => processEnglishText(s || "")));
    sectionRefs.push(...hebrew.map((_, n) => ({ page, sectionNum: start + n })));
  }
  return Response.json({
    tractate, page: first, section: from, hebrewSections, englishSections, sectionRefs,
    span: span ?? `${tractate} ${first}:1-${englishSections.length}`,
  });
}

// ── Scholarship ──────────────────────────────────────────────────────────────

interface Section { key: string; slug: string; title: string; heTitle: string; sefariaPath: string }
interface Book { title: string; heTitle: string; sections: Section[] }
interface WorkIndex { title: string; heTitle: string; topLevelSections: Section[]; books: Book[]; all: Section[] }
interface SchemaNode { nodeType?: string; key?: string; title?: string; heTitle?: string; nodes?: SchemaNode[] }

const workIndexes = new Map<string, Promise<WorkIndex>>();
const slugify = (title: string) => title.toLowerCase().replace(/['’׳]/g, "")
  .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function readSchema(data: { title?: string; heTitle?: string; schema?: SchemaNode }, work: { title: string; heTitle: string }): WorkIndex {
  const isText = (node: SchemaNode) => node.nodeType === "JaggedArrayNode";
  const used = new Map<string, number>();
  const section = (node: SchemaNode, parent = ""): Section => {
    const { title = "", heTitle = "" } = node;
    const key = node.key || title;
    const base = slugify(title);
    const count = (used.get(base) ?? 0) + 1;
    used.set(base, count);
    return { key, slug: count === 1 ? base : `${base}-${count}`, title, heTitle, sefariaPath: parent + key.replace(/ /g, "_") };
  };
  const index: WorkIndex = {
    title: data.title || work.title, heTitle: data.heTitle || work.heTitle, topLevelSections: [], books: [], all: [],
  };
  for (const node of data.schema?.nodes ?? []) {
    if (isText(node)) {
      index.topLevelSections.push(section(node));
      index.all.push(index.topLevelSections.at(-1)!);
    } else if (node.nodes?.length) {
      const parent = `${(node.key || node.title || "").replace(/ /g, "_")},_`;
      const sections = node.nodes.filter(isText).map(child => section(child, parent));
      if (sections.length) index.books.push({ title: node.title || "", heTitle: node.heTitle || "", sections });
      index.all.push(...sections);
    }
  }
  return index;
}

async function scholarship(slug: string, part: string, query: URLSearchParams): Promise<Response> {
  if (slug === "works") {
    return Response.json(SCHOLARSHIP_WORKS.map(({ sefariaKey: _, ...work }) => work));
  }
  const work = getScholarshipWork(slug);
  if (!work) return failure(`Unknown work: ${slug}`, 404);
  let loading = workIndexes.get(slug);
  if (!loading) {
    loading = fetchSefaria(`${SEFARIA}/index/${work.sefariaKey}`).then(async response => {
      if (!response.ok) throw new Error(`Sefaria: ${response.status}`);
      return readSchema(await response.json(), work);
    });
    loading.catch(() => workIndexes.delete(slug));
    workIndexes.set(slug, loading);
  }
  const { all, title, heTitle, topLevelSections, books } = await loading;
  if (part === "index") {
    return Response.json({ title, heTitle, author: work.author, description: work.description, topLevelSections, books });
  }

  const sectionSlug = query.get("sectionSlug");
  const at = all.findIndex(section => section.slug === sectionSlug);
  if (at < 0) return failure(`Section not found: ${sectionSlug}`, 404);
  const sefariaRef = `${work.sefariaKey},_${all[at].sefariaPath}`;
  const response = await fetchSefaria(`${SEFARIA}/v3/texts/${encodeURIComponent(sefariaRef)}?context=0&pad=0`);
  if (!response.ok) return failure("Failed to fetch section text from Sefaria", 502);
  const { versions = [] } = await response.json() as { versions?: { language: string; text: unknown }[] };
  const text = versions.find(version => version.language === "he")?.text;
  const link = (section?: Section) => section ? { slug: section.slug, title: section.title } : null;
  return Response.json({
    title: all[at].title, heTitle: all[at].heTitle,
    paragraphs: (Array.isArray(text) ? text as string[] : []).filter(p => p?.trim()).map(p => removeNikud(p)),
    prevSection: link(all[at - 1]), nextSection: link(all[at + 1]), sefariaRef,
  });
}

// ── Blog ─────────────────────────────────────────────────────────────────────

/** The Worker passes the feed on as it is; reading 20 long posts takes too much CPU time there. */
async function blogPosts(): Promise<Response | null> {
  const response = await fetch("/api/blog-feed");
  if (!response.ok) return null;
  const xml = await response.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 20).map(([, item]) => {
    const field = (tag: string) => item.match(new RegExp(`<${tag}><!\\[CDATA\\[(.*?)\\]\\]></${tag}>`))?.[1]
      || item.match(new RegExp(`<${tag}>(.*?)</${tag}>`))?.[1] || "";
    const description = field("description");
    return {
      title: field("title"), link: field("link"), pubDate: field("pubDate"), description,
      content: item.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1] || description,
      author: field("dc:creator"),
    };
  });
  return Response.json({ items });
}

// ── The rest ─────────────────────────────────────────────────────────────────

async function bdbPrefixes(form: string | null): Promise<Response | null> {
  const stored = await readStoredFile<{ entries: { form: string; text?: string }[] }>("dictionaries/bdb-prefixes");
  if (!stored) return null;
  if (form === null) return Response.json({ ...stored, entries: stored.entries.map(({ text: _, ...entry }) => entry) });
  const entry = stored.entries.find(e => e.form === form);
  return entry ? Response.json(entry) : failure("Entry not found", 404);
}

/** The answer to one of these requests. Null: ask the server. */
export async function storedPage(url: string): Promise<Response | null> {
  try {
    const { pathname, searchParams } = new URL(url, window.location.origin);
    const [route, first = "", second = ""] = pathname.split("/").slice(2).map(decodeURIComponent);
    if (route === "sefaria-fetch") return await sugya(searchParams);
    if (route === "scholarship") return await scholarship(first, second, searchParams);
    if (route === "rss-feed-full") return await blogPosts();
    if (route === "bdb") return await bdbPrefixes(first === "prefix-entry" ? searchParams.get("form") ?? "" : null);
  } catch {
    // The server's own answer, or its error message, is the better one.
  }
  return null;
}

/** The page of the day, or the Torah reading of the coming Shabbat, for a date in Jerusalem (2026-12-28). */
export async function studyCalendar<T>(kind: "daf" | "reading", date: string): Promise<T> {
  let day = date;
  if (kind === "reading") {
    const noon = new Date(`${date}T12:00:00Z`);
    noon.setUTCDate(noon.getUTCDate() + 6 - noon.getUTCDay());
    day = noon.toISOString().slice(0, 10);
  }
  const year = await readStoredFile<{ daf: Record<string, T>; readings: Record<string, T> }>(`calendar/${date.slice(0, 4)}`);
  const entry = (kind === "daf" ? year?.daf : year?.readings)?.[day];
  if (!entry) throw new Error("The study calendar is not available.");
  return entry;
}
