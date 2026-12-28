import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

// Dev-only sitemap proxy. In production the express server (src/server/index.ts)
// proxies /sitemap*.xml to the api-server; in dev Vite serves the app, so this
// middleware provides the same behavior. Fixed base URL (local shared proxy) —
// never derived from inbound Host headers.
const SITEMAP_PATH_RE = /^\/sitemap(-[a-z-]+)?\.xml$/;
const sitemapDevProxy = () => ({
  name: "sitemap-dev-proxy",
  configureServer(server: import("vite").ViteDevServer) {
    server.middlewares.use(async (req, res, next) => {
      const urlPath = (req.url || "").split("?")[0];
      if (req.method !== "GET" || !SITEMAP_PATH_RE.test(urlPath)) return next();
      try {
        const resp = await fetch(`http://localhost:80/api${urlPath}`, {
          headers: { "user-agent": "chavrutai-sitemap-proxy" },
        });
        if (!resp.ok) {
          res.statusCode = 503;
          res.setHeader("Content-Type", "text/plain");
          res.end("Sitemap temporarily unavailable");
          return;
        }
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/xml");
        res.end(await resp.text());
      } catch {
        res.statusCode = 503;
        res.setHeader("Content-Type", "text/plain");
        res.end("Sitemap temporarily unavailable");
      }
    });
  },
});

// Dev-only Talmud alias redirects. In production the express server
// (src/server/index.ts) issues these 301s; this middleware mirrors that
// behavior in the Vite dev server, preserving query strings. The shared
// canonicalizer only returns valid, in-range Talmud pages, so invalid routes
// remain available for normal 404 handling.
// The shared mapping lives in TypeScript with extensionless imports, which
// plain Node ESM (used to load this config) cannot resolve — so it is loaded
// lazily through Vite's own module pipeline (ssrLoadModule).
const talmudRedirectDev = () => ({
  name: "talmud-redirect-dev",
  configureServer(server: import("vite").ViteDevServer) {
    server.middlewares.use(async (req, res, next) => {
      const url = req.url || "";
      const queryIndex = url.indexOf("?");
      const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
      const query = queryIndex === -1 ? "" : url.slice(queryIndex);
      try {
        const { getTalmudPathCanonicalization } = (await server.ssrLoadModule(
          "@workspace/shared-data/talmud-canonical",
        )) as typeof import("@workspace/shared-data/talmud-canonical");
        const canonicalization = getTalmudPathCanonicalization(pathname);
        if (!canonicalization || canonicalization.isCanonical) return next();
        res.statusCode = 301;
        res.setHeader("Location", `${canonicalization.canonicalPath}${query}`);
        res.end();
      } catch {
        next();
      }
    });
  },
});

const legacyRedirectDev = () => ({
  name: "legacy-redirect-dev",
  configureServer(server: import("vite").ViteDevServer) {
    server.middlewares.use(async (req, res, next) => {
      const url = req.url || "";
      const queryIndex = url.indexOf("?");
      const pathname = queryIndex === -1 ? url : url.slice(0, queryIndex);
      const query = queryIndex === -1 ? "" : url.slice(queryIndex);
      try {
        const { resolveLegacyRedirect } = (await server.ssrLoadModule(
          "@workspace/shared-data/legacy-redirects",
        )) as typeof import("@workspace/shared-data/legacy-redirects");
        const target = resolveLegacyRedirect(pathname);
        if (!target) return next();
        res.statusCode = 301;
        res.setHeader("Location", `${target}${query}`);
        res.end();
      } catch {
        next();
      }
    });
  },
});

export default defineConfig({
  // Intentionally public, domain-restricted browser key; never expose other secrets.
  define: {
    "import.meta.env.VITE_MAPTILER_API_KEY": JSON.stringify(process.env.MAPTILER_API_KEY || ""),
  },
  base: basePath,
  plugins: [
    react(),
    talmudRedirectDev(),
    legacyRedirectDev(),
    sitemapDevProxy(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  css: {
    postcss: {
      plugins: [
        (await import("tailwindcss")).default,
        (await import("autoprefixer")).default,
      ],
    },
  },
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(import.meta.dirname, "src") },
      { find: "@assets", replacement: path.resolve(import.meta.dirname, "..", "..", "attached_assets") },
      { find: "@shared", replacement: path.resolve(import.meta.dirname, "src", "shared") },
      // The app runs the server's dictionary code (src/lib/stored-dictionaries.ts),
      // but not the part that counts all calls in the server's database.
      {
        find: /^\.{1,2}\/(?:lib\/)?sefaria-(?:fetch|guard)$/,
        replacement: path.resolve(import.meta.dirname, "src", "lib", "browser-sefaria-fetch.ts"),
      },
    ],
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: false,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
