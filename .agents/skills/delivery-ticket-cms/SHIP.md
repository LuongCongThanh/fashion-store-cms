# G2, ship and done

These steps replace the shared skill's phase 6 steps 3–5 and phase 7 step 4. Its other steps (source check, `check-state`, finalised report, `check-ac-trace`, `check-report`, retro note) still run.

## G2

Besides the shared skill's G2 content, ask one explicit question: **"Ship ticket `<KEY>` now (commit, push, PR into dev)?"** A yes is the user's request to ship; anything else → stop at G2 with the state saved.

## Ship

1. Write the ship entry in the ticket file ([TICKETS.md](TICKETS.md) → *Edits to the ticket file*).
2. Stage the ticket's files by explicit path: code, tests, E2E files, locale files, the ticket file, `traceability.md`, any doc the plan named, and its delivery records `.delivery/<key>/`, `.delivery/tickets/<KEY>/`, `.delivery/evidence/<KEY>/`. Never `.playwright-mcp/`, `e2e/.auth/`, or files outside the plan. Then `<dt> check-staged --key <KEY>`; red → unstage the listed file and fix.
3. Run the `ship-pr` skill with exactly that staged set as its scope. The PR body follows `.github/pull_request_template.md` in Vietnamese; `## 5. Verification` copies the commands and results from the ticket entry and the code-review line. Write the body to a file first and pass its literal path to `gh pr create --body-file`: the PR hook reads that file before the command runs, so a path built in the same command is not there yet.
4. Record the commit: `<dt> set-state --key <KEY> --push commits='{"sha":"<sha>","date":"<git log -1 --format=%aI>"}'`, then `<dt> transition-state --key <KEY> --to done --next "close the ticket in its PR" --reason "PR opened by ship-pr"`.

Done when `ship-pr` reports one open PR into `dev` holding the ticket's commit, and the state is in phase `done`.

## Done

1. Retro note into `.delivery/retro-queue.md` as the shared skill says, then `<dt> set-state --key <KEY> --set next="delivered"` (the last state write).
2. The closing edits of [TICKETS.md](TICKETS.md) (`pr:`, status `done`, `## Kết quả`, `git mv` and plan README when the ticket or effort closes), the state, the retro queue and any report edit: staged by explicit path, `<dt> check-staged --key <KEY>`, then one more `docs` commit through `ship-pr`, which reuses the open PR.
3. `<dt> check-ship --key <KEY>`. A `FAIL commits` line → show the commits and let the user decide.
4. Tell the user: branch, commit shas, PR link, per-AC result, traceability rows changed, browser check done, what was not verified, retro due or not. Stop: never wait for CI, never merge.

Done when the PR holds the closed ticket and its delivery records, and `git status --porcelain` lists nothing of this ticket.
