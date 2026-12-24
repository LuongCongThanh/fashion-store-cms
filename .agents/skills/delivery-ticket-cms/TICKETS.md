# Tickets: key, ACs, lifecycle

The repo's tracker rules are [docs/agents/issue-tracker.md](../../../docs/agents/issue-tracker.md); this file maps them onto the shared skill's phases.

## Resolve the key

| User names | Ticket file | `<KEY>` (used for `dt` and every `.delivery/` folder) | Source entries (`state.sources`, type `markdown`) |
| --- | --- | --- | --- |
| `NN` | `docs/supporting/plan/tasks/todo/NN-<slug>.md` | `NN-<slug>` | that file |
| `NN-II` | `docs/supporting/plan/tasks/todo/NN-<slug>/issues/II-<issue-slug>.md` | `NN-II-<issue-slug>` | the issue file and the folder's `spec.md` |

Create the state before `save-snapshot`, and give every source entry a `ref` (its path): `check-scope` counts a source without `ref`, the ticket file included, as a file outside the plan.

A slug key already given (`18-delivery-ticket-overlay`) is used as is. `git.keyPattern` (`\d+`) matches its leading number, so commits are still found by that number.

No match under `todo/` → the ticket is closed or misnumbered: ask the user. Status `needs-triage`, `needs-info` or `ready-for-human`, or an open `blocked-by` / `Blocked by:` / `Cross-repo blocked by:` → *needs user* before phase spec goes on.

## ACs, gates and mode

- **ACs** (spec section 2): each checklist item of `**Phạm vi.**` (one-file ticket) or `**What to build:**` / `## Công việc` (issue), one AC per item, its wording kept. Items already ticked are done work: list them, prove nothing new for them.
- **`Tiêu chí hoàn tất`** is not an AC. Its commands and its browser check form the verify gate ([VERIFY.md](VERIFY.md)).
- **Ngoài phạm vi** goes to spec section 1 as out of scope.
- **Mode:** lite when the shared skill's lite conditions hold and the ticket adds no module and changes no API Contract. Otherwise full.
- **Named screens still exist.** Before the plan, check that each screen, route or view the ticket names is still in `src/`: one merged since the ticket was written may have removed it. An AC with nothing left to change → say so in spec section 1 and ask at G1.
- **Route permissions on a `pending-api` screen.** Compare the route's `meta.permission` with the permissions `e2e/MockApi.ts` grants. A permission the Backend never grants (a `PendingPermission`) keeps the E2E test off the screen: ask at G1 how the test gets in.
- **Traceability:** for each AC, find its criteria in [traceability.md](../../../docs/canonical/testing/traceability.md) (`CMS-<AREA>-NN.x`) and write them in the AC row. An AC with no criterion → propose a new row (next free number in that area, status `Not assessed`) at G1; add it only when the user approves. Never invent an ID outside G1.

## Branch

`<prefix>/<KEY>` (`feature/17-03-auth-error-policy`), matching `git.branchPattern`. Prefix by the ticket's kind: UI or logic → `feature/`, bug → `fix/`, refactor or tooling → `chore/`, docs only → `docs/`.

## Edits to the ticket file

All of them ship in the ticket's own PR ([SHIP.md](SHIP.md)).

| When | One-file ticket | Issue of a folder ticket |
| --- | --- | --- |
| spec | frontmatter `status: in-progress` | `Status: in-progress`; the folder `spec.md` too while it says `todo` |
| verify, before the final gate ([VERIFY.md](VERIFY.md#check-set-by-change-group)) | a dated entry under `## Comments` (create it at the end when missing): commands actually run and their result, browser check, traceability rows changed | the same, in the issue file |
| publish | `pr: <number>`, `status: done`, `## Kết quả` (what changed, PR, what was not verified) | `Status: done`; folder `spec.md` frontmatter `pr:` |
| publish, last open issue | - | `git mv` the folder from `todo/` to `done/`, fix links to it, move its row in `docs/supporting/plan/README.md` |

A one-file ticket closed as done also moves from `todo/` to `done/` with `git mv`, with its row in the plan README. Status words are only those of issue-tracker.md (`done`, never `completed`).
