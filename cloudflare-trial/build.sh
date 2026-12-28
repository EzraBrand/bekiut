#!/usr/bin/env bash
# Build command for Cloudflare Workers Builds. Run it from the repository root,
# after "pnpm install" (Cloudflare does that step by itself).
set -euo pipefail
export NODE_ENV=production
# vite.config.ts asks for both values, also for a build.
export PORT=8080 BASE_PATH=/

pnpm --filter @workspace/chavrutai exec vite build --config vite.config.ts
# tsx belongs to the scripts package, so no new dependency is needed.
pnpm --filter @workspace/scripts exec tsx ../cloudflare-trial/build.mts
