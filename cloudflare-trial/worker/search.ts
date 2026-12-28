// Port of /api/search/text from artifacts/api-server/src/routes/search.ts.
// The query is the same; only the server parts around it differ.
import { textSearchRequestSchema, type SearchResult, type TextSearchResponse } from "../../lib/shared-data/src/schema";
import { trimHighlight } from "../../artifacts/api-server/src/lib/search-snippet";
import { isTimeout, json, overLimit, tooManyRequests, upstreamError, type Env } from "./runtime";

const TALMUD_PATHS = ["Talmud/Bavli/Seder "];
const BIBLE_PATHS = ["Tanakh/Torah", "Tanakh/Prophets", "Tanakh/Writings"];
const BIBLE_WORDS = [
  "Torah", "Prophets", "Writings", "Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy", "Tanakh",
];

function resultType(path: string): SearchResult["type"] {
  if (path.includes("Talmud") || path.includes("Bavli")) return "talmud";
  return BIBLE_WORDS.some(word => path.includes(word)) ? "bible" : "other";
}

export async function handleSearch(url: URL, env: Env): Promise<Response> {
  const parsed = textSearchRequestSchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success) {
    return json({ error: "Invalid search parameters", details: parsed.error.issues }, 400);
  }
  if (await overLimit(env.SEARCH_LIMIT, "sefaria-search")) return tooManyRequests();
  const { query, page, pageSize, type, exact } = parsed.data;

  const paths = [
    ...(type === "bible" ? [] : TALMUD_PATHS),
    ...(type === "talmud" ? [] : BIBLE_PATHS),
  ];
  const body = {
    size: pageSize,
    from: (page - 1) * pageSize,
    collapse: { field: "ref.keyword" },
    aggs: { unique_refs: { cardinality: { field: "ref.keyword", precision_threshold: 40000 } } },
    query: {
      bool: {
        must: { match_phrase: { exact: { query, slop: exact ? 0 : 3 } } },
        filter: [
          { bool: { should: paths.map(path => ({ prefix: { path } })), minimum_should_match: 1 } },
          { bool: { should: [{ term: { lang: "en" } }, { term: { lang: "he" } }], minimum_should_match: 1 } },
        ],
        should: [
          { match_phrase: { version: "William Davidson Edition - English" } },
          { match_phrase: { version: "The Koren Jerusalem Bible" } },
          { term: { lang: "he" } },
        ],
        minimum_should_match: 1,
      },
    },
    highlight: {
      pre_tags: ["<mark>"], post_tags: ["</mark>"],
      fields: { exact: { number_of_fragments: 0 } },
    },
    sort: [
      { comp_date: {} }, { order: {} }, { "ref.keyword": {} }, { version_priority: { missing: "_last" } },
    ],
  };

  let data: any;
  try {
    const response = await fetch("https://www.sefaria.org/api/search/text/_search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) return upstreamError(response, "Search request failed");
    data = await response.json();
  } catch (error) {
    return json({ error: "Search failed" }, isTimeout(error) ? 504 : 502);
  }

  const total = data.aggregations?.unique_refs?.value;
  if (data.timed_out || data._shards?.failed || !Number.isFinite(total)) {
    return json({ error: "Search returned incomplete results. Please try again." }, 502);
  }

  const results: SearchResult[] = (data.hits?.hits ?? []).map((hit: any) => {
    const source = hit._source ?? {};
    const path: string = source.path ?? "";
    const highlight: string = hit.highlight?.exact?.[0] ?? "";
    return {
      ref: source.ref ?? "",
      hebrewRef: source.heRef || undefined,
      text: (source.exact ?? "").substring(0, 300),
      highlight: highlight ? trimHighlight(highlight) : undefined,
      path: path || undefined,
      type: resultType(path),
    };
  });
  const answer: TextSearchResponse = {
    results, total, totalIsApproximate: true, page, pageSize,
    totalPages: Math.ceil(total / pageSize), query,
  };
  return json(answer);
}
