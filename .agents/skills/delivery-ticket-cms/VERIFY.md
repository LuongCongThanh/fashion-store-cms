# Verify: checks, browser, traceability, real API

## Check set by change group

`git diff --name-only origin/dev... | node scripts/git-policy.mjs group -` prints the heaviest group of the branch. Run every check of that group and of the lighter ones it implies; CI runs the rest ([CONTRIBUTING.md](../../../CONTRIBUTING.md)).

| Group | Checks |
| --- | --- |
| docs | `npm run docs:check` |
| ci | docs + `npm run git-policy:test` when `scripts/git-policy*` or `.github/` changed |
| test | docs + `npm run lint`, `npm test` |
| tooling | test + `npm run typecheck`, `npm run git-policy:test`, `npm run agents:check` |
| code | tooling + `npm run format:check`, `npm run build`; `npm run test:e2e` when a route, view or E2E file changed; contract diff (`npm run gen:api` then `git diff --exit-code src/shared/api/generated`) when the API Contract or `api.generated.ts` is touched |

Report each command with its real result. A check not run is listed as not run, never as passed.

## Browser check

For every AC a user sees, follow [local-ui-check.md](../../../docs/supporting/guides/local-ui-check.md): Backend health first, `npm run dev`, log in with the local seed account (never written to any file), then check:

- `vi` and `en`, light and dark;
- each role the AC names (Admin, Quản lý shop) and one role it denies, when permissions are involved;
- the `a11y` capability by hand: every input has a label, icon-only buttons have a name, the main flow works from the keyboard, focus enters and leaves modals.

Screenshots and logs go to `.playwright-mcp/` (gitignored). The ticket's `## Comments` entry and the PR's `## 5. Verification` list what was checked, in text.

## Traceability

For each criterion mapped in spec section 2, update [traceability.md](../../../docs/canonical/testing/traceability.md) by its own rules:

- `PASS` only after reading the assertion and running the test in this delivery; Evidence `path#test name`.
- Partly covered → `PARTIAL`, with what is missing.
- Behaviour, Contract Version, a Backend rule, a test path or a test layer changed for a criterion the ticket does not prove → reset it to `Not assessed` or `PARTIAL`.
- IDs never change; a retired criterion stays as a tombstone.

## Real API

Capability `real-api` runs only against the local be-demo at `http://localhost:8080/api/v1`, after `curl -f http://localhost:8080/api/v1/health/ready` succeeds; Backend down → blocker, never another environment. Reads run freely. Every write (POST, PUT, PATCH, DELETE) is listed by label at G1 and runs only with that approval. Credentials, tokens and storage-state files (`e2e/.auth/`, gitignored) are never written to state, logs, reports or commits.
