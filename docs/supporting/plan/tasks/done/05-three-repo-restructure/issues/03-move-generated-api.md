# 03 — Move Api.generated.ts to shared/lib/api

Status: resolved
Spec: `docs/supporting/archive/initiatives/api-restructure/map.md` Tier 0, PR 0.2

## What to build

Move `src/shared/types/Api.generated.ts` to `src/shared/lib/api/Api.generated.ts`. Update `scripts/GenApi.ts`, every import, the CI drift check, lint/knip ignores, `GLOSSARY.md` (Generated API) and `docs/canonical/conventions/README.md`.

## Acceptance criteria

- `git grep "shared/types/Api.generated"` is empty.
- `npm run gen:api` writes the new path with no diff.
- `typecheck`, `lint`, `knip`, `build`, `test` pass.

## Comments

- 2026-11-14: done in #71.
