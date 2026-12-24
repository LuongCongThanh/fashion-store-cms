---
name: delivery-ticket-cms
description: Fashion Store CMS overlay of delivering-tickets (>= 0.6.2) - delivers one ticket from docs/supporting/plan/tasks/ through spec, gates, verify and publish.
argument-hint: <NN | NN-II | KEY> [spec|plan|code|test-real|verify|review|ship|publish] [--lite|--full]
disable-model-invocation: true
---

# delivery-ticket-cms

The project overlay of the shared skill `delivering-tickets` (installed at user level, `~/.agents/skills/delivering-tickets`). `delivery.config.json` names this file as `paths.overlay`, so `dt start-run` has it read in every phase. **Where this file and the shared skill differ, this file wins.** Decision record: [ADR 0007](../../../docs/canonical/adr/0007-ticket-delivery-overlay.md).

## Invoked by name

`/delivery-ticket-cms <KEY> [phase]` → run the shared skill's `SKILL.md` with the same arguments. If its frontmatter `version` is below 0.6.2, stop and ask the user to update `delivering-tickets` first (`dt update`).

## Keys and tickets

The user names a ticket by number, `NN` (a one-file ticket) or `NN-II` (issue `II` of folder ticket `NN`, letter suffix for a split issue: `17-04a`). `<KEY>` is the slug of that file; pass the slug to `dt`. [TICKETS.md](TICKETS.md) resolves the key, reads ACs from the ticket and holds every edit to the ticket file: read it in phase spec, verify, ship and publish.

Delivery records go to the `paths` of `delivery.config.json`, also where a shared phase names `docs/tickets/<KEY>/` or `evidence/<KEY>/`, and are committed in the ticket's PR. The repo's own ticket file stays the place people read status and results.

## Rules for every phase

- **Repository rules first.** `CLAUDE.md`, `docs/canonical/conventions/README.md`; `docs/canonical/architecture/README.md` for work across modules or the API; `DESIGN.md` for any UI. Canonical docs decide; `docs/supporting/` is reference only.
- **Language.** Names, code, commits and PR titles in English; ticket edits, report and PR body prose in Vietnamese; each term keeps the one English name in `GLOSSARY.md`.
- **The user ships.** Nothing is committed, pushed or opened as a PR until the user says yes to the ship question in [SHIP.md](SHIP.md) at G2; the shared skill's automatic G2 closure does not apply. Right after creating a ticket state in spec, run `<dt> set-state --key <KEY> --set deliveryTarget=review`. On resume, keep a saved `pr` target only when the state records that yes. The delivery ends at one open PR into `dev`: never wait for CI, ask to merge or merge. SHIP.md holds the steps and replaces the shared skill's own commit, push and PR steps.
- **Guards are the repo's.** husky, commitlint and `scripts/git-policy.mjs` enforce branch names, Conventional Commits and the AI-attribution ban; the skill's hooks stay off. A hook red on the ticket's files → fix and retry; never bypass.
- **Companions.** In phase code, apply the repo skills `feature` and `vitest` alongside `tdd`. `api-security-review` stays static and read-only.
- **Parallel lanes.** Tickets delivered at once in several worktrees share the machine and the local Backend. Run a lane's final verify gate while no other lane runs tests (the `tests` step times out under load), and space browser checks and real-API scripts between lanes; a `429` from `/auth/login` or `/auth/refresh` means wait and retry.

## Phase additions

| Phase | Addition |
| --- | --- |
| spec | [TICKETS.md](TICKETS.md): key → file, ACs, mode, traceability criteria per AC. Set the ticket's status to `in-progress` in the working tree. |
| plan / G1 | Branch `<prefix>/<KEY>` from `origin/dev` (prefix by ticket kind, [TICKETS.md](TICKETS.md)). The plan's file list always names `traceability.md`; its test table follows [TESTS.md](TESTS.md). An AC that reads errors outside `useApiErrors` or touches Generated API types → read the import boundaries in `eslint.config.ts` before naming files. G1 also shows the traceability rows to update or propose, the browser-check matrix and the [test data](VERIFY.md#test-data-at-g1) the checks need. |
| code | Mutation errors are declared on the query/mutation, views only display ([ADR 0006](../../../docs/canonical/adr/0006-declarative-error-display.md)). Every new string in both `vi.json` and `en.json`. Tests sit next to the source as `*.spec.ts`; no snapshots; written to pass review the first time ([TESTS.md](TESTS.md)). |
| test-real | Local Backend only: [VERIFY.md](VERIFY.md) → *Real API*. |
| verify | [VERIFY.md](VERIFY.md): change-group check set, browser check, traceability rows. |
| review | Check the tests against [TESTS.md](TESTS.md). The `code-review` result becomes the PR body line `- [x] Code review: <result>`. |
| G2, ship, publish | [SHIP.md](SHIP.md). |

## Done when

- Every AC is proven by a test or a browser check run in this delivery, and the ticket's `Tiêu chí hoàn tất` boxes are ticked only for checks that passed.
- The ticket file, `docs/canonical/testing/traceability.md` and the PR body hold the result; the ticket's `.delivery/` files, its ticket retro and its retro note are in the same PR, with no secret in them.
- For a shipped ticket, the tracked state is `publish` and one PR into `dev` is open.
