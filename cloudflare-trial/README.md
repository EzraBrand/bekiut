# Cloudflare trial

A trial copy of Bekiut on Cloudflare's free plan. It has no chatbot and no database, and the live site
does not use this folder. Each build makes static files of the data, so most pages need no server:

| Data | Made by | From |
|---|---|---|
| Talmud | `talmud-files.mts` | Sefaria's export |
| Bible, Mishnah, Yerushalmi, Mishneh Torah | `chapter-files.mts` | Sefaria's export |
| Jastrow, BDB, Ben-Yehuda | `dictionary-files.mts` | Sefaria's database dump (`docs/dictionary-snapshots.md`) |
| Study calendar (20 years), glossary, site map numbers | `small-files.mts` | this repository |
| Crawler content of each page | `build.mts` | the live site's code |

The Worker (`worker/`) does the text search, the blog feed, redirects, 404s and crawler pages. The
reader's browser asks Sefaria directly for the rest: the two scholarship works, words that the stored
dictionaries do not have, and four passages that mix editions.

Settings in Cloudflare (Workers Builds):

| Setting | Value |
|---|---|
| Production branch | `cloudflare-trial` |
| Root directory | empty (the repository root) |
| Build command | `bash cloudflare-trial/build.sh` |
| Deploy command | `npx wrangler@4 deploy --config cloudflare-trial/wrangler.jsonc` |
| Build variable | `PNPM_VERSION` = `10.20.0` (the lockfile needs pnpm 10) |

Not in the trial: the AI assistant of the Sugya Viewer (`VITE_NO_CHAT` in `build.sh` hides it).
