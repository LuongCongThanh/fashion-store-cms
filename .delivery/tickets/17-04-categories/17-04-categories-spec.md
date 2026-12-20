# 17-04-categories: categories error display migration — Spec

|  |  |
| --- | --- |
| Ticket | [04 — categories](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/04-categories.md) |
| Linked docs | Parent spec (SHA-256 `e11c9ff5`) / ADR 0006 (SHA-256 `70e6b017`) |
| API contract | OpenAPI v0.14.1, `^/api/v1/admin/categories(/\{id\})?$` (2 paths, 6 schemas) |
| External status | Backend contract available; no contract change requested |

## 1. What the ticket does

The Categories module will use declarative mutation error display instead of catching API errors in `useCategoryEditor`. A duplicate name on category creation appears on the name field, and a blocked delete appears as the `deleteBlocked` state. The API contract also defines PATCH 409 as a concurrent-edit conflict, so that operation keeps the default toast rather than being mislabeled as a duplicate name.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Save 409 → field `name` (`categories.nameTaken`) [proposed traceability: CMS-CAT-03.a] | local | POST returns 409 for a duplicate category name | Declare the create mutation's field error; leave PATCH concurrency conflicts on the default toast | Category create / edit | — |
| AC02 | Delete 409 → state `deleteBlocked` [proposed traceability: CMS-CAT-03.b] | local | DELETE returns 409 when child categories or products remain | Declare the delete mutation's state error | Category list | — |
| AC03 | Remove `try/catch` from `useCategoryEditor` [proposed traceability: CMS-CAT-03.c] | local | Return the API error response | Let mutation metadata and the existing API error composable determine display | Category create / edit | — |

To code: AC01–AC03. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /api/v1/admin/categories` | Existing | No contract change; 409 means category name already exists (`ErrorResponseDto`) | AC01, AC03 |
| `PATCH /api/v1/admin/categories/{id}` | Existing | No contract change; 409 means concurrent content change (`ErrorResponseDto`) | AC01, AC03 |
| `DELETE /api/v1/admin/categories/{id}` | Existing | No contract change; 409 means child categories or products remain (`ErrorResponseDto`) | AC02 |

New errors to handle: POST 409 → field `name` with `categories.nameTaken`; DELETE 409 → state `deleteBlocked`; PATCH 409 stays on the default toast. `ErrorResponseDto.code` has no category-specific code, so the implementation must not infer the error kind from the response message.

## 4. Screens / modules

- `src/modules/categories/CategoryCreateView.vue`: host the create form; error fields are displayed by `CategoryForm`.
- `src/modules/categories/CategoryEditView.vue`: host the edit form and the delete action/blocked alert; remove local error-catching from the shared editor flow.
- `src/modules/categories/CategoryListView.vue`: hosts the category tree and nested create/edit slideover; no direct delete action.
- No routes, layouts, or unrelated Category tree behavior change.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Does the field mapping apply to PATCH 409 too? | POST only / POST and PATCH / wait for Backend code | Map POST duplicate-name 409 only; preserve PATCH conflict toast | POST 409 maps to field name; PATCH 409 uses the default toast | User, 2026-12-20; OpenAPI v0.14.1 describes PATCH 409 as a concurrent-edit conflict | no |
| Q2 | AC01–AC03 | Which contract version is the baseline? | Accept configured v0.14.1 / wait for another version | Accept the configured, scoped OpenAPI contract | Accept OpenAPI v0.14.1 scoped to admin collection and item paths | User, 2026-12-20; delivery.config.json | no |
| Q3 | AC01–AC03 | Which public seams prove the behavior? | Component views plus route-mock E2E / other | Component tests for create, edit and list plus `CategoryTree.spec.ts` | Use category component tests and route-mock e2e/CategoryTree.spec.ts | User, 2026-12-20; TDD test seam confirmation | no |
| Q4 | AC02 | Component seam for DELETE 409 | CategoryEditView / list integration | Use CategoryEditView.spec.ts; the delete action and blocked alert live there | CategoryEditView.spec.ts | User, 2026-12-20; G1 source inspection | no |
| Q5 | AC02 | Alert lacks announcement | role=alert / defer | Add role=alert and assert it | Fix CategoryEditView.vue | User, 2026-12-20; component probe | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

Implementation for AC01–AC03: `src/modules/categories/lib/queries/useCategoryMutations.ts`, `src/modules/categories/lib/composables/useCategoryEditor.ts`; AC02 also changes `src/modules/categories/CategoryEditView.vue` for the alert role. Export the generated `CategoryResponseDto` from `category.mapper.ts` so CategoryEditView HTTP fixtures can use the contract type. Tests: `src/modules/categories/CategoryCreateView.spec.ts` (new), `src/modules/categories/CategoryEditView.spec.ts`, `e2e/CategoryTree.spec.ts`. Shared test-evidence file: `docs/canonical/testing/traceability.md`.

| AC | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- |
| AC01 | POST 409 → accessible `name` error; PATCH 409 → default toast | `CategoryCreateView.spec.ts`: “POST 409 displays categories.nameTaken on the name field and associates the message with the input”; `CategoryEditView.spec.ts`: “PATCH 409 displays the default toast once and does not mark the name field invalid” | `e2e/CategoryTree.spec.ts`: TC-CAT-001 create duplicate; TC-CAT-002 edit conflict; TC-CAT-005 keyboard form and slideover behavior | — | — |
| AC02 | DELETE 409 → `deleteBlocked` / `categories.notEmpty`; announce the async error | `CategoryEditView.vue` adds `role=\"alert\"`; `CategoryEditView.spec.ts`: “DELETE 409 with remaining child categories or products shows deleteBlocked using categories.notEmpty” | `e2e/CategoryTree.spec.ts`: TC-CAT-003 blocked delete using keyboard | — | — |
| AC03 | Remove local catch; metadata and `useApiErrors` drive display | `CategoryEditView.spec.ts`: “A generic 500 while saving is reported once through the default toast” | `e2e/CategoryTree.spec.ts`: TC-CAT-004 asserts one visible toast in its semantic list item with title and description; no invalid name field | — | — |

| Slice | ACs | Files / tests | Depends on |
| --- | --- | --- | --- |
| S1 | AC01–AC03 | Implementation files and DTO type export above; the three test files above; traceability | — |

Browser: Chromium route-mock at 375/1280px; assert field association, toasts, keyboard flows and alert announcement. No layout change/mockup. Locale keys exist. Baseline: components 14/14, CategoryTree 4/4; save/delete errors are not covered. Local UI needs Backend credentials; new evidence uses route mocks only, with no writes. Traceability has no runtime consumers; preserve its rows. No axe package. The pre-existing alert announcement gap is approved for a `role=\"alert\"` fix.

Verification preview passed for `e2e/CategoryTree.spec.ts`. Final gate: `npm run lint`, `npm run typecheck`, `npm test`, `npx playwright test --reporter=list,json e2e/CategoryTree.spec.ts`, i18n-key check, `npm run docs:check`, `npm run agents:check`, `npm run git-policy:test`, `npm run format:check`, `npm run build`, scope and AC trace. No contract-diff: Generated API is unchanged.

## 7. Source change history

Only when a source changed after phase 1 (respec). Section 2 is always the latest.

| Date | Source (old → new version) | AC | Kind (added / changed / removed / wording) | Change (quote) | Impact (slice, file, test) | Found in phase |
| --- | --- | --- | --- | --- | --- | --- |
