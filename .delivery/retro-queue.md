## 01-10-product-editor-reference (2026-12-17, full, 3 slices)
- User passed a folder ticket path, and the tree held uncommitted work of issues 07, 11 and an unmerged docs commit: three questions and a failed branch switch before spec. Ask NN-II and check `git status` against origin/dev first.
- `userRequested.files` written as folders made check-scope red in S2; dt matches full file paths only.
- S1 and S2 ran in parallel: `vitest related` pulled S1's red TDD spec into the S2 gate. Run parallel slices only when their related tests do not overlap.
- evidence-map needed full test paths and test-design needed dt's layer names (mocked-e2e, a11y); two retries each.
- A dev server on :3001 held the Vite lock and blocked Playwright's webServer; the S3 sub-agent also died on a rate limit and was resumed.

## 01-09-order-detail-reference (2026-12-17, full, 1 slices)
- E2E could not open /orders/:id: route needs order:read, a PendingPermission the Backend never grants; found only in phase code, cost a Needs-user round.
- Check route meta.permission against MockApi.ts permissions in phase spec when the ticket's screen is pending-api.
- Fix-round sub-agent hit the 5-hour usage limit mid-round; resumed after reset, review r1 took about two hours wall time.
- dt gate summaries embed absolute temp paths with the Windows user name; redacted by hand before commit.

## 01-11-tree-matrix (2026-12-18, lite, 1 slice)
- The real-API script crashed before its restore step and lost the original values: save them to a file before the first write, and catch every pending wait so the restore always runs.
- E2E went red on 5 s timeouts while another repo ran its tests on the same machine: check the load before a full run, and confirm with one worker before blaming the code.
- agents:check was red from uncommitted skill edits outside the ticket, which also marked unit evidence FAIL: gate a clean worktree that holds only the ticket's files.
- Half of the ticket (permission matrix) had no code left after #185: check that each named screen still exists before planning.
- The PR hook reads the body file before the command runs: write the file first and pass a literal path.

## 01-12-dashboard-reference (2026-12-18, full, 2 slices)
- TaskStop left the Vite dev server running, and Vite 8 locks one dev server per project: the next browser check waited on a leftover process. Stop by PID right after the check, and confirm the port is free.
- Playwright route glob `**/api/**` also caught Vite source modules under `/src/modules/.../api/`; match `url.pathname.startsWith('/api/')` instead.
- Plan (8192) and report (10240) caps went red late, after review rounds added text: trim each round's notes as they are written.
- G2 left three decisions open (MODULE_PUBLIC `.vue` entry, SKU out-of-stock count, hero font size); the user shipped without answering: ask such decisions at G1 when the plan already shows them.
