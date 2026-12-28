# Cloudflare trial

A trial copy of Bekiut on Cloudflare's free plan: Talmud pages, text search and crawler pages.
The Talmud text is static files, made in each build from Sefaria's export (`talmud-files.mts`);
the Worker asks Sefaria only for a page that has no file. It has no chatbot and no database. The live site and its code do not use this folder.

Settings in Cloudflare (Workers Builds):

| Setting | Value |
|---|---|
| Production branch | `cloudflare-trial` |
| Root directory | empty (the repository root) |
| Build command | `bash cloudflare-trial/build.sh` |
| Deploy command | `npx wrangler@4 deploy --config cloudflare-trial/wrangler.jsonc` |
| Build variable | `PNPM_VERSION` = `10.20.0` (the lockfile needs pnpm 10) |

Not in the trial: the other texts (`/api/...` answers 501), dictionaries, calendar, blog feed.
Crawlers get full content for the home page and the Talmud pages, and only the title and
description for the others.
