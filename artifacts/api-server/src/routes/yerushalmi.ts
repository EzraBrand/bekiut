import { fetchSefaria as fetch } from "../lib/sefaria-fetch";
import { Router } from "express";
import yerushalmiShapes from "@workspace/shared-data/data/yerushalmi-shapes.json";
import { getYerushalmiTractateInfo, YERUSHALMI_TRACTATES } from "@workspace/shared-data/yerushalmi-data";
import { processHebrewTextCore as processHebrewText, processEnglishText } from "@workspace/text-processing";
import { isYerushalmiHalakhahMissing } from "@workspace/shared-data/yerushalmi-missing";

const sefariaAPIBaseURL = "https://www.sefaria.org/api";

const yerushalmiShapesData: Record<string, number[][]> = yerushalmiShapes;

export function createYerushalmiRouter(): Router {
  const router = Router();
  const yerushalmiInfoCache = new Map<string, { tractate: string; chapters: number; halakhotPerChapter: number[] }>();

  router.get("/api/yerushalmi/tractates", async (_req, res) => {
    try {
      const result: Record<string, Array<{ name: string; chapters: number; sefaria: string }>> = {};
      for (const [seder, tractates] of Object.entries(YERUSHALMI_TRACTATES)) {
        result[seder] = tractates.map(t => ({ name: t.name, chapters: t.chapters, sefaria: t.sefaria }));
      }
      res.json({ tractates: result });
    } catch (error) {
      res.status(500).json({ error: "Failed to get Yerushalmi tractates" });
    }
  });

  router.get("/api/yerushalmi/:tractate/info", async (req, res) => {
    try {
      const { tractate } = req.params;
      const tractateInfo = getYerushalmiTractateInfo(tractate);
      if (!tractateInfo) {
        res.status(404).json({ error: `Invalid Yerushalmi tractate: ${tractate}` });
        return;
      }

      const cacheKey = tractateInfo.name;
      if (yerushalmiInfoCache.has(cacheKey)) {
        res.json(yerushalmiInfoCache.get(cacheKey));
        return;
      }

      const sefariaRef = tractateInfo.sefaria;
      const response = await fetch(`https://www.sefaria.org/api/v3/texts/${sefariaRef}`);

      if (!response.ok) {
        const fallback = { tractate: tractateInfo.name, chapters: tractateInfo.chapters, halakhotPerChapter: [] };
        res.json(fallback);
        return;
      }

      const sefariaData: any = await response.json();
      const halakhotPerChapter: number[] = [];

      const versions: Array<{ language?: string; text?: unknown[] }> = Array.isArray(sefariaData.versions) ? sefariaData.versions : [];
      const heVersion = versions.find((v) => v.language === 'he');
      if (heVersion && Array.isArray(heVersion.text)) {
        for (const chapter of heVersion.text) {
          halakhotPerChapter.push(Array.isArray(chapter) ? chapter.length : 0);
        }
      }

      const result = {
        tractate: tractateInfo.name,
        chapters: tractateInfo.chapters,
        halakhotPerChapter,
      };

      if (halakhotPerChapter.length > 0) {
        yerushalmiInfoCache.set(cacheKey, result);
      }

      res.json(result);
    } catch (error) {
      console.error('Error in /api/yerushalmi/:tractate/info:', error);
      res.status(500).json({ error: "Failed to get Yerushalmi tractate info" });
    }
  });

  router.get("/api/yerushalmi/:tractate/shape", (req, res) => {
    const { tractate } = req.params;
    const tractateInfo = getYerushalmiTractateInfo(tractate);
    if (!tractateInfo) {
      res.status(404).json({ error: "Invalid tractate" });
      return;
    }
    const shapes = yerushalmiShapesData[tractateInfo.sefaria] ?? [];
    res.json({ shapes });
  });

  router.get("/api/yerushalmi/:tractate/:chapter/:halakhah", async (req, res) => {
    try {
      const { tractate, chapter, halakhah } = req.params;

      if (!/^\d+$/.test(chapter) || !/^\d+$/.test(halakhah)) {
        res.status(400).json({ error: "Invalid chapter or halakhah number" });
        return;
      }

      const chapterNum = parseInt(chapter, 10);
      const halakhahNum = parseInt(halakhah, 10);

      if (chapterNum < 1 || halakhahNum < 1) {
        res.status(400).json({ error: "Invalid chapter or halakhah number" });
        return;
      }

      const tractateInfo = getYerushalmiTractateInfo(tractate);
      if (!tractateInfo) {
        res.status(404).json({ error: `Invalid Yerushalmi tractate: ${tractate}` });
        return;
      }

      if (chapterNum > tractateInfo.chapters) {
        res.status(404).json({ error: `Chapter ${chapterNum} does not exist in ${tractateInfo.name} (max: ${tractateInfo.chapters})` });
        return;
      }

      const sefariaBase = tractateInfo.sefaria;
      const chapterShapes: number[][] = yerushalmiShapesData[sefariaBase] ?? [];
      const halakhotSegmentCounts: number[] = chapterShapes[chapterNum - 1] ?? [];
      if (halakhotSegmentCounts.length === 0) {
        res.status(502).json({ error: "No shape data for this chapter" });
        return;
      }

      const totalHalakhotInChapter = halakhotSegmentCounts.length;
      if (halakhahNum > totalHalakhotInChapter) {
        res.status(404).json({ error: `Halakhah ${halakhahNum} does not exist in ${tractateInfo.name} chapter ${chapterNum} (max: ${totalHalakhotInChapter})` });
        return;
      }

      if (isYerushalmiHalakhahMissing(tractateInfo.name, chapterNum, halakhahNum)) {
        res.status(404).json({ error: `${tractateInfo.name} ${chapterNum}.${halakhahNum} has no Yerushalmi text (Mishnah only or untranslated).` });
        return;
      }

      const guggenheimVersion = "versionTitle=The%20Jerusalem%20Talmud%2C%20translation%20and%20commentary%20by%20Heinrich%20W.%20Guggenheimer&versionTitleInHebrew=%D9%AA";
      const halResponse = await fetch(`${sefariaAPIBaseURL}/texts/${sefariaBase}.${chapterNum}.${halakhahNum}?lang=bi&commentary=0&${guggenheimVersion}`);
      if (halResponse.status === 429 || halResponse.status >= 500) {
        res.status(503).json({ error: "Yerushalmi temporarily unavailable" });
        return;
      }
      const halData: any = halResponse.ok ? await halResponse.json() : null;

      const heSegs: string[] = halData && Array.isArray(halData.he) ? halData.he : (halData && halData.he ? [halData.he] : []);
      const enSegs: string[] = halData && Array.isArray(halData.text) ? halData.text : (halData && halData.text ? [halData.text] : []);
      const count = Math.max(heSegs.length, enSegs.length);

      const allHebrew: string[] = [];
      const allEnglish: string[] = [];
      const sectionRefs: string[] = [];
      for (let segIdx = 0; segIdx < count; segIdx++) {
        allHebrew.push(heSegs[segIdx] || '');
        allEnglish.push(enSegs[segIdx] || '');
        sectionRefs.push(`${sefariaBase}.${chapterNum}.${halakhahNum}.${segIdx + 1}`);
      }

      const processedHebrewSections = allHebrew.map(s => processHebrewText(s));
      const processedEnglishSections = allEnglish.map(s => processEnglishText(s));

      res.json({
        tractate: tractateInfo.name,
        chapter: chapterNum,
        halakhah: halakhahNum,
        totalChapters: tractateInfo.chapters,
        totalHalakhotInChapter,
        hebrewSections: processedHebrewSections,
        englishSections: processedEnglishSections,
        sefariaRef: `${sefariaBase}.${chapterNum}.${halakhahNum}`.replace(/_/g, ' '),
        sectionRefs,
      });
    } catch (error) {
      console.error('Error in /api/yerushalmi halakhah:', error);
      res.status(500).json({ error: "Failed to fetch Yerushalmi halakhah" });
    }
  });

  router.get("/api/yerushalmi/:tractate/:chapter", async (req, res) => {
    try {
      const { tractate, chapter } = req.params;

      if (!/^\d+$/.test(chapter)) {
        res.status(400).json({ error: "Invalid chapter number" });
        return;
      }

      const chapterNum = parseInt(chapter, 10);

      if (chapterNum < 1) {
        res.status(400).json({ error: "Invalid chapter number" });
        return;
      }

      const tractateInfo = getYerushalmiTractateInfo(tractate);
      if (!tractateInfo) {
        res.status(404).json({ error: `Invalid Yerushalmi tractate: ${tractate}` });
        return;
      }

      if (chapterNum > tractateInfo.chapters) {
        res.status(404).json({ error: `Chapter ${chapterNum} does not exist in ${tractateInfo.name} (max: ${tractateInfo.chapters})` });
        return;
      }

      const sefariaBase = tractateInfo.sefaria;

      const chapterShapes: number[][] = yerushalmiShapesData[sefariaBase] ?? [];
      const halakhotSegmentCounts: number[] = chapterShapes[chapterNum - 1] ?? [];
      if (halakhotSegmentCounts.length === 0) {
        res.status(502).json({ error: "No shape data for this chapter" });
        return;
      }

      const guggenheimVersion = "versionTitle=The%20Jerusalem%20Talmud%2C%20translation%20and%20commentary%20by%20Heinrich%20W.%20Guggenheimer&versionTitleInHebrew=%D9%AA";

      const halakhotResponses = await Promise.all(
        halakhotSegmentCounts.map((_, halIdx) =>
          fetch(`${sefariaAPIBaseURL}/texts/${sefariaBase}.${chapterNum}.${halIdx + 1}?lang=bi&commentary=0&${guggenheimVersion}`)
            .then(r => {
              if (r.status === 429 || r.status >= 500) throw new Error("Upstream unavailable");
              return r.ok ? r.json() as Promise<{ he?: string | string[]; text?: string | string[] }> : null;
            })
        )
      ).catch(() => null);
      // The shared fetch layer already counts upstream failures. Never serve
      // an incomplete chapter or log a second stack for each deferred request.
      if (!halakhotResponses) {
        res.status(503).json({ error: "Yerushalmi temporarily unavailable" });
        return;
      }

      const allHebrew: string[] = [];
      const allEnglish: string[] = [];
      const sectionRefs: string[] = [];

      halakhotResponses.forEach((halData, halIdx) => {
        if (!halData) return;
        const heSegs: string[] = Array.isArray(halData.he) ? halData.he : [halData.he || ''];
        const enSegs: string[] = Array.isArray(halData.text) ? halData.text : [halData.text || ''];
        const count = Math.max(heSegs.length, enSegs.length);
        for (let segIdx = 0; segIdx < count; segIdx++) {
          allHebrew.push(heSegs[segIdx] || '');
          allEnglish.push(enSegs[segIdx] || '');
          sectionRefs.push(`${sefariaBase}.${chapterNum}.${halIdx + 1}.${segIdx + 1}`);
        }
      });

      const processedHebrewSections = allHebrew.map(s => processHebrewText(s));
      const processedEnglishSections = allEnglish.map(s => processEnglishText(s));

      res.json({
        tractate: tractateInfo.name,
        chapter: chapterNum,
        totalChapters: tractateInfo.chapters,
        hebrewSections: processedHebrewSections,
        englishSections: processedEnglishSections,
        sefariaRef: `${sefariaBase}.${chapterNum}`.replace(/_/g, ' '),
        halakhotCount: halakhotSegmentCounts.length,
        sectionRefs,
      });
    } catch (error) {
      console.error('Error in /api/yerushalmi:', error);
      res.status(500).json({ error: "Failed to fetch Yerushalmi text" });
    }
  });

  return router;
}
