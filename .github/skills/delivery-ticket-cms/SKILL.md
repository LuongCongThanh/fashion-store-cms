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

The user names a ticket by number, `NN` (a one-file ticket) or `NN-II` (issue `II` of folder ticket `NN`, letter suffix for a split issue: `17-04a`). `<KEY>` is the slug of that file: `18-delivery-ticket-overlay`, `17-03-<issue-slug>` ([TICKETS.md](TICKETS.md) → *Resolve the key*); pass the slug to `dt`. Every delivery record lives under `.delivery/`, the same layout as be-demo: state, `sources/`, `logs/` and `test-design.json` in `.delivery/<key>/`, working docs in `.delivery/tickets/<KEY>/` (`<KEY>-spec.md`, `-plan.md`, `-report.md`), text evidence in `.delivery/evidence/<KEY>/`, plus `.delivery/gotchas/`, `.delivery/onboarding.md` and `.delivery/retro-queue.md`. Retros live in `docs/supporting/reports/retro/`: each ticket's ticket retro under `tickets/` (`state.retroFile`), the periodic retro reports at the top. All of it is committed in the ticket's PR, as the shared skill does. The repo's own ticket file stays the place people read status and results. Resolving the key, reading ACs from the ticket, and every edit to the ticket file: [TICKETS.md](TICKETS.md). Read it in phase spec, verify, ship and publish.

## Rules for every phase

- **Repository rules first.** `CLAUDE.md`, `docs/canonical/conventions/README.md`; `docs/canonical/architecture/README.md` for work across modules or the API; `DESIGN.md` for any UI. Canonical docs decide; `docs/supporting/` is reference only.
- **Language.** Names, code, commits and PR titles in English; ticket edits, report and PR body prose in Vietnamese; each term keeps the one English name in `GLOSSARY.md`.
- **Git stays with the user until G2.** The shared skill's own commits, pushes and `git commit -F` steps are replaced by [SHIP.md](SHIP.md). Work happens on the ticket branch; nothing is committed before the user answers G2.
- **Delivery target.** The shared skill defaults to `pr`; this overlay overrides that default. After creating a new ticket state in spec, run `<dt> set-state --key <KEY> --set deliveryTarget=review` and keep that target until the user explicitly approves shipping at G2. On resume, preserve a saved `pr` target only when the state records that G2 approval. A yes authorizes the CMS `ship-pr` workflow and `deliveryTarget=pr`; any other answer leaves the ticket at review with no commit, push or PR. This explicit G2 approval overrides the shared skill's automatic G2 closure.
- **Publish boundary.** For a `pr` target, the CMS delivery ends when `ship-pr` has opened or updated the PR into `dev`. For a `review` target, stop at G2. Do not wait for CI, ask to merge or merge; those shared-skill publish actions are outside this repository's delivery scope.
- **Guards are the repo's.** husky, commitlint and `scripts/git-policy.mjs` enforce branch names, Conventional Commits and the AI-attribution ban; the skill's hooks stay off. A hook red on the ticket's files → fix and retry; never bypass.
- **Companions.** In phase code, apply the repo skills `feature` and `vitest` alongside `tdd`. `api-security-review` stays static and read-only.
- **Parallel lanes.** Tickets delivered at once in several worktrees share the machine and the local Backend. Run a lane's final verify gate while no other lane runs tests (the `tests` step times out under load), and space browser checks and real-API scripts between lanes; a `429` from `/auth/login` or `/auth/refresh` means wait and retry.

## Phase additions

| Phase | Addition |
| --- | --- |
| spec | [TICKETS.md](TICKETS.md): key → file, ACs, mode, traceability criteria per AC. Set the ticket's status to `in-progress` in the working tree. |
| plan / G1 | Branch `<prefix>/<KEY>` from `origin/dev` (prefix by ticket kind, [TICKETS.md](TICKETS.md)). The plan's file list always names `traceability.md`. An AC that reads errors outside `useApiErrors` or touches Generated API types → read the import boundaries in `eslint.config.ts` before naming files. G1 also shows the traceability rows to update or propose, the browser-check matrix and the [test data](VERIFY.md#test-data-at-g1) the checks need. |
| code | Mutation errors are declared on the query/mutation, views only display ([ADR 0006](../../../docs/canonical/adr/0006-declarative-error-display.md)). Every new string in both `vi.json` and `en.json`. Tests sit next to the source as `*.spec.ts`; no snapshots; written to pass review the first time ([Tests](#tests)). |
| test-real | Local Backend only: [VERIFY.md](VERIFY.md) → *Real API*. |
| verify | [VERIFY.md](VERIFY.md): change-group check set, browser check, traceability rows. |
| review | The `code-review` result becomes the PR body line `- [x] Code review: <result>`. |
| G2, ship, publish | [SHIP.md](SHIP.md). |

## Tests

Write tests so spec review has nothing to add:

- **One test per AC branch.** Success, validation and error each get a test that asserts what the user sees; an assertion like `> 0` or a bare truthy check proves nothing. Keep the AC ↔ test table in step with the tests.
- **Locate like a user.** Role and accessible name, chosen after reading the accessibility tree (a Playwright snapshot), never an internal selector. A confirm runs through the real `useConfirm` dialog: click inside `[role="dialog"]`, as `src/modules/products/ProductEditView.spec.ts` does.
- **A test already green on `HEAD`** proves the fix only by going red when you revert the part it guards; do that instead of red-first.
- **Fixtures** build DTOs through the mapper's exports: lint bans Generated API imports in tests.
- **Web Storage in E2E** is read key by key, `Object.keys(store).map((key) => store.getItem(key))`, as `e2e/Auth.spec.ts` does: spreading a `Storage` fails lint (`no-misused-spread`).

## Done when

- Every AC is proven by a test or a browser check run in this delivery, and the ticket's `Tiêu chí hoàn tất` boxes are ticked only for checks that passed.
- The ticket file, `docs/canonical/testing/traceability.md` and the PR body hold the result; the ticket's `.delivery/` files, its ticket retro and its retro note are in the same PR, with no secret in them.
- The tracked state ends in `publish` after the PR is opened or updated; CI monitoring and merging are not part of this overlay.
- When changing a skill under `.agents/skills/`, update its selected mirrors and manually verify that every mirrored file matches the source.
