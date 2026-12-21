import { Link } from "wouter";
import { useSEO } from "@/hooks/use-seo";
import { getStaticSEO } from "@workspace/shared-data/seo-data";
import { PageShell, PageHeader, SectionHeading } from "@/components/layout";

export default function Changelog() {
  // SEO optimization
  useSEO({
    ...getStaticSEO("/changelog", window.location.origin)!,
    keywords: 'Bekiut changelog, Talmud app updates, Jewish learning platform updates',
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: "Bekiut Changelog",
      description: "Recent updates and improvements to Bekiut digital Talmud study platform",
      url: `${window.location.origin}/changelog`,
      publisher: {
        "@type": "Organization",
        name: "Bekiut",
        url: window.location.origin,
      },
    },
  });

  return (
    <PageShell>
      {/* Page Title */}
      <PageHeader title="Changelog">
        <p className="text-muted-foreground">
          Recent updates and improvements.
        </p>
      </PageHeader>

      {/* Changelog Content */}
      <div>
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">December 2026</SectionHeading>
          <h3 className="font-medium text-foreground mb-2">Mishneh Torah and Yerushalmi availability (December 21)</h3>
          <p className="text-muted-foreground mb-4">Bekiut now stores 1,003 Mishneh Torah chapters and 2,201 Yerushalmi halakhot, with source credits below the text. Passages that use multiple editions still load from Sefaria.</p>
          <h3 className="font-medium text-foreground mb-2">Expanded dictionary indexes (December 21)</h3>
          <p className="text-muted-foreground mb-4">Autocomplete and letter browsing now include 5,754 more BDB headwords, 1,752 more Jastrow headwords, and 249 more Ben-Yehuda headwords. Editorial marks stay visible without affecting the letter grouping.</p>
          <h3 className="font-medium text-foreground mb-2">Dictionary availability (December 21)</h3>
          <p className="text-muted-foreground mb-4">Jastrow, BDB, and Ben-Yehuda now search stored editions first. You can look up headwords with or without vowel points even when Sefaria limits requests. Unmatched searches still check Sefaria.</p>
          <h3 className="font-medium text-foreground mb-2">Daily and weekly study links (December 21)</h3>
          <p className="text-muted-foreground mb-4">Bekiut now calculates Daf Yomi and the weekly Torah reading locally with Hebcal, using Jerusalem time and the Israeli reading schedule. The links no longer depend on Sefaria’s calendar service.</p>
          <h3 className="font-medium text-foreground mb-2">Mishnah and Tanakh availability (December 21)</h3>
          <p className="text-muted-foreground mb-4">Mishnah and Tanakh chapters now load from Bekiut’s stored editions, with Sefaria as a backup. Each chapter lists its Hebrew and English sources. The Mishnah reader uses Torat Emet 357, except for Bikkurim 4.</p>
          <h3 className="font-medium text-foreground mb-2">Bavli text availability (December 21)</h3>
          <p className="text-muted-foreground mb-4">Bekiut now keeps its own copy of the bilingual William Davidson edition across all 37 Bavli tractates. The reader can open 5,349 pages without a live Sefaria request. It still checks Sefaria if a page is missing or the stored copy is unavailable.</p>
          <h3 className="font-medium text-foreground mb-2">Bavli reader recovery (December 21)</h3>
          <p className="text-muted-foreground mb-4">Dictionary rate limits no longer pause the text reader. The reader prioritizes the page you open, shows the wait time when requests are limited, and retries once automatically.</p>
          <h3 className="font-medium text-foreground mb-2">Text and dictionary availability (December 20)</h3>
          <p className="text-muted-foreground mb-4">Bekiut now pauses requests when Sefaria is overloaded. Recent dictionary results can still be available during interruptions, and Daf Yomi and the weekly Torah portion share a daily update.</p>
          <h3 className="font-medium text-foreground mb-2">Faster text downloads and reader recovery (December 20)</h3>
          <p className="text-muted-foreground">Text downloads now use compression. The Bavli reader retries temporary failures and offers a Retry button if the text is still unavailable. Improved search links for featured folios, external references and the Sanhedrin outline.</p>
        </div>

        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">November 2026</SectionHeading>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Faster discovery in Bing (November 30)</h3>
            <p>Added IndexNow support, so Bing and other participating search engines are notified directly about Bekiut pages instead of waiting to recrawl the sitemap.</p>
            <p className="mt-2">Pages now load faster: the site's scripts and styles are sent compressed (about a third of their former size). Also cleaned up a duplicate page heading that search engines saw on every page.</p>
            <p className="mt-2">Talmud page search descriptions now use each page's opening line instead of the same generic sentence on every page.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Talmud English: number fixes (November 30)</h3>
            <p>Separate numbers next to each other are no longer added together: “seven thirty-day months” now reads “seven 30-day months” (not “37-day”), and ranges like “between twenty and sixty” read “20 and 60” (not “80”). Compound ordinals such as “sixty-first” and “forty-eighth” now read “61st” and “48th”, and “one sixty-fourth of” reads “1/64th of”. About 125 places across the Bavli were corrected.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Hebrew selection lookup in the Bavli reader</h3>
            <p>Select a Hebrew word for on-demand Jastrow, Ben-Yehuda, BDB, English Wiktionary, or Hebrew Wiktionary snippets. Wiktionary previews use its public APIs, with source attribution and full-entry and search links. Select a phrase to ask Google AI with the passage reference, with ordinary Google Search as a fallback. Lookups start only when clicked; dictionary previews keep your reading position.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Ben-Yehuda Dictionary reader</h3>
            <p>Added a reader for Eliezer Ben-Yehuda's Hebrew dictionary (digitized by Project Ben-Yehuda, served live by Sefaria), with pointed and unpointed suggestions, a browsable headword index, previous and next entry navigation, and collapsible notes.</p>
            <p className="mt-2">Restored Sefaria’s linked citations, with supported references opening in Bekiut, and fixed unwanted line breaks around closed footnote numbers.</p>
            <p className="mt-2">Added context-aware Hebrew abbreviation explanations with optional inline expansion, reorganized the entry display controls, and added five text sizes and seven font choices. Reader preferences are saved between visits.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Grammar and Vocabulary (November 2)</h3>
            <p>Added “dativ. ethic.” → “dativus ethicus (ethical dative),” “gat” → “got,” and “betook” → “took.”</p>
          </div>
        </div>

        {/* October 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">October 2026</SectionHeading>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Expanded Abbreviations and References (October 28)</h3>
            <p>Added grammatical, scholarly, edition, and place-name expansions, including “Ithp.” → “Ithpe'el,” “Boraitha” → “Baraita,” “Neub.” → “Neubauer,” and “Mar Zut.” → “Mar Zutra.” Added fuller book and journal references, including Delitzsch’s Prolegomena and Zeitschrift der Deutschen Morgenländischen Gesellschaft. Verified inline and tooltip expansions, with longer references taking priority over their shorter components.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Homepage: Weekly Parsha and Study Tools (October 25)</h3>
            <p>Added the weekly Torah portion beneath Daf Yomi, using Sefaria’s Israel calendar. The widget displays the portion name and chapter/verse range and links to the opening verse in the Bible reader.</p>
            <p>Moved the Jastrow and BDB dictionaries into the prominent quick-access row. Renamed “Study Tools” to “Talmud Study Tools” and reordered its links: Talmud Term Index, Mishnah Map, Biblical Index, Sugya Viewer, Places — Biblical &amp; Talmudic Map, Famous Pages, and J.N. Epstein’s Introductions.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Sugya Viewer: Links and Range Selection (October 25)</h3>
            <p>The reference box now accepts Sefaria Bible links and opens the corresponding location in Bekiut’s Bible reader. Selecting a starting Talmud page also updates the ending page; the “To” dropdown begins at that starting page and offers up to ten amudim, including the starting amud.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Additional Mappings (October 25)</h3>
            <p>Standardized edition references to “ed.” followed by the expanded name, retaining the Latin “editio princeps” for “ed. pr.”. Removed redundant space-prefixed mappings that could disrupt spacing or block longer phrases such as “part. pass.” and “w. fr.”.</p>
            <p>Added expansions for Mikk., Mshp., Nöld., Lidd., Tos’f. Y. Tob, Ki Tsetsé, and deriv., and converted “St. John’s bread” to “carob”. The existing “part. pass.” expansion remains “passive participle”.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">AI Study Assistant: Streaming Chat (October 25)</h3>
            <p>The assistant now streams answers as they arrive, using the Vercel AI SDK with GPT-4o through Replit OpenRouter. Follow-up conversations use normalized text history, and failed requests restore your question for retrying. Passage context, blog-search tools, and existing usage limits remain in place.</p>
            <p>Long passages now send a bounded opening excerpt with a visible notice rather than failing because the request is too large. Provider errors are shown as readable messages instead of raw error pages. Enabled rate-limited administrator email alerts and corrected Unicode encoding in their subjects and bodies.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Additional Reading Corrections (October 24)</h3>
            <p>The “Show entry details” preference now persists when moving between letter indexes. Added further grammatical, bibliographic, and modernized-wording mappings, including Unicode spelling variants. Fixed abbreviation recognition when a source puts the final period outside italics, as in “Pu.”, and added support for the decomposed spelling of “Ḥull.”.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Entry Details (October 24)</h3>
            <p>All 22 letter indexes now offer a “Show entry details” toggle, off by default: approximate original-text word counts for substantive entries and clickable “See” targets for clear cross-reference-only entries. Details are precomputed from Sefaria-derived dictionary data, with exact entry IDs used to keep homographs separate. Unresolved entries are labeled rather than assigned another entry’s count.</p>
            <p>Jastrow’s browse lists now sort alphabetically, keeping numbered homographs together. Added fut., Fr. M’bo, R. Ḥān., orig., gener., and seest mappings.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Entry Navigation (October 24)</h3>
            <p>Following an entry link now collapses the browse-by-letter grid and scrolls to the results after loading, including links opened from other pages or external sites. The browse grid can be reopened when needed.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Mapping Corrections and Additions (October 24)</h3>
            <p>Added 16 abbreviation and wording mappings, including “Eth Korb.” → “Et Korbani,” “Ki Thetsé” → “Ki Teitzei,” “Japho” → “Jaffa,” and “calumny” → “slander.” Standardized expansion targets to “Tanhuma” and “Yelamdenu.” Before Arabic or Roman numerals, “Par.” now expands to “Parsha”; elsewhere it retains “Parah.” Removed trailing colons from all expansion targets while preserving punctuation in the source.</p>
            <p>Removed the ambiguous “Fr.” → “Friedman edition” mapping and added the specific reference “Fr. Darkhé Mish.” → “Frankel, 'Darkhei Mishnah'.”</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Compact Abbreviation Table (October 24)</h3>
            <p>Adjusted the abbreviation table to match BDB’s more compact column sizing, with reduced mobile padding and wrapping for long values. Removed 32 mappings that left their text unchanged, such as “Balak” → “Balak,” while retaining useful expansions such as “Bal.” → “Balak.”</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Publishing Cleanup (October 24)</h3>
            <p>Archived the demo video, research-guide preview, design experiments, and local standalone research guide. Excluded archived projects and development-only files from publishing while preserving their source for future use. The standalone GitHub Pages guide remains online.</p>
            <p>Removed unused icon and retired-project dependencies, reducing the installed dependency footprint by about 57%. Declared missing build and test dependencies exposed by a clean installation. Across the measured publishing runs, packaging and upload time fell from 4 minutes 27 seconds to 1 minute 49 seconds; total publishing time fell from 6 minutes 35 seconds to 3 minutes 29 seconds. Timings vary between runs.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Additional Mappings (October 24)</h3>
            <p>Added 22 abbreviation and wording mappings, including “Leipz.” → “Leipzig,” “Meg. Taan.” → “Megillat Ta'anit,” and “asses” → “donkeys.” Revised seven existing expansions, including “q. v.” → “which see” and “Ithpalp.” → “Itpalpel,” in both inline and tooltip modes.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Yerushalmi Footnote Text Size (October 24)</h3>
            <p>Yerushalmi footnotes now follow the main English text-size setting exactly, matching the Bavli reader.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Search Pagination (October 23)</h3>
            <p>Search now groups duplicate passages before pagination, preventing results from being skipped between pages. Estimated totals are labeled, and Previous/Next navigation returns to the top of the results.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Security and Dependency Updates (October 23)</h3>
            <p>Strengthened AI chat abuse protections and request validation, updated vulnerable dependencies, and added a protective patch for a build-tool dependency. Follow-up security scans and targeted regression tests checked these changes.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Talmud English: Sexual Terminology</h3>
            <p>Added conversions for forbidden relations, prohibited sexual relations, intimate relations, forbidden intercourse, and conjugated forms of “sodomize.” Verified the existing “engage in intimacy” conversions across verb forms.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Grammar and Reference Mappings</h3>
            <p>Added dative, grammatical, Priestly-source, and Davidson expansions. Revised idiom., sf., anom., and freq.; removed the ambiguous “To” expansion to prevent false positives.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Complete Headwords and Copy Formatting</h3>
            <p>Entries now show alternate headword forms supplied by Sefaria. Copying an entry preserves the additional paragraph splits in both plain-text and formatted paste. Added twelve abbreviation and wording mappings.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Places: Navigation and Search Discovery (October 14)</h3>
            <p>The Places map is now linked from the footer and site map, included in the XML sitemap, and available for search-engine indexing.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Places: Babylonian Jewish Centers (October 14)</h3>
            <p>The curated map now includes 34 places, with Rome, Athens, Antioch on the Orontes, Shechem, and Beit She’arim added with coordinate citations and identification notes. Landscape (color) is the default; all alternative backgrounds remain available.</p>
            <p>Added Landscape, Soft color and Outdoor backgrounds for comparison. Switching styles preserves the selected place and map view; the grayscale and modern reference options remain available.</p>
            <p>Ancient-place labels now appear where space permits. Added regional views, a quiet terrain background with a modern reference option, a label toggle, metric scale and identification-certainty legend.</p>
            <p>The map uses MapTiler image tiles with its default labels, avoiding the vector-rendering failure that left only markers visible. The searchable list and reset controls are retained.</p>
            <p>Added Sura, Pumbedita, Nehardea, and Meḥoza, bringing the trial to 29 places. Disputed locations are labeled in the list and details, with separate historical references and coordinate notes explaining proposed-area pins.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Experimental Ancient Places Map (October 14)</h3>
            <p>Added a direct-access trial at <code>/places</code> with 25 curated gazetteer places, cited coordinates, identification notes, search, corpus filters, and external map links. A visible “Reset map” button returns to all places and clears the selection, search, and filters. The sample is not frequency-ranked. Kept out of navigation and the sitemap, with noindex metadata pending review.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Three More Abbreviations (October 14)</h3>
            <p>Added “Answ.” → “Answer,” “betw.” → “between,” and “Mick.” → “Miketz” in tooltip and inline modes.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Abbreviations and Modernized Wording (October 13)</h3>
            <p>Added 39 mappings in tooltip and inline modes, including grammatical terms, Torah-portion names, scholarly references, “V,” → “5,” and modernized wording such as “proselyte” → “convert.” Preserved longer contextual mappings such as “Sm. Ant.” alongside “Sm.” → “Smith.”</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: More Mappings (October 12)</h3>
            <p>Added 18 abbreviation and wording mappings in tooltip and inline modes, including “Amst.” → “Amsterdam,” “Dehr.” → “Dyhernfurth,” “Or Zar.” → “Or Zarua,” “K’thib” → “Ketiv,” and additional Torah-portion names.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Jastrow: Reader and Abbreviation Improvements (October 10)</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Added “Matt.” → “Matot,” preserving the longer “Matt. K.” → “Matnot Kehunah” mapping.</li>
              <li>Expanded additional grammatical, source, and wording mappings, including “homil.” → “homiletically,” “s. vv.” → “under the entries,” “O.” → “Onkelos,” “Pesh.” → “Peshitta,” and “the Day of Atonement” → “Yom Kippur.” Removed trailing colons from Hitpa’el, Pe’al, Hebrew, and Manuscript Munich expansions.</li>
              <li>Added more abbreviation expansions and modernized wording in both tooltip and inline modes, including “ident.” → “identical,” “Mss.” → “manuscripts,” “T’fillah” → “Tefillah,” and “Z’ʿera” → “Ze'ira.” Removed trailing colons from Nif’al, Nitpa’el, Pi’el, Hif’il, Pa’el, Itpa’al, and Itpe’el expansions.</li>
              <li>Added uppercase and lowercase multi-letter Roman numerals through 49, including “XXXII” → “32,” while leaving single-letter numerals unchanged. Also added “X,” → “10,” and “I,” → “1,” before a page number. “ch.” now means “chapter” before a number and retains “Aramaic” elsewhere.</li>
              <li>Fixed recognition of “&amp;c.” when HTML encoding or an italicized period separates the abbreviation. Also fixed known abbreviations such as “fem.” when the source places the period outside italic or bold markup, preserving the emphasis.</li>
              <li>Kept both abbreviation-display and additional-paragraph-splitting settings when navigating or reloading in the same tab. Adjusted extra paragraph breaks to use a moderate gap.</li>
              <li>Stopped search suggestions from opening automatically on direct entry links. Suggestions appear when editing the search field.</li>
              <li>Limited entry-index definition snippets to opening italicized words. Fixed index links so they no longer rerun the search, and direct section links scroll to their targets after the entry loads.</li>
              <li>Displayed morphology before definitions, improved exact homograph selection using Roman and superscript suffixes with stable entry IDs, and cleaned up origin notes and malformed links. Exact entry URLs can be copied from the browser address bar.</li>
            </ul>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Dictionary Indexes and Jastrow Abbreviations (October 10)</h3>
            <p>Made BDB’s entry index collapsible while retaining its nested-item controls and floating outline. Added 18 Jastrow abbreviation mappings after reviewing 191 source entries and comparing BDB mappings, preserving dictionary-specific meanings.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Citation and Entry Fidelity (October 10)</h3>
            <p>Preserved citation qualifiers and printed verse numbers when expanding book names, corrected superscript homograph searches, and prevented abbreviation symbols and Greek section labels from receiving unwanted transliterations.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: On-Demand Abbreviation Explanations (October 9)</h3>
            <p>Abbreviations stay visible with on-demand explanations. “Expand abbreviations inline” restores the expanded reading mode. “Split by semicolons” is off by default. Added “preced.” → “preceding”.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Missing Frequency Counts (October 9)</h3>
            <p>Restored headword occurrence counts supplied separately by Sefaria, including “1191 times” for אָב².</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Psalm(s) and Pa'el (October 3)</h3>
            <p>Changed standalone ψ and Ψ to Psalm(s), and Pa. to Pa'el (Aramaic).</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Psalms and Josephus Mappings (October 3)</h3>
            <p>Added Joseph (Ant → Josephus (Antiquities and maidens → young women. Standalone ψ and Ψ now expand to Psalms even without a verse number, while Greek words remain intact.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Additional Mappings and Table Widths (October 3)</h3>
            <p>Added afform., heathen, Sprachforsch., Schol. Hamâsa, libr. hist. interpr. Arab., Mitth., Conj., cas. pend., and wast. Slightly widened mobile row-number and abbreviation columns to accommodate longer values.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Grammar and Vocabulary Mappings (October 2)</h3>
            <p>Added conn., 𝔄, 3 ps, 1 or 2 ps., wrought, antec., unfreq., monosyl., and brake. Changed fig. and Fig. to figurative(ly).</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Mobile Mapping Table (October 2)</h3>
            <p>Added WR → Wright and Zech. → Zechariah. Narrowed the row-number and abbreviation columns on mobile, keeping expansions visible and wrapping within the screen.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Grammar, Citations, and Version Symbols (October 2)</h3>
            <p>Added MA, n.pr.m. &amp; f., (S), Bä (Rel., inanim., Fleisch., n.pr.[m.], parallelopip., necrom., Loftus (CS, and Luth. Updated Babylonia(n), noun [masculine], and Syriac (Peshitta), and fixed joined version symbols such as 𝔊𝔖.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Pseudo-Jonathan (October 1)</h3>
            <p>Added Ps-Jon → Pseudo-Jonathan.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Longitude and Direction Labels (October 1)</h3>
            <p>Expanded long. before numbers to longitude and lowercased E. of to east of.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: Number-Based Abbreviation Expansions (October 1)</h3>
            <p>Expanded c. before numbers to circa and m. after numbers to miles, including decimals and ranges, while preserving grammatical abbreviations and section labels.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">Dictionary: Greek Transliteration Parentheses (October 1)</h3>
            <p>Greek words with parenthesized optional letters now receive one uninterrupted transliteration—for example, Ακ(κ)αταν [Ak(k)atan]—while surrounding parentheses and English notes remain separate. BDB outline anchors also leave these optional letters intact rather than treating them as section labels.</p>
          </div>
          <div className="text-muted-foreground mb-4">
            <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (October 1)</h3>
            <p>Expanded additional grammar, scholar, place, vocabulary, and reference-work abbreviations, including Hithpōʿl, Luzz, Carpentr., Hist. Anim., and Südar. Chrest. Standardized Niph'al, Pu'al, Hoph'al, and Hithpa'el with apostrophes.</p>
          </div>
          <div className="text-muted-foreground">
            <h3 className="font-medium text-foreground mb-2">BDB: Two More Expansions (October 1)</h3>
            <p>Added defect. → defective and As. u. Eur. → Asien und Europa.</p>
          </div>
        </div>

        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            September 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Classical Works and Reference Expansions (September 30)</h3>
              <p>Added §§ → subsection, Dioscor → Dioscorides, De Mater. Med. → De Materia Medica, Hist. Plant. → Historia Plantarum, Plin (NH → Pliny (Natural History, and Ph. Spr. → phönizische Sprache.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Faster Long Entries (September 30)</h3>
              <p>Long dictionary entries now reuse abbreviation matching rules and prepared definitions. Typing, scrolling, and opening the outline no longer reformat the entire entry. Complete definitions, citations, abbreviation meanings, and transliteration remain unchanged.</p>
              <p>Also synchronized the abbreviation index’s display categories with recent mappings, without changing their meanings.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Grammar and Citation Expansions (September 30)</h3>
              <p>Added Ethpe. → Ethpe'el, Pōʿ. → Po'el, mont. → mountain, Bab. Rel. → Babylonische Religion, Arab. Dichter → Arabische Dichter, prægn. → pregnant, redund. → redundant, and implic. → implication. Changed ff. from “and following” to “and on”.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Grammar, Works, and Vocabulary (September 29)</h3>
              <p>Added high-p. → High Priest, Hothp. → Hothpa'al, n.pl.[m.] → noun plural [masculine], bullocks → bulls, bullock → bull, m. et. f. → masculine and feminine, RÉJ → Revue des Études Juives, A. u. A. → Aufsätze und Abhandlungen, milch → milk, and Cp. → Compare.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Ten Archaic -est Verb Modernizations (September 29)</h3>
              <p>Added knowest → know, makest → make, desirest → desire, sayest → say, choosest → choose, givest → give, goest → go, keepest → keep, layest → lay, and mightest → might as exact-word replacements. No general -est conversion was added.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Citation and Vocabulary Expansions (September 29)</h3>
              <p>Added dist. → distinct, Phön. → Phönizier, Lam. → Lamech, Sab Denkm → Sabäische Denkmäler, Prol. Assyr. Gr. → Prolegomena to Assyrian Grammar, PEQ → Palestine Exploration Quarterly, h. priest → High Priest, TelAm → Tell el-Amarna, ÄZ → Ägyptische Zeitschrift, vocaliz. → vocalization, conseq. → consequence, and periph. → periphrasis.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Twelve Archaic Verb Modernizations (September 28)</h3>
              <p>Modernized cometh → comes, knoweth → knows, liveth → lives, causeth → causes, giveth → gives, doeth → does, covereth → covers, speaketh → speaks, contendeth → contends, melteth → melts, spreadeth → spreads, and walketh → walks. These are exact-word replacements; seeth remains unchanged.</p>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Abbreviation and Text Corrections (September 27)</h3>
              <p>Added 2 f.pl. → 2nd-person feminine plural and 2 s. m. → 2nd-person singular masculine.</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added 22 exact BDB expansions: grammar and vocabulary (corn, lang., subord., idiomat., n. pr.m., comp. n.pr., analog., n.pr. trib.); citations and sources (chap., Mat, 1 K., Sin. Inscr., Sin.Inschr., Stud. Bib., q. d., Brit. Mus., Mas, cent.); and names and language (Cl-Gann, Shemitic, Spiegelb, Jehosh.). Longer citation and grammar keys take precedence over their shorter components. No general eth conversion was added.</li>
                <li>Added book, scholar, language, citation, grammar, and vocabulary expansions, including Koh, Wr, Eccl., JPhil., Plaut. Poen., Gr., and m. &amp; f.</li>
                <li>Added Morgenl., Kam., Onomast., Lag (On., BL, Sem. Sprachf., M’Lean-Dyer, Tabn., Thontafelfund v. El Amarna, Mesop., Canaanitish, Theol., and grammar forms Haph., Iph., Pōʿlal, Pōʿlēl, afformat., obl., substs., 2 s. f., and 2 m.pl. Corrected Inscr., Hiph., OHeb, and dial.; lowercase Roman numerals now cover 40–60 except ambiguous standalone l.</li>
                <li>Corrected orig. to “original(ly)” and whence to “from where”; removed the false-positive Ra → Rashi expansion while leaving literal scholar names intact.</li>
                <li>Added 24 exact expansions for works, names, grammar, vocabulary, and citations (including contextual vandeVelde (Mem and Say (Ac.); extended lowercase Roman numerals through xcix (99). Removed the false-positive Ki mapping without changing literal Kimchi.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Rawlinson Citations (September 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Expanded numeric citations marked IR, II. R, ii. R, III R, V. R, VR, V R, or v R. as “Rawlinson, Cuneiform Inscriptions” with the relevant volume (1, 2, 3, or 5), keeping page and line locators intact.</li>
                <li>Shortened WAI to “Rawlinson, Cuneiform Inscriptions” without adding a volume; bare sigla are left unchanged.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: References and Superscript Citations (September 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added reference expansions: Praep. Ev., Nasar., Sen (Taylor Cylind., Chron. Ecclesiast., AG &amp; BBMos., and “2 S”.</li>
                <li>Added vocabulary and grammar expansions: Jud., rem., demot., parall., cons., and ptc. Changed metaph., Metaph., and Metaph to “metaphor(ically)”.</li>
                <li>Added the exact BDB mapping Ethp. → Ethpa'al.</li>
                <li>Fixed doubled parentheses on already-parenthesized superscript citations, including occurrence counts in the BDB Onan entry.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Additional Expansions (September 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added subjunct. (subjunctive), tr. (translated), repres. (represented), Trav. (Travels), Samml (Sammlung), and Richter u. Sam. (Richter und Samuel).</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">Sharing Previews (September 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Sharing previews now use a landscape image with the bet mark, Bekiut wordmark, and readable “Study Classical Jewish Texts” tagline on a full blue background. Homepage titles and descriptions cover Talmud, Tanakh, Mishnah, and more.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Grammar, Vocabulary, and Citations (September 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added exc., elsewh., rd., howbeit, advers., GN, Hithpol., descend. of, Is &amp;, supt., Cov’t, Ho, Sg., acco., ironic., 1 Cor, and indep.</li>
                <li>Revised Assyr. and As. to Assyria(n), and opp. to “as opposed to:”.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Abbreviation Expansions (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added NHeb. (New Hebrew), consecr. (consecration), NÄ (Neue Ährenlese), St. C. (Status constructus), long. c. (longitude circa), lat. c. (latitude circa), dag. (dagesh), abst. (abstract), and Hist. Nat. (Natural History).</li>
                <li>Corrected Nota Rel. im Hebr. to Nota relationis im Hebräischen.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Mobile Table Scrolling (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Kept the wide mapping table swipeable on mobile, with a visible horizontal scrollbar fixed to the bottom of the page’s visible area and synchronized sticky headings. No top scroll widget is needed.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Category Filter and Stable Headings (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Choose a single category from the dropdown above the abbreviation table, alongside text search. Column headings now stay fixed while scrolling without the jumping movement.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Categories and Reference Links (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The <Link href="/bdb/abbreviations" className="text-primary underline">BDB abbreviation table</Link> now includes categories and selected verified reference links, with entry and work names as link labels. Search also finds categories and reference titles, and categories can be sorted.</li>
                <li>Categories and references are shared by expanded meaning. Each row shows one preferred reference link; uncertain categories are marked Unclassified, and rows without a verified reference show an em dash. Column headings stay visible while scrolling. Reader expansions are unchanged.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Citation and Grammar Expansions (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Revised “Pi.” to “Pi'el”; added Plautus, Cicero, Eusebius, inscriptions, and “(all D)” expansions. Fixed Baethgen’s Religionsgeschichte citation when “Rel” has no period.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">Open Mapping Tables for Study and Reuse (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Made the BDB, Jastrow, and Talmud term-mapping tables easier to find from About, with resource links, dedicated FAQ entries, and clearer search-engine descriptions and structured data.</li>
                <li>Added scoped MIT licensing for the project’s mapping tables and processing code, and linked the BDB Decoded article about an earlier version.</li>
                <li>Added “Nas.” → “Nasoraean (Mandaic)” to BDB.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud: Footnote Text Size (September 23)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Footnotes now match the main English text size at every reader text-size setting.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Scholar Names and Abbreviations (September 22)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Removed personal initials from scholar expansions and redundant mappings for already complete names.</li>
                <li>Added further vocabulary and scholarly citations, including Oxford, Sendschirli, Jerome, Xenophon, Diodorus, Weber, and Tobler. Removed “Be,” “Castell,” and “Castle” expansions to avoid unwanted replacements.</li>
                <li>Added grammatical, language, place-name, and scholarly expansions, including Qere, Pseudo-Jonathan, Sumerian, Mediterranean, and contextual citations for Schrader and Muss-Arnolt.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Names and Citation Expansions (September 21)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Protected “De Rossi” and “Am I” from incorrect expansions, including across italic formatting.</li>
                <li>Corrected “Bae (Rel.” citations to Baethgen’s Religionsgeschichte rather than “Baethgen (Reland.”</li>
                <li>Added “inscrr.” → “inscriptions” and contextual “Nor (” → “Norris (” expansions.</li>
                <li>Added onomatopoeia, monosyllable, voluntative, Herodotus, Roediger, Ctesias’s Persica, and Additions to Gesenius’s Thesaurus expansions.</li>
                <li>Added Revelation, neuter, Ethpa'al, elliptical, Elohist source, Glaser, February, and contextual publication-title expansions for Sendschirli and Baethgen. Fixed Haupt’s Hebraica citation when the source abbreviates his name as “Hpt.”</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Compact Abbreviation Table (September 21)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Kept abbreviations and expansions visible together on mobile with wrapping text, tighter spacing, and a narrow row-number column.</li>
                <li>Separated row numbers from abbreviations with a shaded column and a thicker, higher-contrast vertical divider.</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Grammar and Meyer Citations (September 21)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added “inchoat.” → “inchoative” and “Meyer (E. Jud.” → “Meyer (Entstehung des Judenthums”; revised “Mey” to “Meyer.”</li>
                <li>Added “foregoing” → “previous,” “(both P)” → “(both Priestly source),” “Zend” → “Middle Persian,” “Elamit.” → “Elamite,” and “Archäol.” → “Archäologie.”</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Abbreviation Expansions (September 20)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added Bible-book and place-name expansions, including Amos, Habakkuk, Nehemiah, Tell el-Amarna, and Euphrates.</li>
                <li>Expanded grammatical terms, scholarly references, and publication titles, including British Museum, Encyclopedia Biblica, and Journal of Theological Studies; corrected Frey to Freytag.</li>
                <li>Clarified vocabulary such as “contumely” (insulting language), “oftener” (more often), “whence” (from which), and “festal” (celebratory); expanded “§” to “section” and added contextual citations for Wellhausen and Müller.</li>
                <li>Added further grammatical and bibliographic expansions, including Jewish Aramaic, Bibliotheca Sacra, Kleine Propheten, and contextual references to Kuenen, Hommel, Nöldeke, and Böttcher. Bracketed noun genders retain their brackets; standalone “m.” is no longer expanded.</li>
                <li>Expanded Septuagint manuscript sigla and source labels, modernized “Art thou,” “harlot,” and “harlotry,” and revised “gen.” and “specif.” to “general(ly)” and “specific(ally).” Added “transpos.” and “S.E.” and preserved “only” in “only P.”</li>
                <li>Fixed bracketed noun-gender labels split across bold tags, including “n.[m.]” in זֵק³.</li>
                <li>Added “E. of,” “indir.,” “Lg,” “Haupt (Hbr,” “Matt,” “Lbg,” “(all P),” “intern.,” and “conjj.”; revised “Talm” to “Talmud(ic).”</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium text-foreground mb-2">Mishneh Torah: Paragraph Breaks (September 17)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>English paragraphs and list items now retain the translation’s original line breaks, including in Hilchot Repentance, without extra blank lines.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud: Commentary in Section Notes (September 11)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Complete standalone English commentary blocks now appear in collapsible notes below their section, including questions and linked clauses that finish with a full stop, question mark, or exclamation mark. Incomplete blocks and continuations of translation stay inline. Consecutive eligible commentary paragraphs stay together in one note.</li>
                <li>Each commentary block must contain at least 13 words in total; shorter paragraphs can join adjacent commentary in the same note. Section-opening paragraphs, blocks below the minimum, bold translation, and paragraphs mixing translation with commentary remain in the main text. Notes preserve paragraph breaks, formatting, and links.</li>
                <li>Prominent superscript references open the relevant note and scroll only as far as needed to bring it into view. Click the number in a note to return to its reference in the main text.</li>
                <li>Try it in <Link href="/talmud/Berakhot/2a#1" className="text-primary underline">Berakhot 2a, section 1</Link>.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud: Canonical Alternate URLs (September 11)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Recognized lowercase, hyphenated, encoded, and safely double-encoded Talmud aliases now permanently redirect to the exact current tractate and folio URL.</li>
                <li>Valid canonical pages retain their bilingual opening excerpts and self-canonical metadata, while unknown and out-of-range references remain real 404s.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud: Cleaner Hebrew Punctuation (September 9)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Removed redundant standalone dashes after Hebrew questions, exclamations, and combined <strong>?!</strong> punctuation.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud: Bilingual Opening Passages in Server-Rendered Pages (September 8)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Search-crawler responses for 4,708 Talmud pages now include real opening Hebrew/Aramaic and English sections, with source attribution, rather than only a description and navigation.</li>
                <li>Passages are prepared from edition-specific Sefaria exports and shipped with the server, so serving an excerpt does not require a live Sefaria request or a database.</li>
                <li>Link-sharing previews now use a short opening passage where available, while retaining the page title and a generic description for pages without excerpts.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (September 6)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added fourteen source, grammar, and archaic-English expansions, including <strong>Michl.</strong>, <strong>Präp.</strong>, <strong>U. and Th.</strong>, <strong>Kl.Schrr.</strong>, <strong>Lex</strong>, <strong>s. v.</strong>, and <strong>thou art</strong>.</li>
                <li>Extended safe multi-letter Roman-numeral conversion from <strong>xxi</strong> through <strong>xlix</strong>; the ambiguous standalone <strong>l</strong> remains unchanged.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow: More Abbreviation Expansions (September 3)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Reconciled the reader against Jastrow’s own abbreviation list and added 34 previously missing source forms.</li>
                <li>Added 20 more abbreviations verified in sampled dictionary definitions, including <strong>Part. pass.</strong>, <strong>sq.</strong>, <strong>infra.</strong>, <strong>ed. Lag.</strong>, <strong>Pers.</strong>, <strong>Arab.</strong>, and <strong>Engl.</strong>.</li>
                <li>Added <strong>incorr.</strong> (incorrect) and lowercase <strong>in gen.</strong> (in general), and standardized <strong>ed.</strong> as “edition(s).”</li>
                <li>Excluded ambiguous standalone one-letter forms from global replacement and added regression coverage for boundaries, contextual precedence, and HTML safety.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (September 3)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar and terminology: <strong>geneal.</strong>, <strong>redupl.</strong>, <strong>explan.</strong>, <strong>unintelling.</strong>, <strong>idolatr.</strong>, <strong>metath.</strong>, <strong>collat.</strong>, <strong>d. f.</strong>, <strong>interr.</strong>, <strong>eschatol.</strong>, and <strong>Periphr.</strong>.</li>
                <li>References and directions: <strong>post-ex.</strong>, <strong>Apr.</strong>, <strong>NNW.</strong>, <strong>ch.</strong>, <strong>Odyss.</strong>, and <strong>Il.</strong>.</li>
                <li>Multi-letter Roman numerals from <strong>ii</strong> through <strong>xx</strong> now display as numbers; risky standalone <strong>v</strong> and <strong>x</strong> mappings are excluded.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* August 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            August 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">Header Logo Updated to Bekiut Icon (August 1)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The site header and mobile menu now show the new Bekiut "ב" monogram instead of the old ChavrutAI book icon.</li>
                <li>Restored the original ChavrutAI names in the blog-article titles on the About page — they refer to published posts and are kept as a historical record.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Number Display Fix: "Ten Thousands" (August 1)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed plural myriads (Hebrew <strong>רבבות</strong>) displaying incorrectly in English Talmud text: "ten thousands" now renders as "10,000s" instead of "10 thousands", and "two ten-thousands" as "two 10,000s" instead of "12-thousands" (e.g. Yevamot 63b–64a).</li>
              </ul>
            </div>

          </div>
        </div>

        {/* July 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            July 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">Rebrand: ChavrutAI is now Bekiut (July 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The site has a new name — <strong>Bekiut</strong> — reflecting its focus on broad, structured coverage of the classical Jewish library. Everything else works exactly as before.</li>
                <li>New wordmark and "ב" monogram logo in the existing parchment-and-navy palette, including new favicons, home-screen icons, and social-media preview image.</li>
                <li>Page titles, descriptions, and social sharing cards now use the Bekiut name throughout.</li>
                <li>Earlier changelog entries keep the original name as a historical record.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Unified Site Header Across All Pages (July 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Replaced leftover copies of the old page header on over twenty pages (dictionaries, indexes, contents pages, scholarship, sitemap, contact, and more) with the single shared header in the new ParchmentScholar style.</li>
                <li>Every page now shows the same navigation (Library, Search, About ChavrutAI), and future header improvements apply everywhere at once.</li>
                <li>The scholarship reader keeps its Display settings (theme, text size, line spacing, Hebrew font) and reading-progress bar, now integrated into the shared header.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sitewide "ParchmentScholar" Rollout — Header, Footer & Contents Pages (July 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Extended the new homepage design to the shared site header and footer: navy logo with text navigation links, a muted footer surface with text-only links, and a simplified flat theme picker.</li>
                <li>Redesigned all five contents pages (Babylonian Talmud, Bible, Mishnah, Jerusalem Talmud, Mishneh Torah) with Georgia serif headings, each collection's signature color bar above the title, and flat near-square tractate/book cards.</li>
                <li>Section headers are now left-aligned with hairline dividers and Hebrew names alongside the English, replacing the older centered, card-heavy layout.</li>
                <li>Collection color bars adapt automatically to dark mode.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Homepage Redesign — "ParchmentScholar" (July 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Redesigned the homepage with a clean, scholarly look: white background, Georgia serif headings, navy text links, and near-square corners.</li>
                <li>Each of the five text collections (Babylonian Talmud, Tanakh, Mishnah, Jerusalem Talmud, Mishneh Torah) now has its own signature color, shown as a short underline bar above its title, with Hebrew names alongside the English.</li>
                <li>New hero section with a prominent search bar, a quick-access row (today's Daf Yomi, Famous Pages, Search), and a simplified Study Tools section of plain text links.</li>
                <li>Removed heavy cards, shadows, and icon clutter for a lighter, faster page; the footer copyright year now updates automatically.</li>
                <li>Documented the new design language in the codebase so the rest of the site can adopt the same uniform style.</li>
              </ul>
            </div>

          </div>
        </div>

        {/* June 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            June 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (June 29)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>plur.</strong> (plural), <strong>irreg.</strong> (irregular), <strong>indeclin.</strong> (indeclinable), <strong>affirm.</strong> (affirmative).</li>
                <li>Vocabulary: <strong>contemp.</strong> (contemporary), <strong>corresp.</strong> (corresponding), <strong>subseq.</strong> (subsequent), <strong>purif.</strong> (purification), <strong>interpol.</strong> (interpolation), <strong>txt</strong> (text).</li>
                <li>Archaic English: <strong>hither</strong> → here.</li>
                <li>Languages / sources: <strong>Jüd.</strong> (Jüdische), <strong>Rabbin.</strong> (Rabbinical), <strong>Joseph (Ant).</strong> (Josephus, Antiquities), <strong>Esth.</strong> (Esther).</li>
                <li>Sources: <strong>Dl (Par</strong> (Delitzsch, Wo lag das Paradies?), <strong>Alttest. Unters.</strong> (Alttestamentliche Untersuchungen), <strong>Bd</strong> (Bädeker), <strong>Bd (Pal</strong> (Bädeker, Palestine and Syria), <strong>Poet. Acc</strong> (Accentuation of Poetical Books), <strong>Hariri Cons.</strong> (al-Ḥariri, Consessus [Maqāmāt]).</li>
                <li>Fixed citation references where BDB put a space before a superscript note (e.g. <strong>Dl <sup>Par&nbsp;…</sup></strong>) — these were producing a double space that stopped contextual abbreviations from expanding; they now render and expand correctly.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Search Engine Optimization Fix (June 29)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Restored per-page titles, descriptions, social-share previews, and structured data for search engines and link previews. After the recent modernization, every page had been showing the homepage's information to crawlers; each page now serves its own.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Behind-the-Scenes: Codebase Modernization (June 27)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Migrated the project to a modern pnpm-based architecture. This is an internal change with no effect on the site's features, but it makes future development faster and more reliable.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions &amp; a "Derived From" Fix (June 27)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>Hithpōʿl.</strong> (Hithpo'el), <strong>Pōʿl.</strong> (Po'el).</li>
                <li>Vocabulary: <strong>kg.</strong> (king), <strong>b. c.</strong> (BCE), <strong>Mar.</strong> (March), <strong>cuneif.</strong> (cuneiform), <strong>inscr.</strong> (inscriptions).</li>
                <li>Proper names: <strong>Sennach.</strong> (Sennacherib), <strong>Nebuchad.</strong> (Nebuchadnezzar).</li>
                <li>Reference works: <strong>Encycl.</strong> (Encyclopedia), <strong>Encycl. Brit.</strong> (Encyclopedia Britannica), <strong>Comp. Hex.</strong> (Composition des Hexateuchs), <strong>Dl (Pa</strong> (Delitzsch, Wo lag das Paradies?).</li>
                <li>Journals: <strong>Andover Rev.</strong> (Andover Review), <strong>Athen.</strong> (The Athenaeum), <strong>Acad.</strong> (The Academy).</li>
                <li>Reference works: <strong>Rel. Bab.</strong> (Religion of Babylonia and Assyria), <strong>Mél. de Crit.</strong> (Mélanges de Critique), <strong>Hierogl. WB.</strong> (Hieroglyphisch-demotisches Wörterbuch).</li>
                <li>Scholars: <strong>Dl (K</strong> (Delitzsch, Sprache der Kossäer).</li>
                <li>Fixed abbreviations not expanding after BDB's <strong>&lt;</strong> "derived from" marker (e.g. <strong>Bab.</strong> in the entry for Nimrod) — a literal <strong>&lt;</strong> was being mistaken for the start of an HTML tag.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions &amp; a Fix (June 2)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar / vocabulary: <strong>identif.</strong> (identified), <strong>OHeb</strong> (Old Heb).</li>
                <li>Archaic English: <strong>goeth</strong> → goes.</li>
                <li>Latin: <strong>dei</strong> (god), <strong>regis</strong> (king).</li>
                <li>Sources / scholars: <strong>Ency. Brit.</strong> (Encyclopedia Britannica), <strong>Röm. Gesch.</strong> (Römische Geschichte), <strong>Tabl.</strong> (Tablet).</li>
                <li>Bible / texts: <strong>Ezech.</strong> (Ezekiel), <strong>Makk.</strong> (Maccabees), <strong>Lu</strong> (Luke).</li>
                <li>Sources / scholars: <strong>Schöpf.</strong> (Schöpfung), <strong>d. H.</strong> (van der Hooght — now also expands when not preceded by "van"), <strong>ÄgM</strong> (Ägypten und die Bücher Moses).</li>
                <li>Fixed <strong>Lu</strong> — it previously expanded incorrectly to <em>Martin Luther</em>; it now correctly expands to <em>Luke</em>.</li>
              </ul>
            </div>

          </div>
        </div>

        {/* May 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            May 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Abbreviation Matching Bug Fix (May 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a word-boundary bug where short abbreviation keys could match inside a longer word when the surrounding letters were non-English. For example, <strong>Pe</strong> (Peʿal) was wrongly expanding inside the name <em>Peḳaḥ</em>, rendering it as <em>Pealḳaḥ</em>. Abbreviations now only expand when they form a complete token, correctly handling accented transliterations, Hebrew, and Greek text.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (May 31)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>Hithpa.</strong> (Hithpa'el), <strong>Hithpo.</strong> (Hithpo'el), <strong>causat.</strong> (causative).</li>
                <li>Vocabulary: <strong>conject.</strong> (conjecture), <strong>interpr.</strong> (interpreting), <strong>obsol.</strong> (obsolete), <strong>cap.</strong> (chapter).</li>
                <li>Languages: <strong>Amhar.</strong> (Amharic), <strong>Tigr.</strong> (Tigrinya), <strong>Kurd.</strong> (Kurdish).</li>
                <li>Sources: <strong>Jarhb.</strong> (Jahrbücher).</li>
                <li>Symbols: <strong>ψ</strong> (Psalms).</li>
                <li>Scholars / sources: <strong>M`Lean</strong> (McLean), <strong>Abh. z. Arabic Philol.</strong> (Abhandlungen zur arabischen Philologie), <strong>Arm. Stud.</strong> (Armenische Studien), <strong>Ges. Abh.</strong> (Gesammelte Abhandlungen), <strong>Lag (Or</strong> → Lagarde (Orientalia).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions &amp; a Fix (May 30)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Sources / editions: <strong>V. d. H</strong> (van der Hooght), <strong>Sora</strong> (Sura), <strong>Var. Lect.</strong> (Variae Lectiones), <strong>Jüd. Ztschr.</strong> (Jüdische Zeitschrift), <strong>ad loc.</strong> (at the place).</li>
                <li>Fixed <strong>Norzi</strong> — now expands to <em>Yedidya Nortzi (Minḥat Shai)</em>, naming his masoretic work.</li>
                <li>Added <strong>Delitzsch (W</strong> and <strong>Dl (W</strong> → <em>Delitzsch (Assyrisches Wörterbuch)</em>, naming his Assyrian dictionary.</li>
                <li>Grammar: <strong>Ithp.</strong> → <em>Ithpeʿel</em> (Aramaic verb stem); <strong>ms.</strong> → <em>masculine singular</em>.</li>
                <li>Scholars: <strong>Prät</strong> → <em>Prätorius</em>.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Headwords Searchable (May 30)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Three more BDB headwords that were missing from consonant search now appear in results: <strong className="font-hebrew">הַל</strong>, <strong className="font-hebrew">לָט</strong>, and <strong className="font-hebrew">לֹט</strong> (e.g. searching <span className="font-hebrew">לט</span> now returns both <span className="font-hebrew">לָט</span> and <span className="font-hebrew">לֹט</span>).</li>
                <li>They also now appear in the browsable <strong>Headword Index</strong> under their respective letters.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (May 30)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>demonstr.</strong> (demonstrative), <strong>disj.</strong> (disjunctive), <strong>cohort.</strong> (cohortative), <strong>contin.</strong> (continuation), <strong>syll.</strong> (syllable), <strong>gutt.</strong> (guttural), <strong>predic.</strong> (predicate), <strong>Prep.</strong> (Preposition), <strong>daghesh</strong> (dagesh).</li>
                <li>Vocabulary: <strong>combin.</strong> (combination), <strong>geograph.</strong> (geographical), <strong>individ.</strong> (individual), <strong>connexion</strong> (connection).</li>
                <li>Sources / scholars: <strong>Od.</strong> (Odyssey), <strong>Hdt</strong> (Herodotus), <strong>Nat. Hist. Bib.</strong> (Natural History of the Bible), and <strong>Dr (Sm</strong> → Driver (Samuel) in the <a href="/bdb?q=%D7%95" className="text-primary hover:underline">וְ</a> entry.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Grammatical Particles Now Searchable (May 30)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Seven core grammatical particles that were missing from BDB search now appear in results: <strong className="font-hebrew">לְ</strong> (to, for), <strong className="font-hebrew">מִן־</strong> (from), <strong className="font-hebrew">וְ</strong> (and), <strong className="font-hebrew">בְּ</strong> (in), <strong className="font-hebrew">כְּ</strong> (like, as), <strong className="font-hebrew">הֲ</strong> (interrogative), and <strong className="font-hebrew">פֶּן־</strong> (lest).</li>
                <li>These short prepositions and prefixes exist in BDB but were invisible to the dictionary's consonant search; they're now merged in alongside regular results (e.g. searching <span className="font-hebrew">פן</span> returns both <span className="font-hebrew">פֶּן־</span> and <span className="font-hebrew">פִּנָּה</span>).</li>
                <li>They also now appear in the browsable <strong>Headword Index</strong> under their respective letters.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer: Range Selection via Dropdowns (May 25)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a <strong>Range Selection</strong> block on the Sugya Viewer page: pick a tractate, a starting page+section, and an ending page+section to build a multi-amud reference without needing to type a URL.</li>
                <li>Range is limited to a single tractate and up to 10 amudim; inline validation shows when the selection is invalid or too large.</li>
                <li>Generates the same shareable URL format as before (e.g. <code className="text-xs bg-secondary px-1 rounded">/sugya-viewer?Berakhot.10a.26-10b.5</code>).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (May 25)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>superl.</strong> (superlative), <strong>Hithpōʿ.</strong> (Hithpo'el), <strong>metapl.</strong> (metaplasmic), <strong>reflex.</strong> (reflexive), <strong>Spec.</strong> (Specifically).</li>
                <li>Textual operations: <strong>edds.</strong> (editions), <strong>transp.</strong> (transposes), <strong>leg.</strong> (to be read), <strong>evid.</strong> (evidence).</li>
                <li>Vocabulary: <strong>Identif.</strong> (Identification), <strong>connex.</strong> (connection), <strong>penins.</strong> (peninsula), <strong>dyn.</strong> (dynasty), <strong>contempt.</strong> (contemptuous).</li>
                <li>Sources: <strong>Ecclus</strong> (Ben Sira / Ecclesiasticus).</li>
                <li>Archaic English: <strong>maketh</strong> → makes; <strong>nisi</strong> (unless).</li>
                <li>Scholars / sources: <strong>G. Jacob</strong> (Georg Jacob); <strong>Arab. Dicht.</strong> (Arabischen Dichtern); <strong>Yakut</strong> (Yaqut al-Hamawi); <strong>Altisr. Kultst.</strong> (Altisraelitische Kultstätten); <strong>Rel.Gesch.</strong> (Religions-geschichte); <strong>RS (Sem</strong> → W. Robertson Smith (Religion of Semites); <strong>Sinai and Pal.</strong> (Sinai and Palestine).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (May 24)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Grammar: <strong>personif.</strong> (personification), <strong>indecl.</strong> (indeclinable), <strong>vbb.</strong> (verbs), <strong>dicendi</strong> (of speaking), <strong>agendi</strong> (of action), <strong>double opt.</strong> (double optative), <strong>interrrog.</strong> (interrogative), <strong>Prob.</strong> (Probably); <strong>ag.</strong> (against); <strong>abbrev.</strong> (abbreviation).</li>
                <li>Scholars / sources: <strong>Boch</strong> / <strong>Boch.</strong> (Bochart); <strong>Origen Hom</strong> → Origen Homilies; <strong>Tsepreghi (Diss. Lugd.</strong> → Csepreghi (Leiden dissertation); <strong>Kraetz.</strong> (Kraetzschmar); <strong>Lag (M.</strong> → Lagarde (Mittheilungen); <strong>Lb.</strong> (Lehrbuch); <strong>Targ.</strong> (Targum); <strong>Morg.</strong> (Morgenländische); <strong>Nota Rel. im Hebr.</strong> (Nota Relativi im Hebräischen); <strong>Am. J. Sem. Lang.</strong> (American Journal of Semitic Languages); <strong>Leben n. d. Tode</strong> (Leben nach dem Tode); <strong>Kosmol.</strong> (Kosmologie); <strong>Σ Θ</strong> (Symmachus &amp; Theodotion); <strong>ℌ</strong> (Hebrew Consonantal Text).</li>
                <li>Vocabulary: <strong>crocod.</strong> (crocodile), <strong>hippopot.</strong> (hippopotamus), <strong>the v.</strong> (the verse), <strong>doest</strong> → do; <strong>canst</strong> → can; <strong>in K</strong> (in Kings).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Additional Abbreviation Expansions</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added more grammatical and scholarly abbreviations: <strong>orthogr.</strong> (orthography), <strong>coh.</strong> (cohortative), <strong>immed.</strong> (immediately), <strong>rhetor.</strong> (rhetorical), <strong>narrat.</strong> (narrative), <strong>sacrif.</strong> (sacrificial), <strong>tabern.</strong> (tabernacle), <strong>artif.</strong> (artificial), <strong>disting.</strong> (distinguish), <strong>distinct.</strong> (distinction), <strong>betw.</strong> (between), and <strong>Syn.</strong> (Synonym).</li>
                <li>Added more Bible book / proper-name abbreviations: <strong>Exod.</strong> (Exodus), <strong>Napht.</strong> (Naphtali), <strong>Est</strong> (Esther), <strong>La</strong> (Lamentations), and <strong>Hg</strong> (Haggai).</li>
                <li>Added archaic English modernizations: <strong>wouldst</strong> → would, <strong>mayest</strong> → may, <strong>spake</strong> → spoke.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Frequency Counts as Readable Parentheticals</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>BDB tags every Hebrew lemma form with the number of times it occurs in the Hebrew Bible. Sefaria's source markup encodes these as tiny subscript numbers (e.g. <span dir="rtl">יְהוָֹה</span><sub>6518</sub>) which were hard to read inline. They now render as natural parentheticals — <em>(6518 times)</em> — so the count reads as part of the sentence. See e.g. <a href="/bdb?q=%D7%99%D7%94%D7%95%D7%94" className="text-primary hover:underline">יהוה</a></li>
                <li>Restored the leading <strong>c.</strong> ("circa") frequency marker at the start of entries like <a href="/bdb?q=%D7%99%D7%94%D7%95%D7%94" className="text-primary hover:underline">יהוה</a> — BDB writes "c. 6823" for the total count, but Sefaria's API strips the "c." prefix. ChavrutAI now restores it so the entry begins "c. 6823 i.e. …" as in the original lexicon.</li>
                <li>Added <strong>n.pr.dei</strong> (noun proper divine name) to the abbreviation expansions — the periodless form BDB uses inside the יהוה entry.</li>
                <li>Fixed <strong>Lag<sup>Sym</sup></strong> — it now expands to <em>Lagarde (Symmicta)</em>, the specific Lagarde work BDB is citing. Previously the superscript pattern was being unpacked as "Lagarde (Symmachus)" because the inner "Sym" was matching the general Symmachus abbreviation.</li>
                <li>Fixed <strong>Nes<sup>Eg</sup></strong> — patterns like <em>Nes<sup>Eg 67</sup></em> now expand to <em>E. Nestle (Eigennamen 67)</em> rather than leaving the bare "Eg" abbreviation unexpanded. Added <strong>Eg</strong> / <strong>Eg.</strong> → <em>Eigennamen</em> (Nestle's <em>Die israelitischen Eigennamen</em>) so the page number after the abbreviation no longer prevents expansion.</li>
                <li>Fixed the <strong>+ marker</strong> family: <strong>+.</strong> ("and more.") was not expanding because the regex used a word-boundary on the left edge, and word-boundaries don't fire between two non-word characters (a space and the <code>+</code>). The leading edge now falls back to a negative lookbehind, so all four BDB "and more" markers expand correctly: <strong>+;</strong>, <strong>+,</strong>, <strong>+.</strong>, and <strong>+&nbsp;(</strong>.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviation Expansions (Bible Books, Scholarly Terms, Archaic English)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added more Bible book / source abbreviations: <strong>Mal</strong> (Malachi), <strong>Hos</strong> (Hosea), <strong>Ju</strong> / <strong>Ju.</strong> (Judges), <strong>Jon</strong> (Jonah), <strong>Lv.</strong> (Leviticus), <strong>Jos.</strong> (Joshua), <strong>Chr</strong> (Chronicles), <strong>Ec</strong> (Ecclesiastes), <strong>Rom</strong> (Romans), <strong>Lk</strong> (Luke), <strong>2 Pet</strong> (2 Peter), <strong>NT</strong> (New Testament), and the symbols <strong>ψψ</strong> (Psalms), <strong>WisdLt</strong> (Wisdom Literature), and <strong>S &amp; K</strong> (Samuel &amp; Kings)</li>
                <li>Added scholarly / source references: <strong>Jos</strong> (Josephus), <strong>Aq</strong> (Aquila), <strong>Sym</strong> (Symmachus), <strong>BarHeb.</strong> (Bar Hebraeus), <strong>Rab.</strong> (Rabbis), and <strong>Ger.</strong> (German)</li>
                <li>Added grammatical / rhetorical terms: <strong>em.</strong> (emends), <strong>pref.</strong> (prefix), <strong>alw.</strong> (always), <strong>circumst.</strong> (circumstantial), <strong>modif.</strong> (modifying), <strong>anomal.</strong> (anomalous), <strong>enum.</strong> (enumeration), <strong>Excurs.</strong> (Excursus), <strong>interpret.</strong> (interpretation), <strong>liter.</strong> (literature), <strong>Trans.</strong> (Translation), <strong>agst.</strong> (against), <strong>improb.</strong> (improbable), <strong>etymol.</strong> (etymology), <strong>symbol.</strong> (symbolic), <strong>fr.</strong> (from), <strong>Orig.</strong> (Originally), <strong>hist.</strong> (historical), <strong>scrib.</strong> (scribal), <strong>substit.</strong> (substituted), <strong>husb.</strong> (husband), and <strong>transit.</strong> (transition)</li>
                <li>Added the BDB "and more" markers <strong>+;</strong>, <strong>+,</strong>, <strong>+.</strong>, and <strong>+&nbsp;(</strong>, plus the archaic <em>thyself → yourself</em></li>
                <li>Added work / publication abbreviations: <strong>Psalt. Hieron.</strong> (Psalterium Hieronymi) and <strong>Brit. &amp; For. Ev. Rev.</strong> (British and Foreign Evangelical Review). Also added <strong>S K</strong> as a spacing variant of the existing <strong>S &amp; K</strong> (Samuel &amp; Kings).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">New Reference Pages: Jastrow Abbreviations &amp; Talmud Term Replacements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New page at <a href="/jastrow/abbreviations" className="text-primary hover:underline">/jastrow/abbreviations</a> listing every abbreviation expanded inline by the Jastrow reader (~400 entries) — rabbinic source abbreviations, grammatical shorthand, Latin phrases, and scholar surnames. Linked from the "About this dictionary" panel on the Jastrow search page.</li>
                <li>New page at <a href="/talmud/term-replacements" className="text-primary hover:underline">/talmud/term-replacements</a> showing every inline terminology update ChavrutAI applies to the English translation of the Talmud, grouped by category (divine references, Talmudic terms, personal names, Hebrew calendar, ordinals, and more). Linked from the main About page in the "What text processing improvements are made?" section.</li>
                <li>Both pages support a live filter and link out to Sefaria's digitized originals where applicable.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Searchable Abbreviations Reference Page</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New page at <a href="/bdb/abbreviations" className="text-primary hover:underline">/bdb/abbreviations</a> listing every abbreviation expanded inline by the BDB reader (1,000+ entries) — scholar surnames, grammatical shorthand, Latin phrases, cognate-language tags, Bible book references, and BDB symbols. Filter by abbreviation or expansion, sort either column.</li>
                <li>Linked from the "About this dictionary" panel on the BDB search page.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Another Round of Abbreviation Expansions &amp; Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added grammar &amp; rhetoric terms: <strong>interj.</strong> (interjection), <strong>Interrog.</strong> (Interrogative), <strong>rhet.</strong> (rhetorical), <strong>anacol.</strong> (anacoluthon), <strong>aposiop.</strong> (aposiopesis), <strong>exclam.</strong> (exclamation), <strong>Indef.</strong> (Indefinite), <strong>hypoth.</strong> (hypothetical), <strong>constr.</strong> (construction), <strong>suff.</strong> (suffix), <strong>makk.</strong> (maqaf), <strong>paraph.</strong> (paraphrased), <strong>dittogr.</strong> (dittography), <strong>charact.</strong> (characteristic), <strong>correspond.</strong> (corresponding), <strong>transl.</strong> (translated), <strong>Synon.</strong> (Synonym), <strong>pres.</strong> (present), <strong>appy.</strong> (apparently), <strong>ultim.</strong> (ultimately), and the rhetorical Latin tags <strong>nonne?</strong> ("is it not?") and <strong>Num?</strong> ("can it be?")</li>
                <li>Added more archaic English: <em>hadst → had</em>, <em>dost → do</em>, <em>wouldest → would</em>, <em>shouldst → should</em>, <em>perchance → perhaps</em></li>
                <li>Added Bible book / source abbreviations: <strong>Jb</strong> (Job), <strong>Je</strong> (Jeremiah), <strong>Ez</strong> (Ezekiel), <strong>Hag</strong> (Haggai), and the NT references <strong>Mt</strong> (Matthew), <strong>Mk</strong> (Mark), <strong>Jn</strong> (John); plus <strong>Onk</strong> (Onkelos), <strong>Qor</strong> (Koran), <strong>SAr.</strong> (South Arabian), <strong>CG</strong> (Wright, Comparative Grammar of the Semitic Languages), and the German title <strong>Die Hebr. Condit. sätze</strong></li>
                <li>Also added <strong>introd.</strong> (introduced) and <strong>postB</strong> (post-Biblical)</li>
                <li>Fixed <strong>AG</strong> — now expands to <em>Wright, Arabic Grammar</em> (was incorrectly "Aramaic Grammar")</li>
                <li>Removed three over-eager mappings that produced false positives: bare <strong>Joseph</strong> (was incorrectly always expanding to "Josephus" — usually it's the patriarch), bare <strong>So</strong> (was expanding to "A. Socin" inside ordinary English sentences), and bare <strong>Is</strong> (was firing on the English verb "is" — the period form <strong>Is.</strong> still expands to Isaiah). The longer <strong>Soc</strong>, <strong>JosKi</strong>, and <strong>Ant.</strong> mappings still cover the scholarly references</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: More Abbreviations Expanded — Latin, Archaic English, and Additional Scholars</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Expanded more Latin terms that pepper BDB entries: <strong>rei</strong> ("of the thing"), <strong>vel</strong> ("or"), <strong>sub</strong> / <strong>supra</strong> ("under (the entry)" / "above"), <strong>et</strong> ("and"), <strong>et al.</strong>, <strong>et seq.</strong>, and <strong>consec.</strong> ("vav-consecutive"). See e.g. <a href="/bdb?q=%D7%A9%D6%B8%D7%81%D7%90%D6%B7%D7%9C" className="text-primary hover:underline">שָׁאַל</a></li>
                <li>Modernized common KJV-style archaisms: <em>thou/thee → you</em>, <em>thy/thine → your</em>, <em>ye → you</em>, <em>hast → have</em>, <em>hath → has</em>, <em>doth → does</em>, <em>saith → says</em>, <em>shew → show</em>, <em>shalt → shall</em>, <em>wilt → will</em>, <em>wert → were</em>, <em>ass → donkey</em>, and similar</li>
                <li>Added more scholar / source abbreviations: <strong>Toy</strong> (C. H. Toy), <strong>van d. H.</strong> (van der Hooght), <strong>Frey</strong>, <strong>Dozy</strong>, <strong>RSLag</strong> (Lagarde, Reliquiae), <strong>RobGes</strong> (Gesenius via Robinson), and <strong>Safa</strong> / <strong>Safait.</strong> (Safaitic)</li>
                <li>Fixed a silent bug where abbreviations like <strong>Thes</strong>, <strong>AV</strong>, <strong>VB</strong>, <strong>SS</strong> were skipped whenever the surrounding clause contained a literal <code>&gt;</code> character (which BDB uses as a "preferred over" marker). Affected dozens of entries — see e.g. <a href="/bdb?q=%D7%9C%D6%B8%D7%A7%D6%B7%D7%97" className="text-primary hover:underline">לָקַח</a></li>
                <li>Fixed <strong>Ephr.</strong> — now expands to <em>Ephraim</em> (was incorrectly "Ephrem")</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Collapsed Outline &amp; Clearer Section Headers</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The entry outline now shows only the two shallowest levels by default — for a long entry like <a href="/bdb?q=%D7%94%D6%B8%D7%9C%D6%B7%D7%9A%D6%B0" className="text-primary hover:underline">הָלַךְ</a> that's the verbal stem (<strong>Qal.</strong>) and the numbered senses (<strong>1.</strong>, <strong>2.</strong>, …). Deeper lettered sub-sections (<strong>a.</strong>, <strong>b.</strong>, …) and inline Greek sub-markers (<strong>α.</strong>, <strong>β.</strong>, …) collapse behind a <strong>Show nested items (N more)</strong> toggle. Applies to both the inline outline and the floating outline panel</li>
                <li>Verbal-stem section headers in the entry body (<strong>Qal.</strong>, <strong>Niph.</strong>, <strong>Hiph.</strong>, <strong>Hithp.</strong>, …) now sit on their own line above the section text, with a horizontal divider and extra spacing above the section. Roman-numeral super-sections (<strong>I.</strong>, <strong>II.</strong>) get a lighter dashed separator. Long entries like <a href="/bdb?q=%D7%91%D6%B4%D6%BC%D7%90%D6%B8%D7%94" className="text-primary hover:underline">בִּאָה</a> are now much easier to scan because each new conjugation reads as a real section break rather than a pill blending into prose</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Person/Number/Gender Abbreviations</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Person markers that BDB uses for verb conjugations — <strong>1 s.</strong>, <strong>2 s.</strong>, <strong>3 s.</strong>, <strong>1 pl.</strong>, <strong>2 pl.</strong>, <strong>3 pl.</strong>, plus their gendered variants <strong>3 fs.</strong>, <strong>3 ms.</strong>, <strong>3 mp.</strong>/<strong>3 mpl.</strong>, <strong>3 fp.</strong>/<strong>3 fpl.</strong>, and the spaced forms <strong>3 m. s.</strong>, <strong>3 f. pl.</strong>, etc. — now expand to readable labels like <em>3rd-person feminine singular</em> and <em>3rd-person masculine plural</em></li>
                <li>Added <strong>c.</strong> → <em>with</em> (the Latin <em>cum</em>, used heavily in BDB syntax notes like "γ. c. preposition"). The expander is careful not to touch the lettered section label <strong>c.</strong> when it appears in bold as a sub-sense marker</li>
                <li>The abbreviation <strong>loc.</strong> now expands to <em>location</em> (previously the more confusing "local, locality")</li>
                <li>Fixed Greek sub-markers not showing up in the BDB outline for entries like <a href="/bdb?q=%D7%94%D6%B8%D7%9C%D6%B7%D7%9A%D6%B0" className="text-primary hover:underline">הָלַךְ</a>. BDB uses two surface forms for these markers — <strong>α.</strong> with a period, and parenthesised <strong>(α)</strong> with no period — and the outline previously only recognised the period form. Now both forms appear as outline rows and the closing paren stays visible in the body text</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Outline Hamburger, Scroll Tracking &amp; Section-Header Polish</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a hamburger menu fixed to the top-left of the viewport that opens a floating outline panel for the BDB entry you're currently reading. The button stays in place as you scroll so the outline remains one click away even deep inside long entries like <a href="/bdb?q=הָלַךְ" className="text-primary hover:underline">הָלַךְ</a>, and the panel highlights the section you're currently in</li>
                <li>Sense headers whose abbreviations get expanded into pills (e.g. <strong>Niph.</strong> → <em>Niphal</em>, <strong>Hithp.</strong> → <em>Hithpael</em>) now stay visually bold and body-sized, so they still read as clear section headers rather than collapsing into small monospace pills mid-prose</li>
                <li>The <strong>Split by semicolons</strong> toggle is now on by default — most BDB entries are easier to scan with parallel clauses indented</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Hierarchical Entry Outline, Pill Wrapping &amp; Semicolon Splitting Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a hierarchical, hyperlinked outline at the top of multi-section BDB entries. Long entries like <a href="/bdb?q=הָלַךְ" className="text-primary hover:underline">הָלַךְ</a> now show a nested jump list covering all five BDB structural levels — verbal stems (<strong>Qal</strong>, <strong>Niph.</strong>, <strong>Hithp.</strong>, <strong>Hiph.</strong>, …), Roman-numeral super-sections (<strong>I.</strong>, <strong>II.</strong>), numbered senses (<strong>1.</strong>, <strong>2.</strong>, …), lettered sub-sections (<strong>a.</strong>, <strong>b.</strong>, <strong>c.</strong>, …) and inline Greek-letter sub-sub-markers (<strong>α.</strong>, <strong>β.</strong>, <strong>γ.</strong>, <strong>δ.</strong>, …) that appear mid-sense for things like preposition-grouped usages. Each row shows a short italic gloss extracted from the entry text and smooth-scrolls to its section. Greek markers that repeat within a sense (BDB reuses α./β./γ. across sub-groups) each get their own unique anchor so you land on the right occurrence</li>
                <li>Outline levels normalize to the shallowest level present, so a flat entry with only numbered senses (like <a href="/bdb?q=אָב" className="text-primary hover:underline">אָב²</a>) renders flush-left while a deeply-structured entry indents stems / numbers / letters proportionally</li>
                <li>Fixed long abbreviation pills (e.g. <em>Corpus Inscriptionum Semiticarum</em>) that previously stretched the page horizontally — pills now wrap at spaces while keeping their rounded background on each line</li>
                <li>Fixed a bug where <strong>Split by semicolons</strong> only divided paragraphs from the second one onward; the first paragraph of each entry is now also split at semicolons when the option is enabled</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">About Page: Recognition Section</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a Recognition section to the About page listing ChavrutAI's inclusion in the <a href="https://developers.sefaria.org/docs/powered-by-sefaria" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Sefaria Powered-By directory</a> and the <a href="https://jewishai.me/table.html" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">JewishAI Internet Index</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Numbered &amp; Lettered Section Labels</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a bug where numbered and lettered section labels — <strong>1.</strong>, <strong>2.</strong>, <strong>a.</strong>, <strong>b.</strong>, <strong>c.</strong>, etc. — were silently dropped from BDB entries. The root cause was that our parser was reading a <code className="text-xs bg-secondary px-1 rounded">number</code> field that does not exist in BDB Dictionary data; the correct field is <code className="text-xs bg-secondary px-1 rounded">num</code>. Labels now appear in bold at the start of each sub-section</li>
                <li>Fixed a secondary bug where the letter <strong>c.</strong> (used as a section label, e.g. <em>c. †Genesis 15:13</em>) was being incorrectly expanded to "with" by the abbreviation expander. The standalone <code className="text-xs bg-secondary px-1 rounded">c.</code> mapping has been removed; compound forms like <em>c. acc.</em> ("with accusative") are unaffected</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB: Verbal Stem Labels &amp; Semicolon Splitting</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a bug where verbal stem section headers — <strong>Qal</strong>, <strong>Niph.</strong>, <strong>Pi.</strong>, <strong>Hithp.</strong>, <strong>Hiph.</strong>, etc. — were silently dropped from BDB entries. The root cause was that BDB Dictionary entries carry these labels in a <code className="text-xs bg-secondary px-1 rounded">form</code> field rather than the <code className="text-xs bg-secondary px-1 rounded">grammar.verbal_stem</code> field our parser was reading; the fix reads both, and the label now appears in bold before the first conjugation in each stem section</li>
                <li>Added an opt-in <strong>Split by semicolons</strong> toggle on the BDB page (off by default). When enabled, each em-dash paragraph is further divided at semicolons: the first clause sits flush, and each following clause is indented with a left border — making it easier to scan entries with many parallel sub-definitions. Semicolons are preserved in the text</li>
                <li>Em-dash paragraph breaks remain the primary visual divider (full-width horizontal rule with generous spacing); semicolon breaks are deliberately lighter (thin left border, small indent) so the two levels of structure stay visually distinct</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">New Works: J.N. Epstein's Introductions to Classical Rabbinic Literature</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added two major works by Jacob Nahum Epstein, accessible under Study Tools: <strong>Introductions to Tanaitic Literature</strong> (Mishnah, Tosefta, and Halakhic Midrashim) and <strong>Introductions to Amoraic Literature</strong> (Babylonian Talmud)</li>
                <li>Each work is presented as a paginated reader with full Hebrew text, section navigation, and footnotes displayed inline as margin notes on desktop or a collapsible panel on mobile</li>
                <li>Footnote references open as floating popovers on click, keeping the reading flow uninterrupted</li>
                <li>Every section links directly to its corresponding entry on Sefaria for cross-reference</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">BDB &amp; Jastrow: Sefaria-Aligned Abbreviations, Ethiopic Transliteration &amp; Pill Styling</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>BDB scholar / source abbreviations now follow Sefaria's digitized BDB Abbreviations table — added 90+ missing entries (<strong>Nö → Nöldeke</strong>, <strong>Wellh → Wellhausen</strong>, <strong>Ew → Ewald</strong>, <strong>KAT2/KAT3 → Schrader, Keilinschriften</strong>, <strong>NHWB → Levy, Neuhebr. Wörterbuch</strong>, A/B/L codices, RV/AV, etc.) and corrected <strong>loc. → "local, locality"</strong> (was "locative") and <strong>MI → "Mesha Inscription"</strong> (was "Moabite Inscription")</li>
                <li>Each expanded abbreviation is now rendered as a small monospace pill, so consecutive expansions like "Wellhausen Nöldeke" read as two distinct authority tags instead of a single confusing phrase. Applies to both BDB and Jastrow</li>
                <li>Added <strong>Ethiopic (Ge'ez) → Latin transliteration</strong> alongside the existing Greek, Arabic (DIN 31635), and Syriac → Hebrew annotators. Each Ethiopic syllable now renders inline with its scholarly transliteration in brackets</li>
                <li>Fixed crawler-side meta tags for entry pages like <code className="text-xs bg-secondary px-1 rounded">/bdb?q=...</code> and <code className="text-xs bg-secondary px-1 rounded">/jastrow?q=...</code>: a stale path resolution was causing search-engine bots to receive the homepage title and description for every dictionary search</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Dictionary Cleanup: Faster Cross-References &amp; Sharper Letter Browsing</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Clicking an internal cross-reference inside a Jastrow or BDB entry (e.g. <em>v. אבא</em>) now navigates instantly without a full page reload — the new search runs in place and back/forward through your history works as expected</li>
                <li>The "Browse by Letter" buttons now go straight to the full headword index for that letter, in one click</li>
                <li>The headword index now only lists entries that actually resolve to a real definition — about 3,800 BDB "ghost" headwords advertised by Sefaria's API but with no retrievable entry have been pruned, so every word you click on the letter pages leads somewhere</li>
                <li>Behind the scenes: removed dead server endpoints, consolidated the Hebrew alphabet definition, and moved dictionary data files into <code className="text-xs bg-secondary px-1 rounded">shared/</code> so both readers stay in sync</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">New: BDB Hebrew Bible Dictionary &amp; Reorganized Dictionary URLs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a <strong>Brown-Driver-Briggs (BDB) Hebrew Bible Dictionary</strong> reader at <code className="text-xs bg-secondary px-1 rounded">/bdb</code> — search by Hebrew root, browse by letter, autosuggest, and clickable Bible citations</li>
                <li>BDB Bible references like "Nu 21:30" now display as their full form ("Numbers 21:30") and link directly to the corresponding chapter in the ChavrutAI Bible reader</li>
                <li>BDB cross-references between entries (e.g. <em>II. אבה</em>) stay inside the BDB reader — no jumping out to Sefaria</li>
                <li>Curated abbreviation expansion for BDB grammatical &amp; source-critical terms (Pf., Impf., cstr., LXX, Aram., etc.)</li>
                <li>The Jastrow Dictionary moved from <code className="text-xs bg-secondary px-1 rounded">/dictionary</code> to <code className="text-xs bg-secondary px-1 rounded">/jastrow</code>; old URLs (including bookmarks like <code className="text-xs bg-secondary px-1 rounded">/dictionary?q=כתב</code>) automatically redirect</li>
              </ul>
            </div>
          </div>
        </div>

        {/* April 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            April 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Reader Layout & English Text Refinements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Hebrew and English columns now use a balanced <strong>50/50 split</strong> (matching Mishnah, Bible, and Rambam) instead of the narrower Bavli-style 65/35 layout</li>
                <li>English text now also splits into a new line on <strong>commas</strong> (in addition to periods, semicolons, and colons), mirroring the way the Hebrew is broken up and making the parallel columns line up more closely</li>
                <li>Smart handling of abbreviations: <code className="text-xs bg-secondary px-1 rounded">, etc.</code> / <code className="text-xs bg-secondary px-1 rounded">, i.e.</code> / <code className="text-xs bg-secondary px-1 rounded">, e.g.</code> stay attached to the preceding clause, and the line splits <em>after</em> the abbreviation instead</li>
                <li>Comma-splitting is HTML-aware (won't break inside tag attributes) and skips numeric commas like <code className="text-xs bg-secondary px-1 rounded">1,000</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud English: New Term Replacements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Name normalizations: <strong>Nethanael → Netanel</strong>, <strong>Abuya → Avuya</strong>, <strong>Qappara → Kappara</strong></li>
                <li>Rabbi names brought in line with the existing Hebrew-style transliterations: <strong>R' Joshua → R' Yehoshua</strong>, <strong>R' Jacob → R' Ya'akov</strong>, <strong>R' Jonah → R' Yonah</strong></li>
                <li><strong>proselyte → convert</strong> (and the plural)</li>
                <li><strong>the Day of Atonement → Yom Kippur</strong></li>
                <li><strong>the Eternal → God</strong></li>
                <li><strong>my teacher, → my teacher!</strong> (vocative)</li>
                <li><strong>Hagiographs → Writings</strong> (the third division of the Hebrew Bible)</li>
                <li>Dialogue tags now end in a colon instead of a comma, signaling that quoted speech follows: <code className="text-xs bg-secondary px-1 rounded">He said,</code> → <code className="text-xs bg-secondary px-1 rounded">He said:</code> (also <em>He said to him</em>, <em>He asked / told / answered him</em>, and <em>For example</em>)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi Hebrew: Phrase-Level Punctuation Cues</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Common dialogue and discourse phrases now use clearer punctuation in the Hebrew column, mirroring how the Mishnah Hebrew is already styled</li>
                <li>Period → colon for speech and quotation introducers: <code className="text-xs bg-secondary px-1 rounded">אמר.</code>, <code className="text-xs bg-secondary px-1 rounded">אמר ליה.</code>, <code className="text-xs bg-secondary px-1 rounded">אמר לו.</code>, <code className="text-xs bg-secondary px-1 rounded">אמרו לו.</code>, <code className="text-xs bg-secondary px-1 rounded">ואמרו לו.</code>, <code className="text-xs bg-secondary px-1 rounded">אמר לון.</code>, <code className="text-xs bg-secondary px-1 rounded">אמרין ליה.</code>, <code className="text-xs bg-secondary px-1 rounded">אמרין.</code>, <code className="text-xs bg-secondary px-1 rounded">ויש אומרים.</code>, <code className="text-xs bg-secondary px-1 rounded">דבר אחר.</code>, <code className="text-xs bg-secondary px-1 rounded">ולא כן כתיב.</code></li>
                <li>Period → colon for additional speech / teaching markers, including variants with an optional ו / ד / ה prefix (e.g. <code className="text-xs bg-secondary px-1 rounded">תני.</code> / <code className="text-xs bg-secondary px-1 rounded">ותני.</code> / <code className="text-xs bg-secondary px-1 rounded">דתני.</code> / <code className="text-xs bg-secondary px-1 rounded">התני.</code>): <code className="text-xs bg-secondary px-1 rounded">תני.</code>, <code className="text-xs bg-secondary px-1 rounded">תנינן.</code>, <code className="text-xs bg-secondary px-1 rounded">בעי.</code>, <code className="text-xs bg-secondary px-1 rounded">בעא.</code>, <code className="text-xs bg-secondary px-1 rounded">תימר.</code>, <code className="text-xs bg-secondary px-1 rounded">אומר.</code>, <code className="text-xs bg-secondary px-1 rounded">אומרים.</code></li>
                <li>Period → colon for fixed introductory phrases: <code className="text-xs bg-secondary px-1 rounded">כמאן דמר.</code>, <code className="text-xs bg-secondary px-1 rounded">מאן דמר.</code>, <code className="text-xs bg-secondary px-1 rounded">אין תימר.</code>, <code className="text-xs bg-secondary px-1 rounded">אלא כן אנן קיימין.</code>, <code className="text-xs bg-secondary px-1 rounded">וכתוב.</code>, <code className="text-xs bg-secondary px-1 rounded">מן הדא.</code>, <code className="text-xs bg-secondary px-1 rounded">הדא אמרה.</code></li>
                <li>Period → colon for multi-word attributions where a rabbi name (1–6 words, both רבי and רב) sits between fixed markers: <code className="text-xs bg-secondary px-1 rounded">אמר רבי [x].</code>, <code className="text-xs bg-secondary px-1 rounded">תני רבי [x].</code>, <code className="text-xs bg-secondary px-1 rounded">תנא רבי [x].</code>, <code className="text-xs bg-secondary px-1 rounded">דרש רבי [x].</code>, <code className="text-xs bg-secondary px-1 rounded">רבי [x] אומר.</code>, <code className="text-xs bg-secondary px-1 rounded">רבי [x] בעי.</code>, <code className="text-xs bg-secondary px-1 rounded">רבי [x] בשם [x].</code>, <code className="text-xs bg-secondary px-1 rounded">רבי [x] בשם [x] בשם [x].</code></li>
                <li>Period → question mark for rhetorical openers: <code className="text-xs bg-secondary px-1 rounded">מה עבד.</code>, <code className="text-xs bg-secondary px-1 rounded">מה טעם.</code>, <code className="text-xs bg-secondary px-1 rounded">ומה פליגין.</code>, <code className="text-xs bg-secondary px-1 rounded">מהו.</code>, <code className="text-xs bg-secondary px-1 rounded">למה.</code>, <code className="text-xs bg-secondary px-1 rounded">מאי כדון.</code>, <code className="text-xs bg-secondary px-1 rounded">מיי כדון.</code>, <code className="text-xs bg-secondary px-1 rounded">מה אנן קיימין.</code>, <code className="text-xs bg-secondary px-1 rounded">מה יעשה.</code>, <code className="text-xs bg-secondary px-1 rounded">היך עבידא.</code>, <code className="text-xs bg-secondary px-1 rounded">מני אמרו לו.</code>, <code className="text-xs bg-secondary px-1 rounded">מנו אמרו לו.</code></li>
                <li>Period → exclamation for the vocative: <code className="text-xs bg-secondary px-1 rounded">רבי.</code>, <code className="text-xs bg-secondary px-1 rounded">רבותיי.</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Hide Mishnayot Without Gemara</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Identified <strong>49 mishnayot</strong> across the Yerushalmi that have no Talmudic discussion and removed them from the site</li>
                <li>Affected sections: all of <strong>Shabbat chapters 21–24</strong>, all of <strong>Makkot chapter 3</strong>, <strong>Niddah 4:2 onward</strong>, <strong>Ketubot 4:5</strong>, and ten scattered Yevamot halakhot (2:5, 4:5, 4:6, 4:14, 5:5, 5:7, 7:2, 8:4, 9:6, 9:7)</li>
                <li>Prev/Next navigation now skips these halakhot and jumps directly to the next valid one — across chapter and (where relevant) tractate boundaries</li>
                <li>Tractate page hides missing halakhot from the chapter pill grid; chapters that have no Yerushalmi text at all show "No Yerushalmi text for this chapter (Mishnah only)" and the chapter title is no longer a link</li>
                <li>Old chapter URLs for fully-missing chapters (e.g. <code className="text-xs bg-secondary px-1 rounded">/yerushalmi/Shabbat/21</code>) now 301-redirect to the tractate page instead of a dead halakhah</li>
                <li>Sitemap, structured data (JSON-LD), and crawler HTML no longer include these missing halakhot; direct visits return a Not Found page with <code className="text-xs bg-secondary px-1 rounded">noindex</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Wikisource Spelling Fix for Niddah</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The Wikisource link for tractate Niddah now uses the spelling <strong>נידה</strong> (with yud) that Wikisource uses in its page titles, instead of the <strong>נדה</strong> spelling we display elsewhere on the site</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Per-Halakhah Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Jerusalem Talmud pages are now scoped to a single <strong>halakhah</strong> instead of an entire chapter, matching how the text is studied and cited</li>
                <li>New URL format: <code className="text-xs bg-secondary px-1 rounded">/yerushalmi/Chagigah/2.1</code> (chapter.halakhah); section anchors are now segment numbers like <code className="text-xs bg-secondary px-1 rounded">#3</code></li>
                <li>Old chapter URLs (e.g. <code className="text-xs bg-secondary px-1 rounded">/yerushalmi/Chagigah/2</code>) <strong>301-redirect</strong> to the first halakhah; legacy <code className="text-xs bg-secondary px-1 rounded">#H-S</code> hashes are translated client-side to the right page and segment</li>
                <li>Header shows "Chapter 2 · Halakhah 1"; breadcrumbs include both Chapter and Halakhah levels</li>
                <li>Prev/Next walk halakhah-by-halakhah and cross chapter boundaries (e.g. 2:7 → 3:1)</li>
                <li>Sitemap and structured data updated to emit per-halakhah URLs</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Headers & Citations in Talmud Bavli</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Mishnah and Gemara markers (מתני׳ / גמ׳ in Hebrew, Mishnah / Talmud in English) are now styled as distinct section headers with a larger serif font, darker color, and a subtle underline</li>
                <li>Each Mishnah section in the Talmud now shows a citation identifying the specific Mishnah reference — e.g., "Mishnah (Berakhot 1:2)" instead of just "Mishnah"</li>
                <li>The citation is hyperlinked to the corresponding Mishnah page on Sefaria</li>
                <li>Section headers appear on separate lines when copy-pasting text</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow Dictionary: Mishnah-in-Bavli Internal Links</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Mishnah references for tractates covered by the Talmud Bavli now link internally to the relevant Talmud page and section, using the Mishnah-to-Talmud mapping — e.g., Mishnah Rosh Hashanah 1:3 links to /talmud/Rosh_Hashanah/18a#15</li>
                <li>Removed the "Ab." abbreviation mapping (too many false positives)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Tractate Naming: Taharot → Tahorot</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Canonical tractate name updated from "Taharot" to "Tahorot" to match Sefaria's spelling</li>
                <li>Old "Taharot" URLs redirect automatically</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow Dictionary: Internal Links & Bullet Points</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Talmud Bavli, Yerushalmi, Mishnah, and Bible references in dictionary entries now link directly to the corresponding ChavrutAI pages instead of Sefaria</li>
                <li>Each dictionary entry headword is now hyperlinked to its source page on Sefaria</li>
                <li>Bullet points in dictionary entries now render as proper HTML lists and copy-paste with correct formatting</li>
                <li>Added clear search button (X) to quickly reset the search input</li>
                <li>Added "fem." abbreviation expansion to "feminine"</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishneh Torah: Introduction (Hakdamah)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added Maimonides' Introduction (Transmission of the Oral Law) as a fully integrated text in the Rambam reader</li>
                <li>Added List of Positive Commandments (248 mitzvot) and List of Negative Commandments (370 mitzvot)</li>
                <li>All three appear in a new "Introduction" section at the top of the Mishneh Torah contents page, before Sefer Madda</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Backend: Route Module Refactoring</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Refactored the server routing layer from a single 3,000-line file into 10 focused, domain-specific modules for improved maintainability</li>
                <li>Organized routes by domain: Talmud, Mishnah, Yerushalmi, Rambam, Bible, Dictionary, Chat, Search, Feed, and SEO/Crawler</li>
                <li>No changes to any API endpoints or functionality — purely an internal code quality improvement</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Home Page: Updated Subtitle & Card Layout</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Updated subtitle to reflect all five available works: <em>Babylonian Talmud, Jerusalem Talmud, Mishnah, Mishneh Torah, and Tanakh</em> — replacing the previous text that only mentioned Talmud and Hebrew Bible</li>
                <li>Redesigned the text selection section with a featured layout: Babylonian Talmud displayed as a prominent full-height card on the left, with the remaining four works in a 2×2 grid on the right</li>
                <li>Card order in the grid: Tanakh and Mishnah (top row), Jerusalem Talmud and Mishneh Torah (bottom row)</li>
                <li>Mishneh Torah description updated from "83 Hilchot" to "83 Books" for clarity</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishneh Torah (Rambam) Reader</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a full <strong>Mishneh Torah (Rambam) reader</strong> at <code className="text-xs bg-secondary px-1 rounded">/rambam</code> — all 14 books and 83 Books ('Hilchot') with bilingual Hebrew-English text (Touger translation via Sefaria)</li>
                <li>Three-level navigation: contents page (all 83 Books ('Hilchot') organized by book), chapter list, and chapter reader with halacha-by-halacha bilingual display</li>
                <li>Footnotes from the Touger translation are extracted, displayed as numbered blue superscripts, and expandable inline — identical to the Yerushalmi reader's footnote UX</li>
                <li>External links at halacha level: <strong>Sefaria</strong> and <strong>Al HaTorah</strong>; chapter-level footer links to Sefaria, Al HaTorah, and <strong>Hebrew Wikisource</strong></li>
                <li>50-50 bilingual column layout matching the Mishnah reader; text columns flex-stretch to fill height with no empty space at the bottom</li>
                <li>Traditional trailing colon (׃) at end of each halacha replaced with a period, matching Mishnah reader conventions</li>
                <li>Full SEO coverage: unique meta titles, Open Graph tags, structured data, and server-side crawler content for all three route patterns</li>
                <li>Sitemap at <code className="text-xs bg-secondary px-1 rounded">/sitemap-rambam.xml</code> covering all 83 Books ('Hilchot') and their chapters; <code className="text-xs bg-secondary px-1 rounded">robots.txt</code> updated with <code className="text-xs bg-secondary px-1 rounded">Allow: /rambam/</code></li>
                <li>Added to home page card grid, footer navigation, and sitemap page</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah: Al HaTorah External Link Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed Al HaTorah tractate names for 4 Mishnah tractates where Al HaTorah uses different transliterations than Sefaria, causing "This page does not exist" errors: <code className="text-xs bg-secondary px-1 rounded">Taharot</code> → <code className="text-xs bg-secondary px-1 rounded">Tahorot</code>, <code className="text-xs bg-secondary px-1 rounded">Kelim</code> → <code className="text-xs bg-secondary px-1 rounded">Keilim</code>, <code className="text-xs bg-secondary px-1 rounded">Eduyot</code> → <code className="text-xs bg-secondary px-1 rounded">Eiduyot</code>, <code className="text-xs bg-secondary px-1 rounded">Chullin</code> → <code className="text-xs bg-secondary px-1 rounded">Chulin</code></li>
              </ul>
            </div>
          </div>
        </div>

        {/* March 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            March 2026
          </SectionHeading>

          <div className="space-y-4 text-muted-foreground">

            <div>
              <h3 className="font-medium text-foreground mb-2">Dynamic Page Titles &amp; SEO Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a structural bug where page meta titles would fall back to the generic homepage title whenever query parameters were present (e.g. dictionary letter browsing, search queries)</li>
                <li>Dictionary page now shows dynamic, context-aware titles — browsing letter ק shows "Jastrow Dictionary - Letter ק", searching shows the search term in the title</li>
                <li>Prevented future regressions by refactoring the server-side SEO function to always parse the URL pathname separately from query parameters before matching routes</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Number Conversion: Algorithmic Parser</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Replaced a static lookup table of ~230 hard-coded number phrases with an algorithmic English cardinal number parser — fixing a bug where compound numbers like "a hundred and twenty three" were incorrectly split into "120 3" instead of "123"</li>
                <li>All compound forms now convert correctly, including hundreds + units ("seven hundred and forty five" → 745), census-style numbers ("two thousand three hundred and twenty two" → 2,322), and large numbers ("five thousand eight hundred and eighty-eight" → 5,888)</li>
                <li>Biblical inversion patterns continue to work ("five and twenty" → 25, "forty and two thousand three hundred and sixty" → 42,360)</li>
                <li>Standalone "one" and "two" are intentionally left unchanged — "one" is commonly used as a pronoun in rabbinic prose ("does one recite…"), and "two" reads more naturally as a word ("recites two blessings")</li>
                <li>Fractions, ordinals, and special idioms handled by the lookup table (e.g. "three and one-third" → 3⅓, "the fifth month" → the 5th month) are fully protected and unaffected</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow Dictionary: Shareable URLs & Text Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Dictionary searches and letter browsing now update the URL (e.g. <code className="text-xs bg-secondary px-1 rounded">/jastrow?q=כתב</code>), so you can share or bookmark specific lookups</li>
                <li>Long definitions now split into new lines where a period is followed by a hyperlinked reference (e.g. between "it). Bava" or "ten. Berakhot")</li>
                <li>Superscript letters used in Yerushalmi citations (ᵃ, ᵇ, ᶜ, ᵈ) are now converted to standard-size letters for readability</li>
                <li>Binyan (verb-form) abbreviations now display with full transliterations and colons (e.g. Af. becomes Af'el:, Pa. becomes Pa'el:)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah & Yerushalmi: External Links (Al HaTorah, Wikisource)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Mishnah reader</strong> now includes <strong>Al HaTorah</strong> and <strong>Hebrew Wikisource</strong> links at both the section level (next to each mishnah) and the page footer, in addition to the existing Sefaria links</li>
                <li>Section-level links point to the specific mishnah on each site (e.g. <code className="text-xs bg-secondary px-1 rounded">mishna.alhatorah.org/Full/Maaser_Sheni/5.9</code>)</li>
                <li>Page-level footer links point to the full chapter on Sefaria, Al HaTorah, and Hebrew Wikisource</li>
                <li><strong>Yerushalmi reader</strong> now includes an <strong>External Links</strong> footer at the bottom of each chapter page with links to <strong>Sefaria</strong> and <strong>Hebrew Wikisource</strong></li>
                <li>Wikisource links use Hebrew gematria for chapter and mishnah numbers (e.g. <span dir="rtl">משנה מעשר שני ה ט</span>, <span dir="rtl">ירושלמי ראש השנה ד</span>)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud Bavli Chapter Names — Audit & Corrections</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed <strong>Hebrew chapter names</strong> across multiple tractates: corrected כל הצללים → כל הצלמים (Avodah Zarah 3), expanded abbreviations (ר׳ ישמעאל → רבי ישמעאל), completed truncated names (השוכר → השוכר את הפועל), and fixed spelling (תפלת → תפילת, אלו קשרים, ואלו הן הלוקין)</li>
                <li>Fixed <strong>English transliterations</strong> in Menachot chapters: Minchot → Menachot to match standard transliteration of מנחות</li>
                <li>Corrected transliteration errors across 10 tractate files: HaChabal → HaChoveil (Bava Kamma), Yesh Mutar → Yesh Mutarot (Yevamot), Almanah Nizont → Almanah Nizonet (Ketubot), Erusah → Arusah (Sotah), HaMafelet Chitchah → HaMapelet Chatikhah (Niddah), HaRo'ah Ktem → HaRo'ah Ketem (Niddah), Keytzad Mishtattfin → Keytzad Mishtatfin (Eruvin), HaKol Chaiyavin → HaKol Chayavin (Chagigah)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jerusalem Talmud (Yerushalmi) Reader</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New <strong>Jerusalem Talmud reader</strong> covering all <strong>39 tractates</strong> across the four sedarim: Zeraim, Moed, Nashim, and Nezikin</li>
                <li>Three-level navigation: contents page by seder → tractate page with chapter list → parallel Hebrew-English chapter reader</li>
                <li>Hebrew text sourced from Sefaria; English translation: <strong>Heinrich W. Guggenheimer</strong> scholarly edition</li>
                <li>Side-by-side 50/50 layout matching the Mishnah reader, with halakhah-level section numbering</li>
                <li><strong>Collapsible footnotes panel</strong> — Guggenheimer's scholarly notes appear as a full-width row below both columns, collapsed by default with a "Notes (N)" toggle; footnote markers remain as superscripts in the text</li>
                <li>Per-halakhah <strong>"Sefaria" link</strong> using the correct 4-part <code className="text-xs bg-secondary px-1 rounded">Tractate.Chapter.1.Halakhah</code> URL format on <code className="text-xs bg-secondary px-1 rounded">sefaria.org.il</code></li>
                <li>"View on Sefaria" link at the bottom of each chapter page</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Text Processing (Guggenheimer Edition)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Colon splitting</strong> — English text is split into separate lines on <code className="text-xs bg-secondary px-1 rounded">: </code> (except when preceded by a digit, to preserve verse references like 1:1)</li>
                <li><strong>Bible book abbreviations expanded</strong> — 35 mappings covering the full Tanakh: <code className="text-xs bg-secondary px-1 rounded">Gen.</code> → Genesis, <code className="text-xs bg-secondary px-1 rounded">Lev.</code> → Leviticus, <code className="text-xs bg-secondary px-1 rounded">Deut.</code> → Deuteronomy, <code className="text-xs bg-secondary px-1 rounded">Ps.</code> → Psalms, etc. Expansion removes the period, preventing false line splits at abbreviations</li>
                <li><strong>Italic-wrapped abbreviation fix</strong> — Sefaria wraps abbreviations in <code className="text-xs bg-secondary px-1 rounded">&lt;i&gt;Deut&lt;/i&gt;.</code> tags that prevented matching; the wrapper is now stripped before term replacement</li>
                <li><strong>Newline-inside-anchor fix</strong> — Sefaria sometimes embeds <code className="text-xs bg-secondary px-1 rounded">\n</code> inside Bible citation anchor tags (e.g. <code className="text-xs bg-secondary px-1 rounded">&lt;i&gt;Deut&lt;/i&gt;.\n24:1</code>); these are normalized to spaces before splitting</li>
                <li><strong>Punctuation fixes</strong> — <code className="text-xs bg-secondary px-1 rounded">?.</code> → <code className="text-xs bg-secondary px-1 rounded">?</code> (removes redundant period after question marks)</li>
                <li><strong>Term normalizations</strong> applied to both main text and footnotes: <code className="text-xs bg-secondary px-1 rounded">Rebbi → R'</code>, <code className="text-xs bg-secondary px-1 rounded">Qiddušin → Kiddushin</code>, <code className="text-xs bg-secondary px-1 rounded">Zeïra → Ze'ira</code>, <code className="text-xs bg-secondary px-1 rounded">Joḥanan → Yoḥanan</code>, <code className="text-xs bg-secondary px-1 rounded">Tosephta → Tosefta</code>, <code className="text-xs bg-secondary px-1 rounded">Babli → Bavli</code>, <code className="text-xs bg-secondary px-1 rounded">Yebamot → Yevamot</code>, <code className="text-xs bg-secondary px-1 rounded">Jehudah → Yehuda</code>, <code className="text-xs bg-secondary px-1 rounded">Simeon → Shimon</code>, <code className="text-xs bg-secondary px-1 rounded">v. → verse</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: Internal Link Conversion (Sefaria → ChavrutAI)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Sefaria-style relative hrefs in both main text and footnotes are automatically rewritten to ChavrutAI internal links</li>
                <li><strong>Yerushalmi</strong>: <code className="text-xs bg-secondary px-1 rounded">/Jerusalem_Talmud_Kiddushin.4.2.4</code> → <code className="text-xs bg-secondary px-1 rounded">/yerushalmi/Kiddushin/4.2#4</code></li>
                <li><strong>Bavli</strong>: <code className="text-xs bg-secondary px-1 rounded">/Berakhot.21a</code> → <code className="text-xs bg-secondary px-1 rounded">/talmud/Berakhot/21a</code></li>
                <li><strong>Bible</strong>: <code className="text-xs bg-secondary px-1 rounded">/Deuteronomy.24.1</code> → <code className="text-xs bg-secondary px-1 rounded">/bible/Deuteronomy/24#1</code> (verse as hash anchor)</li>
                <li><strong>All other links</strong> (Rashi, Tosefta, Midrash, etc.) → converted to absolute <code className="text-xs bg-secondary px-1 rounded">https://www.sefaria.org.il/...</code> links</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Yerushalmi: SEO & Discovery</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Home page updated to a <strong>4-column grid</strong>: Babylonian Talmud, Mishnah, Jerusalem Talmud, Tanakh</li>
                <li>Dedicated <strong>Yerushalmi XML sitemap</strong> covering all tractates and chapter pages, registered in the sitemap index</li>
                <li>Jerusalem Talmud links added to the <Link href="/sitemap" className="text-primary hover:underline">/sitemap</Link> page</li>
                <li><code className="text-xs bg-secondary px-1 rounded">Allow: /yerushalmi/</code> added to <code className="text-xs bg-secondary px-1 rounded">robots.txt</code></li>
                <li>Yerushalmi route matchers added to the server-side crawler body content generator</li>
                <li>Full SEO metadata (title, description, canonical URL) on all three page levels</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Reader: Balanced Section Heights & Compact Spacing</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Hebrew and English text blocks now expand to match whichever is taller, eliminating empty whitespace at the bottom of shorter columns</li>
                <li>Slightly reduced English paragraph spacing for a more compact reading experience</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO: Mishnah Sitemap, Structured Data & Search Noindex</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Created a dedicated <strong>Mishnah XML sitemap</strong> (<code className="text-xs bg-secondary px-1 rounded">/sitemap-mishnah.xml</code>) covering all 26 tractates and ~250 chapter pages, registered in the sitemap index</li>
                <li>Added <strong>server-side structured data</strong> (JSON-LD) for Bible and Mishnah pages — Bible books use <code className="text-xs bg-secondary px-1 rounded">Book</code> schema, Bible chapters and Mishnah chapters use <code className="text-xs bg-secondary px-1 rounded">Article</code> schema with <code className="text-xs bg-secondary px-1 rounded">BreadcrumbList</code>, and index pages use <code className="text-xs bg-secondary px-1 rounded">CollectionPage</code></li>
                <li>Added missing pages to <code className="text-xs bg-secondary px-1 rounded">sitemap-main.xml</code>: <code className="text-xs bg-secondary px-1 rounded">/mishnah</code>, <code className="text-xs bg-secondary px-1 rounded">/mishnah-map</code>, <code className="text-xs bg-secondary px-1 rounded">/search</code>, <code className="text-xs bg-secondary px-1 rounded">/sugya-viewer</code>, <code className="text-xs bg-secondary px-1 rounded">/sitemap</code>, <code className="text-xs bg-secondary px-1 rounded">/external-links</code>, <code className="text-xs bg-secondary px-1 rounded">/contact</code>, <code className="text-xs bg-secondary px-1 rounded">/privacy</code>, <code className="text-xs bg-secondary px-1 rounded">/changelog</code></li>
                <li>Search result pages with query parameters (<code className="text-xs bg-secondary px-1 rounded">?q=...</code> or <code className="text-xs bg-secondary px-1 rounded">?type=...</code>) now return <code className="text-xs bg-secondary px-1 rounded">noindex, follow</code> to prevent thin/duplicate search result pages from being indexed</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Hebrew Text: Question Mark Punctuation</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added punctuation mappings so Hebrew question phrases now correctly end with a question mark instead of a comma or period:</li>
                <li><span dir="rtl">איזהו X,</span> → <span dir="rtl">איזהו X?</span></li>
                <li><span dir="rtl">ואיזו היא X,</span> → <span dir="rtl">ואיזו היא X?</span></li>
                <li><span dir="rtl">מה בין X.</span> → <span dir="rtl">מה בין X?</span></li>
                <li><span dir="rtl">כיצד X,</span> / <span dir="rtl">כיצד X.</span> → <span dir="rtl">כיצד X?</span></li>
                <li><span dir="rtl">במה דברים אמורים,</span> → <span dir="rtl">במה דברים אמורים?</span></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Hebrew Text Processing: Expanded Comma-to-Colon Rules</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added new comma-to-colon conversion rules for Mishnah Hebrew text, replacing trailing commas with colons on speech and enumeration markers:</li>
                <li><span dir="rtl">ואלו הן,</span> → <span dir="rtl">ואלו הן:</span></li>
                <li><span dir="rtl">אמר לו,</span> → <span dir="rtl">אמר לו:</span></li>
                <li><span dir="rtl">אמר,</span> → <span dir="rtl">אמר:</span></li>
                <li><span dir="rtl">שני לו,</span> → <span dir="rtl">שני לו:</span></li>
                <li><span dir="rtl">שלישי לו,</span> → <span dir="rtl">שלישי לו:</span></li>
                <li><span dir="rtl">אמר לו רבי X,</span> → <span dir="rtl">אמר לו רבי X:</span> (with dynamic rabbi name matching)</li>
                <li><span dir="rtl">אמר [name],</span> → <span dir="rtl">אמר [name]:</span> (general pattern for any name following אמר, e.g. <span dir="rtl">אמר נחום הלבלר:</span>)</li>
                <li><span dir="rtl">ואלו [words].</span> → <span dir="rtl">ואלו [words]:</span> (replaces trailing period with colon on ואלו enumeration lines)</li>
                <li><span dir="rtl">אלו [words].</span> → <span dir="rtl">אלו [words]:</span> (same for אלו without the leading ו)</li>
                <li><span dir="rtl">אמרו להם [words],</span> → <span dir="rtl">אמרו להם [words]:</span> (general pattern for any words following אמרו להם)</li>
                <li><span dir="rtl">כיצד.</span> → <span dir="rtl">כיצד?</span> (period to question mark — "how?")</li>
                <li><span dir="rtl">אימתי,</span> → <span dir="rtl">אימתי?</span> (comma to question mark — "when?")</li>
                <li>Fixed Mishnah English: punctuation immediately followed by an uppercase letter (e.g. <code className="text-xs bg-secondary px-1 rounded">Shammai:A</code>) now correctly splits into separate lines</li>
                <li>Mishnah English: protected abbreviations <code className="text-xs bg-secondary px-1 rounded">b.</code> and <code className="text-xs bg-secondary px-1 rounded">ibid.</code> from being split at the period (e.g. "Dosa b. Harkinas" stays on one line)</li>
                <li>Mishnah English name transliterations: <code className="text-xs bg-secondary px-1 rounded">Akiba → Akiva</code>, <code className="text-xs bg-secondary px-1 rounded">Zadok → Tzadok</code>, <code className="text-xs bg-secondary px-1 rounded">Eleazar → Elazar</code>, <code className="text-xs bg-secondary px-1 rounded">Beth Hillel → Beit Hillel</code>, <code className="text-xs bg-secondary px-1 rounded">Beth Shammai → Beit Shammai</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Text Processing: Additional Fraction & Number Mappings</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">one-thirtieth → 1/30th</code></li>
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">one twenty-fourth → 1/24th</code></li>
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">one forty-eighth → 1/48th</code></li>
                <li>Added mixed number: <code className="text-xs bg-secondary px-1 rounded">twenty-two and a half → 22½</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Reader</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New <strong>Mishnah reader</strong> covering <strong>26 tractates</strong> not included in the Babylonian Talmud, organized by Seder</li>
                <li>Bilingual <strong>Hebrew-English</strong> chapter reader with 50/50 side-by-side layout, matching the Bible reader style</li>
                <li>Hebrew text: Torat Emet (public domain). English translation: Dr. Joshua Kulp, "Mishnah Yomit" (CC-BY, via Sefaria)</li>
                <li>Tractate <strong>Shekalim</strong> uses the Steinsaltz (William Davidson Edition) translation with Talmud-style commentary layout</li>
                <li>Custom Hebrew text processing: comma-to-colon conversion for speech markers (e.g. <span dir="rtl">אומר:</span> instead of <span dir="rtl">אומר,</span>)</li>
                <li>Custom English text processing: name transliteration (R' instead of R., Yehoshua instead of Joshua, etc.) and sentence-level line splitting</li>
                <li>Tractate table of contents with chapter and mishnah-count navigation</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Reference Panel on Talmud Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New <strong>collapsible Reference Panel</strong> below the Talmud text with two tabs</li>
                <li><strong>Bible Verses</strong> tab (default): automatically detects Bible citations in the text and fetches full Hebrew and English verse text from Sefaria, with a link to the ChavrutAI Bible Reader</li>
                <li><strong>Key Terms (beta)</strong> tab: lists highlighted terms (names, concepts, places) found on the current page, sorted by frequency, with category filters and glossary data</li>
                <li>Panel collapses/expands to keep focus on the text when needed</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Bible Citation Linking in Talmud Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Bible references in the English (Steinsaltz) translation are now <strong>automatically detected and hyperlinked</strong> to the corresponding ChavrutAI Bible page</li>
                <li>Supports all 24 books of the Tanach, including multi-word names (e.g. Song of Songs, I Samuel)</li>
                <li>Clicking a citation like <strong>Deuteronomy 6:7</strong> navigates directly to <code className="text-xs bg-secondary px-1 rounded">/bible/Deuteronomy/6#7</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer: ChavrutAI References, UX Improvements & Chat Layout Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Input field now accepts <strong>ChavrutAI-style references</strong> (e.g. <code className="text-xs bg-secondary px-1 rounded">Shabbat/89b</code>) and full <strong>ChavrutAI URLs</strong> (e.g. <code className="text-xs bg-secondary px-1 rounded">https://chavrutai.com/talmud/Rosh_Hashanah/17a#11</code>), including section-level targeting via <code className="text-xs bg-secondary px-1 rounded">#</code> fragment</li>
                <li>Renamed input label to <strong>"ChavrutAI / Sefaria Reference or URL"</strong> to reflect the expanded input options</li>
                <li>Pressing <strong>Enter</strong> in the reference input field now submits the form (same as clicking "Fetch Text")</li>
                <li>Added a <strong>Clear button</strong> to reset the input, dropdowns, displayed text, and browser URL after a fetch</li>
                <li>"About This Tool" section is now <strong>collapsed by default</strong> with a toggle arrow, matching the pattern used on the Term Index page</li>
                <li>Updated "About This Tool" documentation to list all five input methods: ChavrutAI reference, ChavrutAI URL, Sefaria reference, Sefaria URL, and Blog Post selection</li>
                <li>Fixed excessive whitespace in the <strong>AI Study Assistant chat panel</strong> — the text input now sits directly below the intro text instead of being pushed to the bottom of the panel</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Text Processing: Expanded Fraction & Number Mappings</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added improper fraction: <code className="text-xs bg-secondary px-1 rounded">five-fourths → 5/4ths</code></li>
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">three-eighths → 3/8ths</code></li>
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">seven-twentieths → 7/20ths</code></li>
                <li>Added fraction: <code className="text-xs bg-secondary px-1 rounded">A quarter → 1/4th</code></li>
                <li>Added mixed numbers: <code className="text-xs bg-secondary px-1 rounded">three-and-one-third → 3⅓</code>, <code className="text-xs bg-secondary px-1 rounded">thirty-three and one-third → 33⅓</code>, <code className="text-xs bg-secondary px-1 rounded">ninety-three and one-third → 93⅓</code></li>
                <li>Added mixed number variants: <code className="text-xs bg-secondary px-1 rounded">one and one-half → 1½</code>, <code className="text-xs bg-secondary px-1 rounded">One and one half → 1½</code></li>
                <li>Added numeral conversions: <code className="text-xs bg-secondary px-1 rounded">one hundred → 100</code>, <code className="text-xs bg-secondary px-1 rounded">one hundred dinars → 100 dinars</code>, <code className="text-xs bg-secondary px-1 rounded">one hundred thirty → 130</code>, <code className="text-xs bg-secondary px-1 rounded">two hundred ten → 210</code></li>
                <li>Added archaic number form: <code className="text-xs bg-secondary px-1 rounded">five and twenty → 25</code></li>
                <li>Added ordinal without article: <code className="text-xs bg-secondary px-1 rounded">fifth year → 5th year</code></li>
                <li>Added hyphenated half variants: <code className="text-xs bg-secondary px-1 rounded">six-and-a-half → 6½</code>, <code className="text-xs bg-secondary px-1 rounded">nine-and-a-half → 9½</code></li>
                <li>Added compound half: <code className="text-xs bg-secondary px-1 rounded">twenty-nine and a half → 29½</code></li>
                <li>Added unit with fraction: <code className="text-xs bg-secondary px-1 rounded">hour-and-a-quarter → 1¼ hours</code></li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Term Index: Full Redesign — Tabbed Cards Layout</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Completely redesigned the <Link href="/term-index" className="text-primary hover:underline">/term-index</Link> page from a wide, horizontally-scrolling table into a tabbed cards layout with a click-to-expand detail panel</li>
                <li><strong>Category tabs</strong> — terms are organized into seven tabs: All, Names, Places, Biblical Names, Concepts, Nations, and Biblical Places. Each tab shows a live count; an "X of Y shown" counter appears on the right side of the tab bar.</li>
                <li><strong>Detail panel</strong> — clicking any card opens a side panel with: Hebrew text, variant names, category badges, biographical data (teacher, student, father, affiliation, birth/death dates and places), Wikipedia EN &amp; HE links, Wikidata link (with Q-ID), and up to 10 live corpus passage excerpts fetched from the search API</li>
                <li><strong>Corpus passage links</strong> — each passage in the detail panel links directly to the specific folio and section (e.g. <code className="text-xs bg-secondary px-1 rounded">/talmud/berakhot/3b#section-26</code>), using the same routing logic as the search results page</li>
                <li><strong>Glossary data moved to JSON</strong> — the CSV was converted to a compact columnar JSON format (<code className="text-xs bg-secondary px-1 rounded">shared/data/glossary_v4.json</code>, 485 KB) served via a new <code className="text-xs bg-secondary px-1 rounded">GET /api/glossary</code> endpoint, replacing the old inline CSV fetch</li>
                <li><strong>Progressive pagination</strong> — cards are displayed 30 at a time with a "Show 30 more (N remaining)" button, preventing the browser from rendering thousands of DOM nodes at once</li>
                <li><strong>Search &amp; sort</strong> — search bar with a clear (×) button; sort by count high-to-low, count low-to-high, A–Z, or Z–A; all filter changes (tab, search, sort) reset the display count and are debounced at 250 ms</li>
                <li><strong>Keyboard support</strong> — pressing Escape closes the detail panel</li>
                <li><strong>Hebrew text</strong> — uses the same default Hebrew font as the Talmud reader (Assistant), displayed prominently alongside the English term in both cards and the detail panel</li>
                <li><strong>SEO</strong> — fully custom title, meta description, keywords, Open Graph, canonical URL, and Schema.org Dataset structured data with <code className="text-xs bg-secondary px-1 rounded">license: MIT</code>, <code className="text-xs bg-secondary px-1 rounded">isAccessibleForFree: true</code>, <code className="text-xs bg-secondary px-1 rounded">inLanguage: ["en","he"]</code>, <code className="text-xs bg-secondary px-1 rounded">temporalCoverage</code>, and a <code className="text-xs bg-secondary px-1 rounded">DataDownload</code> distribution pointing to the JSON endpoint</li>
                <li>The existing ChavrutAI header (logo + icon) and footer are preserved; the page includes a collapsible "About this index" section with a work-in-progress disclaimer, data source notes, and a link to the methodology writeup</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Search: Accurate Result Count for Small Result Sets</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a bug where the search result count was displayed as too low (e.g. "1 results" when 2 results were shown). The count is now always accurate for small result sets, rather than using a rough estimate based on halving the raw Elasticsearch hit count.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer: Unified Input &amp; Sefaria-Style URLs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Unified input:</strong> "Dropdown Selection" and "Sefaria URL" are now always visible at the same time. Changing a dropdown (tractate, page, or section) automatically updates the reference field above it.</li>
                <li><strong>Sefaria-style URL parameters:</strong> The page URL now uses a clean format matching Sefaria (e.g. <code className="text-xs bg-secondary px-1 rounded">/sugya-viewer?Menachot.65a.4-66a.8</code>) instead of the previous verbose format. Old-style links continue to work.</li>
                <li><strong>"Open in the main Talmud reader"</strong> banner is now a prominent highlighted panel, making it easy to jump to the ChavrutAI reader for the displayed passage.</li>
                <li><strong>Blog Post Selection</strong> moved to a collapsible section to reduce visual clutter.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Talmud Chapter Data Audit &amp; Corrections (6 Tractates)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Ran a full audit comparing Talmud chapter boundary data against the Mishnah-to-Talmud mapping, identifying incorrect chapter names and/or folio ranges in 6 tractates:</li>
                <li><strong>Zevachim</strong> — all 14 chapters were replaced: previous entries had entirely wrong names (מנחות-style names) and incorrect ranges. Corrected with the proper names (כל הזבחים, כל הזבחים שקבלו דמן, כל הפסולין, בית שמאי, איזהו מקומן, קדשי קדשים, חטאת העוף, כל הזבחים, המזבח מקדש, כל התדיר, דם חטאת, טבול יום, השוחט והמעלה, פרת חטאת) and folio boundaries.</li>
                <li><strong>Bava Kamma</strong> — chapter names for chapters 6–10 were wrong (e.g., "HaChovel Ba'Chaveiro" for Ch 6, which is actually הכונס); folio start points were off for most chapters. Corrected all 10 chapters.</li>
                <li><strong>Bava Metzia</strong> — chapters 6–7 had wrong names (השוכר את האומנין and השואל את הפרה were missing); folio boundaries were slightly off for chapters 2 and 8. Corrected all 10 chapters.</li>
                <li><strong>Tamid</strong> — only 3 of 7 chapters were defined. Added chapters 3–7 (אמר להם הממונה, לא היו כופתין, אמר להם הממונה, החלו עולין, בזמן שכהן גדול) with correct folio ranges.</li>
                <li><strong>Nedarim</strong> — Chapter 2 (ואלו מותרין) was set to start at 16a instead of 13b.</li>
                <li><strong>Avodah Zarah</strong> — Chapter 2 ended too early (33a instead of 40b); chapters 4 and 5 started too late (52a and 65a instead of 49b and 62a).</li>
                <li>All 37 tractates now pass the automated chapter boundary audit.</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah Map: Chapter Numbering Fixes for Menachot, Megillah &amp; Sanhedrin</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Menachot chapter data corrected</strong> — Talmud chapter data for Menachot was missing Chapter 2 ("HaKometz et HaMinchah", 13a–17a), causing chapters 2–13 to each display the wrong name and wrong folio range (each appeared one chapter earlier than it should). All 13 chapters now have correct numbers, names, and folio ranges.</li>
                <li><strong>Mishnah Map now respects Mishnah chapter ordering</strong> — The <Link href="/mishnah-map" className="text-primary hover:underline">Mishnah Map</Link> page previously used Talmud chapter ordering for tractates where Mishnah and Talmud chapter order diverge. Chapters are now always displayed in Mishnah chapter order (1, 2, 3…), which is the expected ordering for a Mishnah reference tool.</li>
                <li><strong>Inline notes for Talmud order differences</strong> — Where the Talmud reads chapters in a different order than the Mishnah, a brief note appears on the affected chapter card:
                  <ul className="list-disc list-inside ml-6 mt-1 space-y-1">
                    <li><em>Menachot Ch 6–10:</em> Mishnah chapter 10 appears as Talmud chapter 6 (at 63b); Mishnah chapters 6–9 each shift one position later in the Talmud.</li>
                    <li><em>Megillah Ch 3–4:</em> Mishnah chapter 4 opens Talmud chapter 3 (21a); Mishnah chapter 3 follows mid-chapter (25b).</li>
                    <li><em>Sanhedrin Ch 10–11:</em> The two chapters appear in reverse order in the Talmud.</li>
                  </ul>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Mishnah-Talmud Mapping: Display &amp; Documentation Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed repetitive chapter headers on the <Link href="/mishnah-map" className="text-primary hover:underline">/mishnah-map</Link> page — section headers now display simply as "Chapter 1" instead of the redundant "Chapter 1: Chapter 1 (פרק 1)"</li>
                <li>Added a note to the "About This Mapping" section documenting known gaps in chapter order between Mishnah and Talmud: Sanhedrin (10 ↔ 11), Megillah (3 ↔ 4), and Menachot (chapter 10 in Mishnah corresponds to chapter 6 in Talmud, with chapters 6–9 in the Talmud each shifting one place later than in the Mishnah)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">New Page: <Link href="/term-index" className="text-primary hover:underline">Talmud Term Index</Link></h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a new reference page at <code className="text-xs bg-secondary px-1 rounded">/term-index</code> — a sortable, filterable glossary of personal names, place names, and key terms drawn from the Babylonian Talmud</li>
                <li>Data sourced from the <a href="https://github.com/EzraBrand/talmud-nlp-indexer" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">talmud-nlp-indexer</a> project; see the companion post <a href="https://www.ezrabrand.com/p/introducing-a-new-talmudic-glossary" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Introducing a New Talmudic Glossary</a> (Feb 22, 2026) for background</li>
                <li>Table columns: Term, Category, Variants, Corpus Count, Wikipedia EN/HE, Hebrew Term, Wikidata ID, and biographical fields (father, teacher, affiliation, students, birth/death dates and places) sourced from Wikidata</li>
                <li>All columns are sortable by clicking the header; the Term and # columns are frozen (sticky) when scrolling horizontally</li>
                <li>Search filters across Term, Variants, and Wikipedia EN; a separate category dropdown narrows by term type (names, places, concepts, etc.)</li>
                <li>Term links navigate internally to the ChavrutAI search; Wikipedia and Wikidata links open externally</li>
                <li>Page is linked from the site footer (Study Resources), the sitemap, and is fully indexed by search engines with structured data (Schema.org Dataset)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Term Index: Performance Optimizations</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li><strong>Virtual scrolling</strong> — the table now renders only the rows currently visible in the viewport (using <code className="text-xs bg-secondary px-1 rounded">@tanstack/react-virtual</code>), regardless of how many rows match the current filter; scrolling through thousands of entries is now smooth and memory-efficient</li>
                <li><strong>Search debounce</strong> — filtering and sorting no longer fire on every keystroke; a 250 ms debounce ensures the computation only runs once the user pauses typing, keeping the UI responsive while searching</li>
                <li><strong>CSV caching</strong> — the glossary CSV is stored in <code className="text-xs bg-secondary px-1 rounded">sessionStorage</code> after the first fetch, so revisiting the page within the same browser session loads data instantly with no network round-trip; the HTTP fetch also now respects the browser cache (<code className="text-xs bg-secondary px-1 rounded">cache: "default"</code>) between sessions</li>
                <li><strong>Pre-processed cell data</strong> — expensive per-cell operations (splitting variant lists, extracting Wikipedia titles from URLs, parsing corpus count integers) are now computed once at load time and stored on each row, rather than recomputed on every render</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Chapter Navigation: Deep Links &amp; Inline Chapter Headers</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>The chapter breadcrumb on Talmud folio pages now deep-links directly to the section where the chapter begins — e.g., clicking "Chapter 2: BaMeh Madlikin" navigates to <code className="text-xs bg-secondary px-1 rounded">/talmud/Shabbat/20b#section-5</code> rather than just the top of the page</li>
                <li>Uses the same Mishnah-to-Talmud mapping data already used by the tractate table of contents, ensuring consistency across the app</li>
                <li>A chapter name header now appears inline in the text, directly above the section where a new chapter begins — e.g., "Chapter 2: BaMeh Madlikin (במה מדליקין)" is displayed as a highlighted banner before the opening Mishnah of that chapter</li>
                <li>Fixed Berakhot chapter Hebrew names: all nine chapters previously showed generic ordinals (פרק א, פרק ב…) instead of their traditional names; corrected to מאימתי, היה קורא, מי שמתו, תפלת השחר, אין עומדין, כיצד מברכין, שלשה שאכלו, אלו דברים, הרואה</li>
                <li>The tractate table of contents now displays the correct Hebrew chapter names in parentheses for Berakhot — e.g., "Chapter 1: Me'eimatay (מאימתי)"</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO: MIT License Added to Structured Data &amp; Footer</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed a Google Search Console warning on the <code className="text-xs bg-secondary px-1 rounded">/biblical-index</code> Dataset — added the missing <code className="text-xs bg-secondary px-1 rounded">license</code> field (<code className="text-xs bg-secondary px-1 rounded">https://opensource.org/licenses/MIT</code>) to both the client-side and server-side JSON-LD structured data</li>
                <li>Added "MIT License" link to the site footer (About &amp; Legal column), linking to the canonical OSI license page — standard open-source practice</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Bible Translation Switched to Koren Jerusalem Bible</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Replaced JPS 1985 with the <strong>Koren Jerusalem Bible</strong> as the English translation for all Bible chapters</li>
                <li>Koren is more literal than JPS 1985 — for example, it renders שבתות שבע as "seven complete sabbaths" (vs. JPS's "seven weeks") in Leviticus 23:15, preserving the Hebrew more closely</li>
                <li>Fixed a pre-existing bug: the Sefaria v3 API was silently ignoring the <code className="text-xs bg-secondary px-1 rounded">versionTitle</code> parameter and serving the 2023 Gender-Sensitive JPS instead of JPS 1985 — the app was claiming one translation but displaying another</li>
                <li>Switched to Sefaria's v1 API with the <code className="text-xs bg-secondary px-1 rounded">ven</code> parameter, which correctly respects the requested version</li>
                <li>Added Koren-specific text normalization: <code className="text-xs bg-secondary px-1 rounded">ż/Ż → tz/Tz</code>, <code className="text-xs bg-secondary px-1 rounded">ĥ → ḥ</code>, <code className="text-xs bg-secondary px-1 rounded">᾽ → '</code>, <code className="text-xs bg-secondary px-1 rounded">῾ → ' (mid-word) or removed (beginning-of-word)</code>, divine name phrases ("O Lord → O YHWH"), number words ("twenty five → 25"), and archaic English ("thy → your", "thou/thee → you", "shouldst → should", "hast → have")</li>
                <li>Updated search to index Koren results for Bible passages</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer: Shareable Range URLs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Clicking "Fetch Text" in the Sugya Viewer now updates the browser URL with parameters that encode exactly what was fetched — similar to how Sefaria encodes ranges like <code className="text-xs bg-secondary px-1 rounded">sefaria.org.il/Rosh_Hashanah.2a.7-2b.2</code></li>
                <li>Dropdown Selection produces URLs like <code className="text-xs bg-secondary px-1 rounded">/sugya-viewer?method=dropdown&tractate=Berakhot&page=2a</code> (with an optional <code className="text-xs bg-secondary px-1 rounded">&section=3</code> when a specific section is chosen)</li>
                <li>Sefaria URL input produces URLs like <code className="text-xs bg-secondary px-1 rounded">/sugya-viewer?method=url&ref=Rosh_Hashanah.2a.7-2b.2</code></li>
                <li>Blog Post Selection also updates the URL with the resolved Sefaria reference, so that result is equally shareable</li>
                <li>Opening a shared link auto-populates the form and immediately fetches the text — no extra clicks needed</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Cleaner URLs for Talmud & Bible Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Talmud and Bible URLs now use proper casing and underscores instead of lowercase with hyphens — e.g., <code className="text-xs bg-secondary px-1 rounded">/talmud/Rosh_Hashanah/2a</code> and <code className="text-xs bg-secondary px-1 rounded">/bible/Song_of_Songs/1</code></li>
                <li>Old-format URLs (e.g., <code className="text-xs bg-secondary px-1 rounded">/talmud/rosh-hashanah/2a</code>, <code className="text-xs bg-secondary px-1 rounded">/bible/ii-samuel</code>) automatically redirect to the new format</li>
                <li>URL-encoded spaces (e.g., <code className="text-xs bg-secondary px-1 rounded">rosh%20hashanah</code>) also redirect correctly</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO: Structured Data & Breadcrumb Navigation</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed JSON-LD structured data on Talmud folio and tractate pages — the <code className="text-xs bg-secondary px-1 rounded">@graph</code> was present but empty; all nodes (Article, Organization, BreadcrumbList) are now correctly populated</li>
                <li>Upgraded all inner-page JSON-LD to use the <code className="text-xs bg-secondary px-1 rounded">@graph</code> format so that <code className="text-xs bg-secondary px-1 rounded">author</code> and <code className="text-xs bg-secondary px-1 rounded">publisher</code> references resolve within the same document (previously they pointed to an Organization node defined only on the homepage)</li>
                <li>Added <code className="text-xs bg-secondary px-1 rounded">BreadcrumbList</code> schema to JSON-LD on folio pages (Home &gt; Talmud &gt; Tractate &gt; Folio) and tractate pages (Home &gt; Talmud &gt; Tractate) — enables rich breadcrumb snippets in Google search results</li>
                <li>Added visible breadcrumb navigation to Talmud folio pages, tractate contents pages, Bible book pages, and Bible chapter pages</li>
                <li>Removed redundant "Back to Contents" button from tractate pages — the "Talmud" breadcrumb link serves the same purpose</li>
                <li>Added <code className="text-xs bg-secondary px-1 rounded">H1</code> heading to the Dictionary page (previously missing, hurting topical relevance for that page)</li>
                <li>Added <code className="text-xs bg-secondary px-1 rounded">rel="nofollow"</code> to all Sefaria and Al HaTorah external links on folio pages — prevents outbound link equity from flowing to third-party sites</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Shorter Section Anchor URLs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Section anchors in Talmud page URLs are now shorter: <code className="text-xs bg-secondary px-1 rounded">#5</code> instead of <code className="text-xs bg-secondary px-1 rounded">#section-5</code></li>
                <li>The copy-link button and "Jump to section" links now generate the new shorter format</li>
                <li>Old-style URLs (e.g., <code className="text-xs bg-secondary px-1 rounded">/talmud/nedarim/37b#section-5</code>) automatically redirect to the new format in the browser without breaking navigation</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Shorter Verse Anchor URLs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Verse anchors in Bible page URLs are now shorter: <code className="text-xs bg-secondary px-1 rounded">#16</code> instead of <code className="text-xs bg-secondary px-1 rounded">#verse-16</code></li>
                <li>The copy-link button and "Jump to verse" links now generate the new shorter format</li>
                <li>Old-style URLs (e.g., <code className="text-xs bg-secondary px-1 rounded">/bible/leviticus/6#verse-16</code>) automatically redirect to the new format in the browser without breaking navigation</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer: Link to ChavrutAI Talmud Reader</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>When viewing results in the <a href="/sugya-viewer" className="text-primary hover:underline">Sugya Viewer</a> via "Dropdown Selection" or "Sefaria URL" input methods, a link now appears to open the corresponding page directly in the ChavrutAI Talmud reader</li>
                <li>The link points to the starting tractate and page (e.g., <code className="text-xs bg-secondary px-1 rounded">/talmud/berakhot/16b#5</code>), scrolling to the exact section if one was specified</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">X/Twitter Account & Footer Link</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Launched the official <a href="https://x.com/ChavrutAI" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">@ChavrutAI</a> X/Twitter account</li>
                <li>Added a "Follow on X" link with the X logo to the footer</li>
                <li>Added the X/Twitter profile to the site's structured data (SEO <code>sameAs</code>)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Section & Verse Navigation</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added a "Jump to section:" / "Jump to verse:" row of numbered buttons at the top of every Talmud and Bible page — click any number to scroll directly to that section or verse</li>
                <li>Added a copy-link icon next to each section and verse header — clicking it copies a direct URL (e.g., <code>/talmud/berakhot/2a#5</code>) to the clipboard, with a brief "Copied!" confirmation</li>
                <li>Vertical dividers now separate the copy icon, Sefaria link, and Al HaTorah link in each section/verse header for visual clarity</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Improved Social Sharing Previews (WhatsApp, etc.)</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Page-specific titles and descriptions now appear correctly when sharing links in WhatsApp, iMessage, and other messaging apps — previously all pages showed the same generic homepage preview</li>
                <li>Search page now shows "Search the Talmud & Bible" as the preview title; when sharing a search with a query (e.g., <code>/search?q=Asa&type=talmud</code>), the preview reflects the specific search term and content type</li>
                <li>All major footer pages now have proper previews: Sitemap, Contact, Changelog, Dictionary, Blog Posts, Bible-Talmud Index, Bible, Sugya Viewer, and Mishnah-Talmud Mapping</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">GitHub Repo & Structured Data Updates</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Updated footer GitHub link to reflect renamed repository (<code>EzraBrand/chavrutai</code>)</li>
                <li>Updated Organization schema markup <code>sameAs</code> to include the GitHub repository and ezrabrand.com</li>
              </ul>
            </div>
          </div>
        </div>

        {/* February 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            February 2026
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">Search: Exact Match & Advanced Filters</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added "Exact match" checkbox: requires words to appear precisely as typed and in order (e.g., "Rabbi Abba" will no longer match "R' Ḥiyya bar Abba")</li>
                <li>Added "Advanced filters" panel with two inputs: "Exclude if preceded by" and "Exclude if followed by" — removes results where another phrase appears before or after your search term in the passage</li>
                <li>Type filter (All / Talmud / Bible) is now persisted in the URL as <code>?type=talmud</code> or <code>?type=bible</code></li>
                <li>All search options are URL-addressable: <code>?exact=true</code>, <code>?exclude_before=</code>, <code>?exclude_after=</code> — shareable links preserve all active filters</li>
                <li>Advanced filters panel auto-expands when the URL contains exclude parameters</li>
                <li>Results header shows an "exact" badge when exact match is active, and a count of how many results were filtered by context on the current page</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Search Autosuggest Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed autosuggest dropdown appearing on search results pages when opened via URL (e.g., /search?q=rabbinic)</li>
                <li>Suggestions now only appear while actively typing a new query, not on page load or after submitting a search</li>
                <li>Increased minimum characters from 1 to 2 before suggestions appear</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Performance Optimization</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Talmud pages now load instantly — chapter data is fetched on demand instead of loading all 37 tractates at once</li>
                <li>Toggling term highlighting no longer freezes the page; regex matching is pre-compiled and results are cached</li>
                <li>Gazetteer data (names, concepts, places) is only downloaded when highlighting is turned on</li>
                <li>Hamburger menu and text selection remain responsive at all times during page load and highlighting</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Theme & Display Updates</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Changed default theme from "Paper" to "White" for new visitors</li>
                <li>High Contrast theme is now always light-based (white background, black text) regardless of OS dark mode setting</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Name Recognition Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed gazetteer not recognizing names with special transliteration characters (e.g., Ḥizkiyya, Ḥulfana)</li>
                <li>Updated word boundary matching to support full Unicode, so all transliterated names are now properly labeled</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Asset & Image Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Restored missing header logo (hebrew-book-icon) and Sefaria "Powered by" badge</li>
                <li>Moved image assets to main public directory for reliability across rollbacks</li>
                <li>Updated OG (social sharing) image to match the site favicon</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO Structured Data & Meta Tags</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed duplicate title on Contents page (was sharing homepage title)</li>
                <li>Added SEO meta tags to pages that were missing them: Sugya Viewer, Blog Reader, External Links, 404</li>
                <li>Added canonical URLs to Mishnah Map and Sugya Viewer</li>
                <li>Added JSON-LD structured data across ~15 pages for better search engine rich results</li>
                <li>Every page now has a unique title, meta description, canonical URL, and structured data</li>
                <li>Converted OG (social sharing) image from SVG to PNG for compatibility with Facebook, LinkedIn, WhatsApp, and iMessage</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO & Accessibility Audit Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added H1 heading tags to Talmud folio pages and Sugya Viewer (previously missing, hurting topical relevance)</li>
                <li>Trimmed folio page meta descriptions from 180 to ~121 characters to prevent Google truncation</li>
                <li>Added aria-label to Sefaria attribution link in footer for screen readers and SEO</li>
                <li>Added accessible descriptions to navigation menus (Sheet/Dialog components)</li>
                <li>Removed viewport zoom restriction (maximum-scale=1 → 5) so users can pinch-to-zoom on mobile</li>
                <li>Optimized main logo image from 1.3MB (1024x1024) to 4.8KB (80x80) with WebP version</li>
                <li>Split Google Fonts loading: critical fonts (Roboto, Assistant) load first, 7 optional fonts deferred</li>
                <li>Removed unused Playfair Display font from loading</li>
                <li>Fixed broken image preload path in index.html</li>
                <li>Generated proper PNG version of OG image for WhatsApp and social sharing previews</li>
                <li>Fixed color contrast: darkened muted text in Paper and Dark themes to meet WCAG AA 4.5:1 minimum ratio</li>
                <li>Fixed nations gazetteer URL (was returning 404 errors in console)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">AI Chatbot Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Chatbot responses are now more direct and specific, avoiding vague filler phrases</li>
                <li>Removed meta-commentary from responses (e.g., "further exploration might be needed")</li>
                <li>Expanded chat input to a multi-line text box (4 rows) for longer questions</li>
                <li>Press Enter to send, Shift+Enter for new line</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">About Page FAQs</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added expandable FAQ section covering common questions</li>
                <li>Topics include: free access, translation sources, text processing, customization options</li>
                <li>Added FAQs about bold vs. non-bold text distinction in Steinsaltz translation</li>
                <li>Linked to blog posts for deeper discussion of Talmud difficulty and controversial topics</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sefaria Link & Text Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed external Sefaria URLs for two-word tractates (e.g., Bava Metzia): space encoding changed from <code>%20</code> to <code>_</code></li>
                <li>Fixed term replacement not working when Sefaria API splits hyphenated terms across HTML bold tags (e.g., "sky-blue" → "tekhelet" now works in Menachot 35b.4)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Text Processing Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed English text incorrectly splitting in the middle of punctuation clusters like ?'" (e.g., Berakhot 7b.1 now keeps ?'" together on one line)</li>
                <li>Hebrew text no longer splits after quotation marks (״), keeping quoted words inline</li>
                <li>English text now correctly splits after semicolon + quote clusters (e.g., ];" stays together)</li>
                <li>Added term mappings: "Sages" → "rabbis", "our Lord" → "our God"</li>
                <li>Added term mappings: "bathroom" → "latrine", "bathrooms" → "latrines", "lavatory" → "latrine", "sky blue" → "tekhelet", "ch." → "chapter"</li>
                <li>Added ordinal time expressions: "the first/second/third/fifth/tenth [unit]" → "the 1st/2nd/3rd/5th/10th [unit]" for year, month, day, week, hour, watch</li>
                <li>Added "the Xth of the month" pattern (e.g., "the fifth of the month" → "the 5th of the month")</li>
                <li>Added number conversion: "three hundred and fifty four" → "354"</li>
                <li>Added fraction: "thirteen and a third" → "13⅓"</li>
                <li>Fixed ambiguous fraction/ordinal mappings: standalone "third" (שליש / שלישי), "fifth" (חומש / חמישי), and "tenth" (עשרון / עשירי) no longer auto-convert (context-dependent)</li>
                <li>Fixed kav measurements: "an eighth-kav" → "a 1/8th-kav", "one-thirty-second of a kav" → "1/32nd-kav"</li>
                <li>Added 30 cardinal number conversions for large and compound numbers (e.g., "three hundred and sixty-five thousand" → "365,000", "forty and two thousand three hundred and sixty" → "42,360", "Five thousand eight hundred and eighty-eight" → "5,888")</li>
                <li>Added ordinal mappings for compound ordinals (e.g., "six hundred and first" → "601st") and fractional ordinals ("two hundred fifty-sixth" → "1/256th")</li>
                <li>Removed ambiguous ordinal mappings ("hundredth", "one hundredth", "two-hundredth") that could be either ordinal or fractional depending on context</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sugya Viewer Export Options</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added export buttons for Markdown (.md) and HTML (.html) formats</li>
                <li>HTML export retains rich formatting (bold, italics, RTL direction)</li>
                <li>Markdown export preserves Hebrew text as bold for readability</li>
                <li>Useful for uploading text to chatbot assistants that don't retain formatting from copy/paste</li>
              </ul>
            </div>
          </div>
        </div>

        {/* January 2026 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            January 2026
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">SEO Canonical URL Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed Google indexing issues caused by duplicate content between deprecated /tractate/ and canonical /talmud/ URLs</li>
                <li>Updated robots.txt to block deprecated URL patterns and consolidate crawling to canonical URLs</li>
                <li>Added missing canonical tags to contact, biblical-book, and other pages</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">URL Structure Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Changed Talmud page URLs from /tractate/ to /talmud/ for consistency (e.g., /talmud/berakhot/2a)</li>
                <li>Old bookmarked /tractate/ URLs automatically redirect to new /talmud/ URLs</li>
                <li>Updated all internal links, SEO metadata, and sitemaps to use the new URL structure</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Sefaria Compatibility Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed tractate name discrepancy with Sefaria: "Beitza" → "Beitzah" and "Arachin" → "Arakhin"</li>
                <li>Restored broken Sefaria links on Mishnah Map page for these tractates</li>
                <li>Added backwards compatibility for old URLs to prevent broken links</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow Dictionary Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed sense numbering display (1, 2, 3...) that was being cut off from dictionary entries</li>
                <li>Added origin metadata display showing language origins (Biblical Hebrew, Aramaic) and cross-references</li>
                <li>Expanded abbreviation mappings with 10+ new terms (Assyr., frequ., opp., supra, etc.)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Blog Reader on About Page</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Replaced "Latest Posts" widget with expandable blog post reader showing full content</li>
                <li>Added Hebrew RTL text support with automatic detection</li>
                <li>Footnotes display with hover tooltips and click-to-navigate functionality</li>
                <li>Added post numbering (1, 2, 3...) for easier reference</li>
                <li>Expanded posts now show first 3 paragraphs with "Load more of the post..." option</li>
                <li>Shows 5 posts by default with "Load more posts..." to view up to 20 posts</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Text Processing Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added animal term mappings: "domesticated animals" → "livestock", "non-domesticated" → "wild"</li>
                <li>Added 72 number text to numeral conversions (e.g., "forty million" → "40,000,000")</li>
                <li>Supports large numbers with comma-separated thousands for readability</li>
                <li>Added fractional ordinal conversions (e.g., "one five-hundredth" → "1/500th")</li>
                <li>Added Hebrew month date conversions (e.g., "the first of Shevat" → "the 1st of Shevat")</li>
                <li>Added measurement fractions with Unicode symbols (e.g., "a finger and a third" → "1⅓ fingers", "seven and a half" → "7½")</li>
              </ul>
            </div>
          </div>
        </div>

        {/* December 2025 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            December 2025
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">Improved Name Recognition</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed text splitting to keep genealogical phrases like "R' Elazar, son of R' Shimon" on one line</li>
                <li>Compound names with "son of" now highlight as single entries instead of separate name fragments</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">SEO-Friendly URL Update</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Changed Talmud contents URL from /contents to /talmud for better SEO</li>
                <li>All tractate pages now use /talmud/:tractate instead of /contents/:tractate</li>
                <li>301 redirects automatically preserve rankings and prevent broken links</li>
                <li>Updated sitemap with new canonical URLs</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">New Homepage</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Redesigned homepage as a minimalist directory showcasing all platform features</li>
                <li>Primary sections for Talmud and Tanakh with equal prominence</li>
                <li>Quick search bar for searching across all texts</li>
                <li>Today's Daf Yomi widget with direct study link</li>
                <li>Famous Talmud Pages section linking to curated suggested readings</li>
                <li>Study Tools grid: Sugya Viewer, Dictionary, Biblical Index, Mishnah Map</li>
                <li>Talmud table of contents accessible at /talmud</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Jastrow Dictionary Fix</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed entries being cut off for words with multiple verb forms (e.g., Hiphil/Hif.)</li>
                <li>Nested grammatical forms now display with proper labels showing verb stem and conjugation</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Navigation Fixes</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed empty page issue: tractates ending on 'a' side no longer show invalid 'b' pages</li>
                <li>Added support for Tamid's unique page range (25b-33b instead of standard 2a start)</li>
                <li>Navigation buttons now correctly disable at tractate boundaries</li>
                <li>Page dropdowns exclude invalid pages (e.g., Berakhot 64b, Tamid 25a)</li>
                <li>Centralized navigation logic in unified module for consistency across all components</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Full-Text Search</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>New search page for searching across Talmud and Bible texts in Hebrew and English</li>
                <li>Filter buttons to show All, Talmud only, or Bible only results</li>
                <li>Autosuggest for common Talmudic concepts as you type</li>
                <li>Search term highlighting in results</li>
                <li>Direct links to specific sections in Talmud pages and specific verses in Bible chapters</li>
                <li>Results filtered to only show texts available in ChavrutAI</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">External Links on Talmud Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added external links footer to each Talmud page with links to Sefaria, Al HaTorah, Wikisource, and Daf Yomi</li>
                <li>Added section-level external links next to each section header for direct cross-referencing</li>
                <li>Links open in new tabs for parallel study across platforms</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">External Links on Bible Pages</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added verse-level external links (Sefaria, Al HaTorah, Wikisource) next to each verse header</li>
                <li>Added chapter-level external links footer to each Bible chapter page</li>
                <li>Verified Al HaTorah transliterations for all 39 Tanakh books</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">UI Simplification</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added link to the article "Biblical Citations in the Talmud: A New Digital Index and Concordance" on the Biblical Index page</li>
                <li>Removed "Study Options" navigation cards from Contents page for cleaner layout</li>
                <li>Removed breadcrumb navigation from Contents and Tractate Contents pages</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Consistent Header Navigation</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added centered logo header to all secondary pages for consistent navigation</li>
                <li>Logo links directly to homepage from Dictionary, About, Sitemap, Contact, Privacy, and more</li>
                <li>Removed redundant "Home" buttons and "Quick Navigation" sections</li>
                <li>Unified sticky header design across the entire site</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">External Links Page</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added internal testing page for generating links to external Talmud resources</li>
                <li>URL generators for Sefaria, Al HaTorah, Wikisource Hebrew, and Daf Yomi</li>
                <li>Section-level and page-level link generation with URL previews</li>
                <li>Curated list of related articles about digital Talmud resources</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Theme and Font Options</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added three theme options: Sepia (warm parchment), White (clean standard), Dark (moderate)</li>
                <li>Added English font selection with four options: Inter (default), Roboto, Source Sans 3, Open Sans</li>
                <li>Changed default Hebrew font to "Assistant" for better readability</li>
                <li>Simplified Hebrew font names in the menu (removed "Hebrew" suffix)</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">About Page</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Comprehensive rewrite with clear overview for new visitors</li>
                <li>Added sections for available texts, navigation, customization, and special features</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Performance Optimizations</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Implemented code splitting with lazy loading for 18 routes</li>
                <li>Migrated static assets to public folder for faster direct serving</li>
                <li>Optimized Biblical index data loading with fetch-based approach</li>
                <li>Reduced bundle sizes dramatically (Biblical index from ~1-2MB to 0.6KB)</li>
                <li>Cleaned up 29 unused UI components and 293 npm packages</li>
                <li>Optimized Google Fonts with async loading and reduced weights</li>
                <li>Reduced CSS size to 67KB through dependency cleanup</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Loading Experience</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added skeleton loading component for smoother page transitions</li>
                <li>Implemented React Query caching for Biblical index pages</li>
                <li>Added font preconnect for faster typography loading</li>
                <li>Fixed Cumulative Layout Shift (CLS) issues</li>
              </ul>
            </div>
          </div>
        </div>

        {/* November 2025 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            November 2025
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">New Features</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Launched Sugya Viewer for studying custom text ranges</li>
                <li>Added AI chatbot for text study assistance</li>
                <li>Implemented SEO canonical URL enforcement with server-side redirects</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Text Processing Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Fixed period + end quote splitting (e.g., Cush." now stays together)</li>
                <li>Fixed comma + end quote splitting (e.g., exposition," keeps quotes attached)</li>
                <li>Added support for single quotes in punctuation clusters</li>
                <li>Implemented triple-punctuation cluster handling (e.g., ?'" stays intact)</li>
                <li>Added intelligent comma splitting that preserves numbers (e.g., 600,000)</li>
                <li>Converted HTML line breaks to proper text splits</li>
              </ul>
            </div>
          </div>
        </div>

        {/* September 2025 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            September 2025
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">New Features</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added detailed chapter outlines for in-depth topic analysis</li>
                <li>Created human-readable sitemap page for easier navigation</li>
                <li>Fixed page scroll behavior - now scrolls to top when navigating</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-foreground mb-2">Design Improvements</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Enhanced folio button sizing and spacing for better readability</li>
                <li>Improved desktop layout with optimized margins</li>
                <li>Better card layouts and spacing on wider screens</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">User Experience</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Added external link indicators in footer</li>
                <li>Included GitHub repository link for transparency</li>
                <li>Improved text display with italicized chapter names</li>
              </ul>
            </div>
          </div>
        </div>

        {/* August 2025 */}
        <div className="py-8 border-t border-border">
          <SectionHeading className="mb-4">
            August 2025
          </SectionHeading>
          
          <div className="space-y-4 text-muted-foreground">
            <div>
              <h3 className="font-medium text-foreground mb-2">Core Features</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Launched comprehensive Talmud study interface</li>
                <li>Integrated all 37 tractates of Babylonian Talmud</li>
                <li>Implemented bilingual Hebrew-English text display</li>
                <li>Added traditional sepia manuscript-inspired design</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-foreground mb-2">Navigation System</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Built hierarchical navigation by Seder (traditional order)</li>
                <li>Created intuitive folio-based page navigation</li>
                <li>Added breadcrumb system for location tracking</li>
                <li>Implemented responsive mobile-first design</li>
              </ul>
            </div>

            <div>
              <h3 className="font-medium text-foreground mb-2">Study Tools</h3>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Integrated Hebrew term highlighting with 5,385+ terms</li>
                <li>Added customizable text size and Hebrew font options</li>
                <li>Implemented light/dark mode with sepia themes</li>
                <li>Created flexible layout options (side-by-side vs stacked)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="text-sm text-muted-foreground py-8 border-t border-border">
          <p>ChavrutAI is continuously improved to enhance Talmud study experience.</p>
        </div>

        </div>
    </PageShell>
  );
}