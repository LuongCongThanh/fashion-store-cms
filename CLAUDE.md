# CLAUDE.md

## Documentation: canonical and supporting

- **Canonical documentation** (must be followed when writing code and building features): `docs/canonical/` (ADRs, conventions, architecture, testing), `DESIGN.md`, `GLOSSARY.md`, `CONTRIBUTING.md`.
- **Supporting documentation** (for reference only, not rules): `docs/supporting/` (plans, research, archive, guides).
- When documents disagree: source/config is authoritative for current behavior → ADRs are authoritative for decisions → guides. Supporting documentation must never be used as the basis for writing code.
- Full list: [docs/README.md](docs/README.md). Rationale: workspace ADR 0007.

## UI

Read `DESIGN.md` before changing the UI. It is the design contract; external design skills are for feedback or audits only.

## Agent skills

### Issue tracker

Issues and specs are Markdown files in `docs/supporting/plan/tasks/{todo,done,wontfix}/<NN>-<feature>/`; Wayfinder maps are in `docs/supporting/plan/initiatives/`. See `docs/agents/issue-tracker.md`.

### Domain docs

One context, one `GLOSSARY.md` at the repository root. ADRs are in `docs/canonical/adr/`. See `docs/agents/domain.md`.

## Working in this repository

- Read `docs/canonical/conventions/README.md` before changing application code, and `docs/canonical/architecture/README.md` when a change crosses a feature or API boundary.
- Read `DESIGN.md` before changing the UI; it remains the UI contract.
- Check the UI in a browser (Playwright MCP or Playwright: run the app, sign in, take screenshots) according to `docs/supporting/guides/local-ui-check.md`.
- Use `feature` for implementation work, `vitest` for test-related work, and `api-security-review` only for static, read-only reviews of API contracts or client-side security handling.
- `api-security-review` does not permit sending requests to a running service, active scanning, or the use of credentials. Review only client-side code and contracts; Backend authorization must be checked in the Backend repository.
- Use `.agents/skills/ship-pr/` only when the user asks to ship a change. Otherwise, do not commit, push, or open a PR.
- Never include the name of an AI tool, model, or agent, or AI attribution (`Co-Authored-By`, "Generated with …") in commits, PR titles or bodies, reviews, or comments, consistent with the Backend and Storefront. When referring to agents, write "every agent." Hooks and CI enforce this ([git flow](docs/agents/git-flow.md#5-không-ghi-ai-attribution)).
- Use the npm scripts declared in this repository and the existing test/config patterns. Do not infer commands or framework conventions from a neighboring repository.
- Language: write names, code, commits, and PR titles in English; write documentation prose, comments, and PR bodies in Vietnamese; keep one English name for each term as defined in `GLOSSARY.md` ([documentation conventions](docs/canonical/conventions/documentation.md)).

## AI and skill configuration

- Shared instructions for the entire repository live in this file; `AGENTS.md` points here. Each platform's entry file links to these files instead of duplicating the rules.
- `.agents/skills/` is the source of truth for project skills. Skills enabled for Claude Code and GitHub Copilot have mirrors under `.claude/skills/` and `.github/skills/`.
- Edit skills in `.agents/skills/`, then update the selected mirrors in the same change. Do not edit a mirror independently. Before finishing, compare each mirror with the source skill, including referenced files.
- Claude settings/hooks, Codex settings/hooks, and Copilot-specific files retain their native formats. Preserve existing permissions, hooks, and workflows; do not copy local settings or machine-specific absolute paths between platforms.
