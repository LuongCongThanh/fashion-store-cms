# Git, commits, and pull requests

> For the current source structure conventions, see [canonical architecture](docs/canonical/architecture/README.md) and [conventions](docs/canonical/conventions/README.md); ADRs record architectural decisions and supersession history.

This repository follows **one shared Git flow** for the Backend, CMS, and Storefront: [docs/agents/git-flow.md](docs/agents/git-flow.md) (workspace ADR 0005). Branches, commits, AI attribution, the PR template, merges, releases, hooks, and branch protection are all covered there. The hooks, `commitlint.config.mjs`, `scripts/git-policy.mjs`, `scripts/check-pr-body.sh`, PR template, `pr-title.yml`, and `pr-body.yml` are copied from the workspace; edit them in the workspace and then run `scripts/sync.sh`. Do not edit the copies here.

## CMS-specific details

- Hook commands: `pre-commit` runs `npm run git-policy:test` and `npx lint-staged` (ESLint `--fix` + Prettier; see [`lint-staged.config.ts`](lint-staged.config.ts)); `pre-push` runs `npm run typecheck` and `npm run test`.
- Required checks on `main` and `dev`: `lint`, `typecheck`, `test`, `build`, `e2e`, `openapi-contract`, `commit-message-policy`, `conventional-title`, `template-sections`.
- `contract-bump.yml` opens a daily PR to increment the Contract Version (workspace ADR 0002); that PR's body also follows the shared template.

## GitHub

`.github/pull_request_template.md`:

> Source: [`.github/pull_request_template.md`](.github/pull_request_template.md) — the documentation does not duplicate code; read the file.

`.github/ISSUE_TEMPLATE/bug_report.md`: Description · Steps to reproduce · Expected result · Actual result · Environment · Screenshots/logs.

`.github/ISSUE_TEMPLATE/feature_request.md`: Context · Requirements · Acceptance criteria · Permissions (which roles can use it) · Design (Figma link).

References: [Topic index](docs/canonical/conventions/README.md) · [All documentation](docs/README.md).
