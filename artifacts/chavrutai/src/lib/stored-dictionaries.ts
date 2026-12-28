// Dictionary searches: first the static files (cloudflare-trial/dictionary-files.mts),
// then Sefaria, with the server's own code. The answers are those of
// /api/{jastrow,bdb,ben-yehuda}/search.
import { findStored, type StoredEntry } from "../../../api-server/src/lib/dictionary-lookup";
import type { DictionaryId } from "./dictionary-search";
import { readStoredFile } from "./stored-file";

async function askSefaria(name: DictionaryId, query: string, rid?: string): Promise<StoredEntry[]> {
  if (name === "ben-yehuda") {
    const { searchBenYehuda } = await import("../../../api-server/src/lib/ben-yehuda");
    return searchBenYehuda(query, rid);
  }
  const { storage } = await import("../../../api-server/src/storage");
  return name === "bdb" ? storage.searchBdbEntries({ query }) : storage.searchEntries({ query });
}

export async function searchDictionary(
  name: DictionaryId, query: string, { rid, signal }: { rid?: string; signal?: AbortSignal } = {},
): Promise<Response> {
  const validRid = name === "ben-yehuda" ? /^BY-\d{1,10}$/ : /^[A-Za-z0-9_-]{1,80}$/;
  if (!query.trim() || query.length > 200 || (rid && !validRid.test(rid))) {
    return Response.json({ message: "Enter a Hebrew headword and a valid entry identifier." }, { status: 400 });
  }
  try {
    const stored = await findStored(name, query, rid, file => readStoredFile(file, signal)).catch(() => undefined);
    signal?.throwIfAborted();
    const entries = stored ?? await askSefaria(name, query, rid);
    signal?.throwIfAborted();
    return Response.json(rid ? entries.filter(entry => entry.rid === rid) : entries);
  } catch (error) {
    if (signal?.aborted) throw error;
    return Response.json({
      code: "DICTIONARY_UNAVAILABLE",
      message: "Sefaria could not supply this entry. Please retry shortly.",
    }, { status: 503 });
  }
}
