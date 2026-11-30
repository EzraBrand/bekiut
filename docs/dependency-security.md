# Dependency security maintenance

The dependency update raises direct dependency minimums and refreshes the pnpm
lockfile. Transitive overrides keep patched versions installed where parents
still pin old releases. Vite remains on major 7; Vitest moves from 3 to 4 (which
no longer depends on tinypool). Orval, DOMPurify, esbuild and sharp are upgraded.
The selector-parser override moves version 6 consumers to the patched version 7;
CSS builds must be checked when changing it.

Orval is explicitly configured for React Query v5, because dependency declarations
using pnpm's `catalog:` protocol are not reliably detected by the generator.

## Local braces patch — GHSA-vfj7-8cjw-p6xm

There is no published fixed release of `braces` as of 2026-10-23. Its current
3.0.3 release is used by Tailwind 3, chokidar and micromatch/fast-glob. Migrating
the CSS framework solely to remove this build-time dependency would be a
disproportionate change.

`patches/braces@3.0.3.patch`, applied by pnpm's `patchedDependencies`, limits
parser nesting and iteratively checks AST depth before recursive compile,
expand and stringify operations. Curly braces and parentheses are both bounded.
The fixed, non-configurable depth ceiling is 128; excessive input throws a
`SyntaxError` rather than exhausting the JavaScript stack. Direct AST inputs,
including cyclic ASTs, are checked too. Normal glob behavior is unchanged.

`scripts/src/dependency-security.test.ts` checks the actual dependency instances
used by the build tools, ordinary glob behavior, and attack inputs in a
time-limited subprocess with a reduced stack.

**Scanner limitation:** version-based scanners still report `braces@3.0.3`,
because the honest upstream version has not changed. The finding is not hidden
or ignored. The local patch mitigates the reported stack-exhaustion issue; it
does not claim to fix every possible resource-exhaustion problem in globbing.
Remove the patch only after an upstream fixed release is available and these
regressions pass against it.

## Checks

- `pnpm install --frozen-lockfile` must apply the patch successfully.
- `pnpm test` includes the patch regression tests.
- `pnpm run typecheck` checks the workspace.
- Check API generation and production CSS builds after toolchain changes.
- Run the dependency scanner again; investigate new findings rather than
  suppressing them.

## October 2026 dependency follow-up

The workspace uses Zod 4.6.7 and Happy DOM 21.0.4 to address
GHSA-mrhx-c7xc-m3w5 and GHSA-834v-8h66-3h79. Both are major-version updates;
existing schema validation and DOM tests must continue to pass.
After a Zod major upgrade, run `pnpm exec tsc --build --force` once to regenerate
cached shared-library declarations before checking downstream consumers.

Both Express consumers use 5.3.0, with body-parser 2.4.0 locked transitively
for GHSA-27r3-jxmh-p828. Orval 8.44.0 is already the latest release, but its
`@scalar/json-magic` dependency pins undici 7.29.1. A major-7-only override
requires undici 7.30.1 or newer without moving consumers to Undici 8.
This addresses GHSA-xjj6-f33q-929c, GHSA-4qv8-2p9j-2685 and
GHSA-f72v-6w45-q472. Remove the override when upstream no longer pins an
affected release.

The dependency security tests check actual Express, AI SDK and Orval consumers,
plus early rejection of oversized constrained Zod arrays. No advisory is
suppressed and the existing local braces patch remains in place.

## November 2026 globbing follow-up

GHSA-3g3m-2fjr-6pw4 (`glob@10.5.0`) and GHSA-g3hv-75wg-m249
(`minimatch@9.0.9`) came from `gaxios@7.1.3` through `rimraf@5`.
The current compatible `googleapis-common@8.0.3` still pins that Gaxios version.
A major-7-only Gaxios override requires 7.3.1 or newer, which no longer depends
on rimraf, removing both affected packages rather than forcing breaking glob
or minimatch upgrades. This keeps the existing Google API major version;
Google's newest API client requires a separate major upgrade. Remove the
override when the Google dependency chain no longer pins the affected version.

The dependency security tests resolve Gaxios through the real Google API,
authentication, metadata and token consumers, verify the unwanted filesystem
dependencies are absent, and exercise the transport with a local test adapter.

The two reported `picomatch@2.3.2` / `picomatch@4.0.7` findings share
[GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf).
GitHub has **withdrawn this advisory because it is not a security issue**.
Both versions are the latest releases on their respective major lines as of
2026-11-30. They are retained without scanner suppression or version spoofing;
the fresh dependency audit no longer reports the withdrawn advisory.
