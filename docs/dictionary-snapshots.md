# Dictionary sources and refresh procedure

Source audit, 21 December 2026. Use the [public Sefaria database extract](https://storage.googleapis.com/sefaria-mongo-backup/dump_small.tar.gz), not the standard book JSON exports. A lexicon lookup needs the actual record identifiers, senses, headwords and navigation fields. Only these three editions are used:

- [Jastrow, London, Luzac, 1903](https://www.sefaria.org/api/v3/texts/Jastrow%2C_%D7%90.1), marked Public Domain by Sefaria. This is the direct Sefaria source, not the CC-BY-NC third-party copy used for the optional browse metadata.
- [BDB, Oxford, 1906](https://www.sefaria.org/api/v3/texts/BDB%2C_%D7%90.1), marked Public Domain. The reader uses `BDB Dictionary`, not `BDB Augmented Strong` or `BDB Aramaic Dictionary`.
- [Ben-Yehuda](https://www.sefaria.org/Ben_Yehuda_Dictionary?tab=versions), public-domain edition of Project Ben-Yehuda. The machine-readable license field is blank; the edition description and [Project Ben-Yehuda](https://benyehuda.org/page/english) identify it as public domain. See also [reuse terms](https://benyehuda.org/page/about). This does not extend to all other works hosted by either project.

## Refresh

Stream the large public archive and extract only the two collections into an ignored directory. Do not commit BSON, archive files or definitions. Run from the workspace root:

```sh
set -o pipefail
mkdir -p corpus/dictionaries
curl -fsSL https://storage.googleapis.com/sefaria-mongo-backup/dump_small.tar.gz | tar -xz -C corpus/dictionaries --strip-components=3 ./dump/sefaria/lexicon_entry.bson ./dump/sefaria/marked_up_text_chunks.bson
scripts/node_modules/.bin/tsx artifacts/api-server/scripts/dictionaries.ts corpus/dictionaries
```

Check the source licenses again. Review changes in record counts, omitted IDs and citation coverage before repeating the last command with `--upload`. This writes immutable compressed objects to private App Storage, verifies each by downloading and decoding it, then replaces only the small manifest. Release that manifest with the corresponding reader. Do not delete old objects needed by previous deployments.

The December extract contained all headwords in the existing browse indexes (30,756 Jastrow, 5,261 BDB and 21,999 Ben-Yehuda). These are discovery lists, not limits on what can be searched. SHA-256 of the source collections:

- `lexicon_entry.bson`: `b362d70b276a9000ea4d419755317604f240f6eecb9f33e086147f0d09551761`
- `marked_up_text_chunks.bson`: `0aa160049232b5f1cf32594b1d574af8fcc39b048a236b352d87e0a7799d4309`

## Verification

Check `/api/{jastrow,bdb,ben-yehuda}/search?query=אב` for `X-Dictionary-Source: snapshot`. Test pointed words, numbered homographs, stable IDs and neighbors. Verify the occurrence count on אָב², and Numbers 30:17 on Ben-Yehuda אָב I. Ben-Yehuda links are applied only at matching citation spans. The frontend still uses the dictionary-specific sanitizers and formatting. Unrecognized spellings, inflections without local headwords, missing IDs and unavailable shards go through existing live search. A live failure is not a genuine empty match.

## Coverage on 21 December 2026

| Reader | Source records | Stored entries | Compressed bytes |
| --- | ---: | ---: | ---: |
| Jastrow | 32,512 | 32,506 | 12,642,374 |
| BDB | 11,015 | 11,015 | 5,533,899 |
| Ben-Yehuda | 22,248 | 22,248 | 19,906,222 |

Six Jastrow records have no definition: A01175, A01345, H00049, P01112, Q00078 and U00622. Do not present these as successful definition results. The annotation join applied 126,234 of 127,255 Ben-Yehuda citation spans. Unmatched or unsafe spans are left as source text; existing source anchors are retained.

Suggested announcement after publishing:

> Bekiut now searches 65,769 entries in Jastrow, BDB and Ben-Yehuda from its own stored copies. Look up a word with or without vowel points, follow citations and compare definitions even when Sefaria is limiting requests. https://bekiut.com/

## Browse lists and autocomplete

After a refresh, run `scripts/node_modules/.bin/tsx artifacts/api-server/scripts/headwords.ts corpus/dictionaries/lexicon_entry.bson` from the root. This compares the previous indexes by Unicode-normalized identity, including homograph suffixes, and emits `generated-artifacts/new-dictionary-entries.csv` when there are additions. Review any source removals separately. Do not refresh the reader from the old scoped completion scripts: those lists are partial. Two Jastrow headwords previously listed without definitions remain available for live recovery; four additional empty records were not added.
