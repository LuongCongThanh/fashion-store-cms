## 01-10-product-editor-reference (2026-12-17, full, 3 slices)
- User passed a folder ticket path, and the tree held uncommitted work of issues 07, 11 and an unmerged docs commit: three questions and a failed branch switch before spec. Ask NN-II and check `git status` against origin/dev first.
- `userRequested.files` written as folders made check-scope red in S2; dt matches full file paths only.
- S1 and S2 ran in parallel: `vitest related` pulled S1's red TDD spec into the S2 gate. Run parallel slices only when their related tests do not overlap.
- evidence-map needed full test paths and test-design needed dt's layer names (mocked-e2e, a11y); two retries each.
- A dev server on :3001 held the Vite lock and blocked Playwright's webServer; the S3 sub-agent also died on a rate limit and was resumed.
