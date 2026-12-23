# Verify: checks, browser, traceability, real API, test data

## Check set by change group

The checks of each change group ([git flow](../../../docs/agents/git-flow.md) section 9) are the path rules in `delivery.config.json` → `gate.verification`; `npm run git-policy:test` fails when they drift from `scripts/git-policy.mjs`. Preview them with `<dt> verification-plan --key <KEY>` before verify, and pass every E2E spec the plan names with `--specs`. Lint, typecheck, the ticket's tests and `docs:check` run on every verify.

Report each command with its real result. A check not run is listed as not run, never as passed.

- **The final gate runs last.** The ticket file and `traceability.md` are verification inputs: an edit after the last gate leaves `check-verification` stale. Write the ticket's `## Comments` entry and the traceability rows from the earlier gate's results, then run the final gate. Any later edit to them → rerun `<dt> slice-gate --key <KEY> --label verify --trace --specs <the plan's E2E specs>` at once; without `--specs` the e2e step goes red.
- **`script:contract-diff`** compares the regenerated files with the index: stage `src/shared/api/generated/` just before the final gate.

## Before any E2E or browser run

- `npm ci` when `package-lock.json` changed since the last install, then `npx playwright install chromium`: stale `node_modules` or a missing browser breaks the app load.
- Port 4174 (Playwright `webServer`) is free, and `node_modules/.vite/lock/` holds no lock of a dead PID. Port 3001 is free or holds the user's own dev server, which stays: then run the E2E vite yourself as the [gotchas](../../../.delivery/gotchas/e2e-and-dev-server.md) show. Stop only processes you started, by PID.
- Temporary Playwright scripts go outside the worktree (the session scratchpad): lint scans `.playwright-mcp/` and turns the gate red.

## Browser check

For every AC a user sees, follow [local-ui-check.md](../../../docs/supporting/guides/local-ui-check.md): Backend health first, `npm run dev`, log in with the local seed account (never written to any file), then check:

- `vi` and `en`, light and dark;
- widths 1280 and 375, with long data (a long email, a long name);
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

`collect-evidence` reads only test-runner JSON and matches a test by its name, not `file#title`. Write a real-API check as a Playwright test, or write its `real` line into the evidence `INDEX` during verify; otherwise `check-ac-trace` is red at ship for an AC that only the real API proves.

## Test data at G1

G1 lists everything the checks will need, so verify never stops to ask:

- seed data the real-API tests write on the local be-demo;
- a test Customer with a known password, kept outside the repo, when a criterion signs in again (lock, password rules);
- one Invitation per locale × theme check: each invitation link works once;
- Mailpit running (Docker) for flows that send email;
- a branch the browser cannot reach (a guard loads the Account before the view), with the test that proves it instead.

Admin `401` on the local Backend means be-demo's `.env` drifted: it needs `db:sync` before the check.
