# Jastrow index entry details

Available on all 22 Jastrow letter indexes, off by default. Not applied to BDB.
Each letter loads a separate compact metadata file, never one request per entry.

## Regeneration and provenance

From the workspace root, run `scripts/node_modules/.bin/tsx artifacts/api-server/scripts/headwords.ts corpus/dictionaries/lexicon_entry.bson` after verifying the dictionary snapshot. This refreshes all three indexes and Jastrow details using Sefaria’s public-domain Jastrow edition. See [dictionary sources](dictionary-snapshots.md). The older JSONL generator only applies to the October snapshot.

Counts are approximate Unicode word counts of original definitions, nested
senses, quotations and citations. They exclude HTML and headwords and remain
independent of inline abbreviation display settings.

Exact pointed headwords (Unicode normalized) select a unique stable ID.
Unmatched or ambiguous entries are marked unavailable, not assigned another
homograph's count. Pointer classification requires one explicit Jastrow link
introduced by see/v./vide with no other prose; uncertain cases retain counts.
Target links retain the referenced headword, not an inferred target ID.

## Coverage

December 21, 2026: 32,508 listed headwords, including two previously listed records without stored definitions. The first Hebrew letter determines grouping, even when a headword has an editorial prefix.

Tests cover counts, conservative classification, exact homograph identities,
all-letter coverage, the default-off state, toggle behavior, and BDB exclusion.
