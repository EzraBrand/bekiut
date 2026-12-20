import express, { type Express, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import path from "path";
import { getTractateSlug } from "@workspace/shared-data/tractates";
import {
  getTalmudPathCanonicalization,
  getCanonicalTalmudPath,
} from "@workspace/shared-data/talmud-canonical";
import { resolveLegacyRedirect } from "@workspace/shared-data/legacy-redirects";
import { findFirstValidHalakhahInChapter } from "@workspace/shared-data/yerushalmi-missing";
import { getYerushalmiTractateInfo } from "@workspace/shared-data/yerushalmi-data";
import yerushalmiShapes from "@workspace/shared-data/data/yerushalmi-shapes.json";

const yerushalmiShapesData: Record<string, number[][]> = yerushalmiShapes as Record<string, number[][]>;
import { registerSitemapRoutes } from "./routes/sitemaps";
import { servePageWithMeta, renderSeoEnhancement } from "./routes/seo";
import { createTalmudRouter } from "./routes/talmud";
import { createMishnahRouter } from "./routes/mishnah";
import { createYerushalmiRouter } from "./routes/yerushalmi";
import { createRambamRouter } from "./routes/rambam";
import { createBibleRouter } from "./routes/bible";
import { createJastrowRouter } from "./routes/jastrow";
import { createBdbRouter } from "./routes/bdb";
import { createBenYehudaRouter } from "./routes/ben-yehuda";
import { createChatRouter } from "./routes/chat";
import { createSearchRouter } from "./routes/search";
import { createFeedRouter } from "./routes/feed";
import { createScholarshipRouter } from "./routes/scholarship";

export async function registerRoutes(app: Express): Promise<Server> {
  
  app.use((req, res, next) => {
    const url = req.path;
    let canonicalUrl = url;
    let needsRedirect = false;

    // Only redirect recognized Talmud aliases. In particular, do not turn an
    // unknown tractate or out-of-range folio into a redirect to a made-up
    // page. The shared helper also handles encoded and once-double-encoded
    // aliases and normalizes the folio side.
    const talmudCanonicalization = getTalmudPathCanonicalization(url);
    const isTalmudParamPath = /^\/(?:talmud|tractate)\/[^/]+/i.test(url);
    if (
      talmudCanonicalization &&
      !talmudCanonicalization.isCanonical
    ) {
      canonicalUrl = talmudCanonicalization.canonicalPath;
      needsRedirect = true;
    } else if (!isTalmudParamPath && url.length > 1 && url.endsWith('/')) {
      canonicalUrl = canonicalUrl.slice(0, -1);
      needsRedirect = true;
    }

    const yerushalmiOldChapterMatch = canonicalUrl.match(/^\/yerushalmi\/([^/]+)\/(\d+)$/);
    if (yerushalmiOldChapterMatch) {
      const [, tractate, chapter] = yerushalmiOldChapterMatch;
      const chapterNum = parseInt(chapter, 10);
      const tractateInfo = getYerushalmiTractateInfo(tractate);
      if (tractateInfo) {
        // Out-of-range chapter → 404.
        if (chapterNum < 1 || chapterNum > tractateInfo.chapters) {
          return res.sendStatus(404);
        }
        // Find the first non-missing halakhah in this chapter.
        const shapes = yerushalmiShapesData[tractateInfo.sefaria] ?? [];
        const firstValidHalakhah = findFirstValidHalakhahInChapter(tractateInfo.name, chapterNum, shapes);
        if (firstValidHalakhah === null) {
          // Entire chapter has no Yerushalmi text → redirect to tractate page.
          canonicalUrl = `/yerushalmi/${tractate}`;
        } else {
          canonicalUrl = `/yerushalmi/${tractate}/${chapter}.${firstValidHalakhah}`;
        }
        needsRedirect = true;
      }
      // Invalid tractate: fall through without redirecting; the SPA will render NotFound.
    }
    
    // Legacy paths (/contents, /contents/:tractate, /dictionary) — shared
    // mapping with the chavrutai web server; preserves query string via the
    // unified redirect tail below.
    const legacyTarget = resolveLegacyRedirect(canonicalUrl);
    if (legacyTarget) {
      canonicalUrl = legacyTarget;
      needsRedirect = true;
    }
    
    if (needsRedirect) {
      const fullCanonicalUrl = canonicalUrl + (req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : '');
      return res.redirect(301, fullCanonicalUrl);
    }
    
    next();
  });
  
  app.get('/', servePageWithMeta);
  app.get('/about', servePageWithMeta);
  app.get('/external-links', servePageWithMeta);
  app.get('/talmud', servePageWithMeta);
  app.get('/suggested-pages', servePageWithMeta);
  app.get('/privacy', servePageWithMeta);
  app.get('/search', servePageWithMeta);
  app.get('/sitemap', servePageWithMeta);
  app.get('/contact', servePageWithMeta);
  app.get('/changelog', servePageWithMeta);
  app.get('/jastrow', servePageWithMeta);
  app.get('/jastrow/abbreviations', servePageWithMeta);
  app.get('/jastrow/headwords', servePageWithMeta);
  app.get('/jastrow/headwords/:letter', servePageWithMeta);
  app.get('/talmud/term-replacements', servePageWithMeta);
  app.get('/bdb', servePageWithMeta);
  app.get('/ben-yehuda', servePageWithMeta);
  app.get('/ben-yehuda/abbreviations', servePageWithMeta);
  app.get('/ben-yehuda/headwords', servePageWithMeta);
  app.get('/ben-yehuda/headwords/:letter', servePageWithMeta);
  app.get('/bdb/abbreviations', servePageWithMeta);
  app.get('/bdb/headwords', servePageWithMeta);
  app.get('/bdb/headwords/:letter', servePageWithMeta);
  app.get('/term-index', servePageWithMeta);
  app.get('/blog-posts', servePageWithMeta);
  app.get('/biblical-index', servePageWithMeta);
  app.get('/biblical-index/book/:bookName', servePageWithMeta);
  app.get('/bible', servePageWithMeta);
  app.get('/bible/:book', servePageWithMeta);
  app.get('/bible/:book/:chapter', servePageWithMeta);
  app.get('/sugya-viewer', servePageWithMeta);
  app.get('/mishnah-map', servePageWithMeta);
  app.get('/places', servePageWithMeta);
  app.get('/mishnah', servePageWithMeta);
  app.get('/mishnah/:tractate', servePageWithMeta);
  app.get('/mishnah/:tractate/:chapter', servePageWithMeta);
  app.get('/yerushalmi', servePageWithMeta);
  app.get('/yerushalmi/:tractate', servePageWithMeta);
  app.get('/yerushalmi/:tractate/:chapterHalakhah', servePageWithMeta);
  app.get('/rambam', servePageWithMeta);
  app.get('/rambam/:hilchot', servePageWithMeta);
  app.get('/rambam/:hilchot/:chapter', servePageWithMeta);
  app.get('/scholarship', servePageWithMeta);
  app.get('/scholarship/:workSlug', servePageWithMeta);
  app.get('/scholarship/:workSlug/:sectionSlug', servePageWithMeta);
  app.get('/talmud/:tractate', servePageWithMeta);
  app.get('/talmud/:tractate/:folio', servePageWithMeta);
  app.get('/outline/:tractate/:chapter', servePageWithMeta);

  app.use(createTalmudRouter());
  app.use(createMishnahRouter());
  app.use(createYerushalmiRouter());
  app.use(createRambamRouter());
  app.use(createBibleRouter());
  app.use(createJastrowRouter());
  app.use(createBdbRouter());
  app.use(createBenYehudaRouter());
  app.use(createChatRouter());
  app.use(createSearchRouter());
  app.use(createFeedRouter());
  app.use(createScholarshipRouter());

  // Crawler-only SEO enhancement (JSON-LD + pre-rendered body) consumed by the
  // frontend's production server. Core meta tags are computed on the frontend
  // via the shared getPageSEO; this only adds storage-backed enrichment.
  app.get("/api/seo/enhance", async (req, res) => {
    try {
      const rawPath = typeof req.query["path"] === "string" ? req.query["path"] : "/";
      const safePath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
      const parsedPath = new URL(safePath, "http://seo-enhancement.local");
      const canonicalPath =
        getCanonicalTalmudPath(parsedPath.pathname) ?? parsedPath.pathname;
      const normalizedPath = `${canonicalPath}${parsedPath.search}`;
      const { structuredData, bodyContent, complete, shareDescription } =
        await renderSeoEnhancement(normalizedPath);
      res.set("Cache-Control", complete ? "private, max-age=300" : "no-store");
      res.json({ structuredData, bodyContent, complete, shareDescription });
    } catch (error) {
      req.log.error({ err: error }, "Error in /api/seo/enhance");
      res.set("Cache-Control", "no-store");
      res.status(500).json({ structuredData: null, bodyContent: "", complete: false });
    }
  });

  app.get("/api/sitemap", async (req, res) => {
    try {
      const { SEDER_TRACTATES } = await import('@workspace/shared-data/tractates');

      const sederInfo = {
        zeraim: { name: 'Zeraim', description: 'Order of Seeds - Agricultural laws and blessings' },
        moed: { name: 'Moed', description: 'Order of Appointed Times - Sabbath and festivals' },
        nashim: { name: 'Nashim', description: 'Order of Women - Marriage and divorce laws' },
        nezikin: { name: 'Nezikin', description: 'Order of Damages - Civil and criminal law' },
        kodashim: { name: 'Kodashim', description: 'Order of Holy Things - Temple service and ritual slaughter' },
        tohorot: { name: 'Tohorot', description: 'Order of Purities - Ritual purity laws' }
      };

      const getPageCount = (t: { folios: number; lastSide: 'a' | 'b'; startFolio?: number; startSide?: 'a' | 'b' }) => {
        const startFolio = (t as any).startFolio ?? 2;
        const startSide = (t as any).startSide ?? 'a';
        const startOffset = startSide === 'b' ? 1 : 0;
        const endOffset = t.lastSide === 'a' ? 1 : 0;
        return (t.folios - startFolio) * 2 + 2 - startOffset - endOffset;
      };

      const sitemapData = Object.entries(SEDER_TRACTATES).map(([sederKey, tractates]) => {
        const totalFolios = tractates.reduce((sum, t) => sum + t.folios, 0);
        const totalPages = tractates.reduce((sum, t) => sum + getPageCount(t), 0);
        
        return {
          seder: sederKey,
          name: sederInfo[sederKey as keyof typeof sederInfo].name,
          description: sederInfo[sederKey as keyof typeof sederInfo].description,
          tractates: tractates.map(t => ({
            name: t.name,
            folios: t.folios,
            lastSide: t.lastSide,
            startFolio: (t as any).startFolio ?? 2,
            startSide: (t as any).startSide ?? 'a',
            slug: getTractateSlug(t.name),
            pages: getPageCount(t)
          })),
          totalTractates: tractates.length,
          totalFolios,
          totalPages
        };
      });

      const allTractates = Object.values(SEDER_TRACTATES).flat();
      res.json({ 
        sedarim: sitemapData,
        summary: {
          totalSedarim: 6,
          totalTractates: allTractates.length,
          totalFolios: allTractates.reduce((sum, t) => sum + t.folios, 0),
          totalPages: allTractates.reduce((sum, t) => sum + getPageCount(t), 0)
        }
      });
    } catch (error) {
      console.error('Error in /api/sitemap:', error);
      res.status(500).json({ message: "Error generating sitemap data" });
    }
  });

  // Sitemap generators. Registered both at the root path (legacy/direct access)
  // and under the /api prefix, because the shared proxy forwards requests to
  // this server with the /api prefix intact. The chavrutai web server proxies
  // root-domain /sitemap*.xml requests to the /api-prefixed versions.
  registerSitemapRoutes(app);

  app.get("/api/glossary", async (_req, res) => {
    const glossary = (await import("@workspace/shared-data/data/glossary_v4.json")).default;
    res.setHeader("Cache-Control", "no-cache");
    res.json(glossary);
  });

  const httpServer = createServer(app);
  return httpServer;
}
