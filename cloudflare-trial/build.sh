#!/usr/bin/env bash
# Build command for Cloudflare Workers Builds. Run it from the repository root,
# after "pnpm install" (Cloudflare does that step by itself).
set -euo pipefail
export NODE_ENV=production
# vite.config.ts asks for both values, also for a build.
export PORT=8080 BASE_PATH=/
# This hosting has no AI assistant.
export VITE_NO_CHAT=1

# The dictionaries are in Sefaria's database dump (3 GB). It is read as a stream,
# and only two of its files are kept (docs/dictionary-snapshots.md).
DUMP_URL=https://storage.googleapis.com/sefaria-mongo-backup/dump_small.tar.gz
export DICTIONARY_DUMP="$PWD/corpus/dictionaries"
mkdir -p "$DICTIONARY_DUMP"
get_dictionaries() {
  # tar stops after the second file, so curl ends with an error that means
  # nothing. dictionary-files.mts checks that both files are complete.
  set +o pipefail
  curl -fsSL "$DUMP_URL" 2>/dev/null | tar -xz -C "$DICTIONARY_DUMP" --strip-components=3 --occurrence=1 \
    ./dump/sefaria/lexicon_entry.bson ./dump/sefaria/marked_up_text_chunks.bson || echo "tar ended with status $?"
  echo "Dictionary dump read in ${SECONDS} s"
}
get_dictionaries &
dump_job=$!

pnpm --filter @workspace/chavrutai exec vite build --config vite.config.ts
wait "$dump_job"
# tsx belongs to the scripts package, so no new dependency is needed.
pnpm --filter @workspace/scripts exec tsx ../cloudflare-trial/build.mts
