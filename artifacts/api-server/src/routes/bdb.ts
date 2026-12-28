import { localEntries } from "../lib/dictionary-reader";
import { DictionaryCache } from "../lib/dictionary-cache";
import { Router } from "express";
import { storage } from "../storage";
import { searchRequestSchema } from "@workspace/db";
import { DictionaryUnavailableError } from "../lib/dictionary-recovery";

export function createBdbRouter() {
  const router = Router();
  const cache = new DictionaryCache<Awaited<ReturnType<typeof storage.searchEntries>>[number]>();

  router.get("/api/bdb/search", async (req, res) => {
    try {
      const result = searchRequestSchema.safeParse(req.query);
      if (!result.success) {
        res.status(400).json({ message: "Invalid search query", errors: result.error.issues }); return;
      }
      const stored = await localEntries("bdb", result.data.query);
      res.set("X-Dictionary-Source", stored ? "snapshot" : "live");
      const entries = stored ?? await cache.lookup(JSON.stringify(result.data), () => storage.searchBdbEntries(result.data));
      res.json(entries);
    } catch (error) {
      if (error instanceof DictionaryUnavailableError) {
        res.set("Cache-Control", "no-store");
        res.status(503).json({ code: "DICTIONARY_UNAVAILABLE", message: error.message }); return;
      }
      console.error("BDB search error:", error);
      res.status(500).json({ message: "Failed to search BDB entries" });
    }
  });

  // Internal/test: list all single-letter prefix & preposition BDB entries
  // (metadata only — no full text) discovered via Sefaria's v3 texts API.
  // Used by the /bdb-prefix-test page. Text is fetched per-entry on demand.
  router.get("/api/bdb/prefix-probe", async (_req, res) => {
    try {
      const result = await storage.probeBdbPrefixEntries();
      res.json({
        generatedAt: result.generatedAt,
        probed: result.probed,
        found: result.found,
        entries: result.entries.map(({ text, ...meta }) => meta),
      });
    } catch (error) {
      console.error("BDB prefix probe error:", error);
      res.status(500).json({ message: "Failed to probe BDB prefix entries" });
    }
  });

  // Internal/test: fetch a single prefix entry's full text on demand.
  router.get("/api/bdb/prefix-entry", async (req, res) => {
    try {
      const form = typeof req.query.form === "string" ? req.query.form : "";
      if (!form) {
        res.status(400).json({ message: "Missing 'form' query parameter" }); return;
      }
      const entry = await storage.getBdbPrefixEntry(form);
      if (!entry) {
        res.status(404).json({ message: "Entry not found" }); return;
      }
      res.json(entry);
    } catch (error) {
      console.error("BDB prefix entry error:", error);
      res.status(500).json({ message: "Failed to fetch BDB prefix entry" });
    }
  });

  return router;
}
