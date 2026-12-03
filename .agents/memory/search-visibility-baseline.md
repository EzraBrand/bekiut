---
name: Search visibility baseline after rebrand
description: Search Console evidence about the chavrutai.com → bekiut.com move and why bekiut pages are not indexed; check before diagnosing SEO drops.
---

As of 2026-11-30 (Search Console API via the repo's GSC query script):
- A Search Console Change of Address (chavrutai → bekiut) was filed months earlier (owner confirmed 2026-11-30).
- chavrutai.com still drew ~300 clicks / 27k impressions per month; bekiut.com drew single-digit clicks after a one-month spike in Aug 2026. Google has not consolidated the old domain into the new one despite correct 301s.
- Most bekiut.com content pages inspect as "Crawled - currently not indexed" (fetch OK, self-canonical); some as "URL is unknown to Google". The homepage is indexed.
- Sitemap index is downloaded fine (~10k URLs, 0 errors). Sitemap "indexed" count reads 0 because Google no longer reports it — not a signal.

**Why:** diagnosing a "lost Google traffic" report starts from this baseline; the problem is quality/consolidation, not crawl errors or redirects.

**How to apply:** don't re-investigate redirects/robots/sitemap first. Change of Address is already filed; treat thin, Sefaria-duplicate page content and templated descriptions as the main indexing lever.
