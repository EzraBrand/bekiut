# Bekiut performance and SEO recommendations — December 20, 2026

## Baseline before Round 1

Production HTML, JS, CSS and XML already negotiated compression. The main JS and CSS together transferred about 132 KB. Additional route assets were about 40 KB on the homepage, 153 KB (29 files) in the Bavli reader, 138 KB in the Bible reader, 106 KB in Jastrow, 116 KB in BDB and 99 KB in Ben-Yehuda. These are transfer sizes, not browser execution times. Median time to first byte across 30 sampled successful crawler responses was about 0.48 s. Successful sampled text calls took 0.34–0.56 s; the service also returned HTTP 429. PageSpeed Insights was quota-limited: no mobile Lighthouse or field Core Web Vitals measurements were obtained.

The 12 child sitemaps contained 10,022 entries, 10,015 distinct URLs, zero unknown routes and two incorrect canonical targets according to the shared rules. Both exceptions were confirmed live. Sample redirects and 404s worked. The previous compression, single heading, Bavli descriptions and public IndexNow key were live. Key availability does not confirm submission: check Bing Webmaster Tools before submitting the sitemap once; avoid repeated full submissions.

Google Search Console, clicks / impressions by property:

| Period | chavrutai.com | bekiut.com |
| --- | ---: | ---: |
| Oct 22–Nov 18 | 291 / 25,370 | 4 / 77 |
| Nov 19–Dec 16 | 270 / 24,840 | 7 / 154 |

The owner already filed Change of Address. Keep the existing 301s. Google still attributed about 97.5% of combined clicks to the old property. Paired inspections showed the old Talmud and Rambam indexes and Gittin 57a indexed while their new URLs were crawled but not indexed. This is sample evidence, not an index-wide count or proof of a particular cause.

## Round 1 — quick wins

1. **Reader reliability (high):** surface failed text loads with a working Retry action. Never cache failures as successful empty pages. Bound automatic retries for transient failures, back off, respect Retry-After and suspend speculative adjacent-page loads during rate limiting.
2. **API compression (high):** negotiate compression for suitable public data without buffering streaming responses. Berakhot 2a was 24.5 KB raw versus 4.6 KB gzipped offline. Preserve the existing response shape.
3. **Canonical URLs (high):** give `/external-links` and `/outline/sanhedrin/10` distinct titles, descriptions, sharing metadata and self-canonicals rather than homepage defaults. Check browser and crawler agreement.
4. **Old tabs after publishing (high):** offer a refresh or recover once from obsolete dynamic imports. Avoid reload loops, including offline.
5. **Preloads (small):** remove the ineffective source-module preload and unnecessary favicon preload, retaining normal icon and script references.
6. **Sitemap (small):** give the three dictionaries, Mishnah, Mishnah map, Yerushalmi and Rambam landing pages one home each. Check all child files together for repeats and losses.
7. **Discovery (medium/high):** link all text collections, dictionaries, maps, indexes, outlines and selected folios from homepage HTML. Render the actual Famous Talmud Pages list as descriptive, canonical links without requiring JavaScript.

## Round 2 — deeper technical improvements (not part of Round 1)

- Serve correct core metadata for every visitor, not only known bots. Avoid a homepage canonical on deep links before React runs. Keep expensive enrichment separate. Check initial and rendered HTML, including social previews.
- Reduce the reader waterfall: fetch the requested text alongside route code or deliver initial content in HTML. Evaluate persistent, edition-aware caching across restarts where permitted, with invalidation and provenance. Prioritize the current request over prefetch. Review duplicated full strings and section arrays before changing any response contracts.
- Profile shared JS before splitting it. Investigate deferring the 29 KB Mishnah mapping where not immediately needed, the 11 KB BDB resource in other dictionaries, and corpus-specific parts of the 35 KB text processor. Protect reference links, synchronous chapter counts and conversion accuracy. Load optional font families on selection or selector opening, keeping defaults available.
- Extend attributed, aligned, license-compatible offline excerpts to Bible, Mishnah, Mishneh Torah and Yerushalmi. Sample initial bodies had only 43–53 words versus 400+ on many Bavli pages. Prefer useful initial HTML for humans too; don't depend on crawler access to `/api/` or unblock the entire API.
- Recheck edition-specific Sefaria export availability and licenses. Snapshot coverage: 4,708 / 5,350 Bavli folios. Missing: Chullin 281, Menachot 217, Niddah 143 and Nazir 33b (alignment gap). Do not substitute merged or unlicensed editions. Where necessary supply original topic summaries, chapter context and navigational links. Review very short mid-sentence descriptions for additional context.
- Add reliable `lastmod` values only where actual editorial changes can be dated; never stamp every URL on publish. Review missing server-side structured data, especially dictionary hubs, and validate against visible content. Shorten legacy redirect chains such as `/dictionary` where practical.

## Round 3 — search growth (not part of Round 1)

- Start with the 50–100 folios with existing demand, including Gittin 57a and Sanhedrin 54b and 69b. Add original, reviewed topics, named figures, related passages, biblical references, chapter context and dictionary entries. Pilot a small group before scaling.
- Enrich Talmud and Rambam collection introductions and chapter navigation. Highlight dictionary modernization, expansions, searchable headwords and cross-references in indexable material. Link Bekiut's maps, scholarly indexes and original research directly from relevant pages.
- Compare equivalent 28-day periods for both domains, combined clicks, impressions and page/query trends. Reinspect matched old/new priority URLs, submitted and chosen canonicals, and indexing status. Track changes separately from publish dates and avoid inferring rankings from submission alone.
- Repeat mobile and desktop measurements on a cold and warm cache. Record LCP, INP, CLS, first readable text, route bytes and requests, API latency, cache hits and 429 frequency. Check browser navigation across releases, retry behavior, streaming, canonical consistency, sitemap coverage and valid crawler links after changes.
