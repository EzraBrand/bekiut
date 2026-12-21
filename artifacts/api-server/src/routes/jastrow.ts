import { localEntries } from "../lib/dictionary-reader";
import { DictionaryCache } from "../lib/dictionary-cache";
import { Router } from "express";
import { storage } from "../storage";
import { searchRequestSchema } from "@workspace/db";
import { DictionaryUnavailableError } from "../lib/dictionary-recovery";

export function createJastrowRouter() {
  const router = Router();
  const cache = new DictionaryCache<Awaited<ReturnType<typeof storage.searchEntries>>[number]>();
  router.get("/api/jastrow/search", async (req, res) => {
    try {
      const result = searchRequestSchema.safeParse(req.query);
      if (!result.success) {
        res.status(400).json({ message: "Invalid search query", errors: result.error.issues }); return;
      }
      const rid = req.query.rid;
      if (rid !== undefined && (typeof rid !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(rid))) {
        res.status(400).json({ message: "Invalid entry identifier" }); return;
      }
      const stored = await localEntries("jastrow", result.data.query, rid || undefined);
      res.set("X-Dictionary-Source", stored ? "snapshot" : "live");
      const entries = stored ?? await cache.lookup(JSON.stringify(result.data), () => storage.searchEntries(result.data));
      res.json(rid ? entries.filter(entry => entry.rid === rid) : entries);
    } catch (error) {
      if (error instanceof DictionaryUnavailableError) {
        res.set("Cache-Control", "no-store");
        res.status(503).json({ code: "DICTIONARY_UNAVAILABLE", message: error.message }); return;
      }
      console.error("Jastrow search error:", error);
      res.status(500).json({ message: "Failed to search dictionary entries" });
    }
  });

  return router;
}
