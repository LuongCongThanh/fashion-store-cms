# G2, ship and publish

The shared flow defaults to `deliveryTarget=pr` and automatically closes G2 when its checks pass. This overlay overrides both behaviors: keep the target at `review` until the user answers the explicit G2 ship question with yes. A yes authorizes the CMS `ship-pr` workflow and the `pr` target; otherwise save the state and stop without committing, pushing or opening a PR.

The shared phase 6 checks and report steps still apply. This file replaces shared phase 6 steps 3–5 and the shared publish steps that push, create or monitor a PR, or ask to merge. The CMS delivery ends with one open PR into `dev`; never wait for CI or merge.

## G2

Show the shared G2 summary with its review-gap questions, then ask: **"Ship ticket `<KEY>` now (commit, push, PR into dev)?"** Do not close G2 until the user explicitly answers yes.

- If the user declines or defers, keep `deliveryTarget=review`, save the state at G2 and stop. The shared G2 completion at target `review` has already written the ticket retro and retro note, uncommitted.
- If the user answers yes, record the approval and run `<dt> set-state --key <KEY> --set deliveryTarget=pr` before any ship action.

## Ship

1. The ticket's `## Comments` entry was written before the final verify gate ([TICKETS.md](TICKETS.md) → *Edits to the ticket file*). An edit to it now → rerun that gate first ([VERIFY.md](VERIFY.md#check-set-by-change-group)).
2. Complete shared phase 6 checks and report steps, including `<dt> check-ac-trace --key <KEY>` and `<dt> check-report --key <KEY>`. Stage the ticket's files by explicit path: code, tests, E2E files, locale files, the ticket file, `traceability.md`, any doc the plan named, and its delivery records `.delivery/<key>/`, `.delivery/tickets/<KEY>/`, `.delivery/evidence/<KEY>/`. Never `.playwright-mcp/`, `e2e/.auth/`, or files outside the plan. Then `<dt> check-staged --key <KEY>`; red → unstage the listed file and fix.
3. Run the `ship-pr` skill with exactly that staged set as its scope. Commitlint caps every commit-message line at 100 characters, body bullets included: wrap them before the first commit. The PR body follows `.github/pull_request_template.md` in Vietnamese; `## 5. Verification` copies the commands and results from the ticket entry and the code-review line. Write the body to a file first and pass its literal path to `gh pr create --body-file`: the PR hook reads that file before the command runs, so a path built in the same command is not there yet.
4. Record the ticket commit with `<dt> set-state --key <KEY> --push commits='{"sha":"<sha>","date":"<git log -1 --format=%aI>"}'`, then transition to the shared terminal phase: `<dt> transition-state --key <KEY> --to publish --next "finalize CMS ticket records" --reason "G2 ship approval recorded; ship-pr opened or updated the PR"`.

The ship step is complete when `ship-pr` reports one open PR into `dev` containing the ticket commit and the state is in `publish`.

## Publish

1. Update the ticket retro and its retro note written at G2 (shared phase 7 → *Ticket retro*), then `<dt> set-state --key <KEY> --set next="delivered"`.
2. Complete the closing edits in [TICKETS.md](TICKETS.md) (`pr:`, status `done`, `## Kết quả`, `git mv` and plan README when the ticket or effort closes). Stage only those intended files with the ticket retro (`state.retroFile`) and `.delivery/retro-queue.md`, run `<dt> check-staged --key <KEY>`, then use `ship-pr` to add the docs commit to the existing PR.
3. Run `<dt> check-ship --key <KEY>`. A `FAIL commits` line → show the commits and let the user decide.
4. Confirm the PR remains open into `dev`, report the final commit SHAs, per-AC result, traceability rows changed, browser check, what was not verified and whether retro is due. Stop without waiting for CI or asking to merge.

Done when the open PR contains the ticket changes and delivery records, the state is in `publish`, and `git status --porcelain` lists nothing from this ticket.
