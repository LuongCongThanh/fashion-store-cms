<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-05-colors-sizes: Colors and sizes error display migration — Spec

|  |  |
| --- | --- |
| Ticket | [17-05-colors-sizes](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/05-colors-sizes.md) |
| Linked docs | Parent spec (SHA-256 `e11c9ff5`) / ADR 0006 (SHA-256 `70e6b017`) |
| API contract | [OpenAPI v0.14.1](https://github.com/LuongCongThanh/be-demo/releases/download/openapi-v0.14.1/openapi.json), `^/api/v1/admin/(colors|sizes)(/\{id\})?$` (4 paths, 7 schemas) |
| External status | Backend contract available; no contract change requested |

## 1. What the ticket does

Color và Size dùng chung mutation lưu cho thao tác tạo và sửa. Khi POST bị từ chối vì code trùng (409), mutation khai báo lỗi vào field `code`; PATCH không có 409 trong Contract nên lỗi của nó giữ cách xử lý mặc định. Hai editor đọc lỗi qua `useApiErrors` và bỏ `try/catch` cục bộ; không đổi API hay giao diện.

Ngoài phạm vi: thay đổi Backend, validation khác, luồng ẩn Color/Size, layout hoặc thông báo thành công.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Màu: `409 → field code (colors.codeTaken)` | local | POST trả 409 khi Color code đã tồn tại | Khai báo lỗi 409 cho create mutation và hiển thị trên field `code` | Color create/edit; CMS-ERROR-01.a | — |
| AC02 | Size: `409 → field code (sizes.codeTaken)` | local | POST trả 409 khi Size code đã tồn tại | Khai báo lỗi 409 cho create mutation và hiển thị trên field `code` | Size create/edit; CMS-ERROR-01.a | — |
| AC03 | Bỏ `try/catch` trong `useColorEditor`, `useSizeEditor` | local | — | Dùng `useApiErrors`; các lỗi không khai báo theo default policy | Color và Size editors; CMS-ERROR-01.a | — |

To code: AC01–AC03. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /api/v1/admin/colors` | Existing; no change | 409: Color code already exists; response remains `ErrorResponseDto` | AC01 |
| `PATCH /api/v1/admin/colors/{id}` | Existing; no change | Contract does not define 409; request and response unchanged | AC01 |
| `POST /api/v1/admin/sizes` | Existing; no change | 409: Size code already exists; response remains `ErrorResponseDto` | AC02 |
| `PATCH /api/v1/admin/sizes/{id}` | Existing; no change | Contract does not define 409; request and response unchanged | AC02 |

New errors to handle: HTTP 409 — duplicate Color or Size code on POST — show the localized field error; other errors use the default policy.

## 4. Screens / modules

- Color create/edit: successful save still resets the form and returns to `/colors`; POST 409 appears on `code`; the query and not-found states are unchanged.
- Size create/edit: successful save still resets the form and returns to `/sizes`; POST 409 appears on `code`; the query and not-found states are unchanged.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01, AC02 | Does 409 mapping apply to PATCH too? | POST only / POST and PATCH | Map duplicate-code 409 on POST only; PATCH keeps default handling | Map duplicate-code 409 on POST only; PATCH keeps default toast because the contract defines no PATCH 409. | User confirmed 2026-12-20; OpenAPI v0.14.1; ADR 0006 | no |
| Q2 | AC01, AC02 | Which OpenAPI version is the baseline? | Configured v0.14.1 / wait for another version | Use configured v0.14.1 scoped to admin Color and Size paths | Use the configured OpenAPI v0.14.1 scoped to admin colors and sizes. | User confirmed 2026-12-20; delivery.config.json; OpenAPI v0.14.1 | no |
| Q3 | AC01–AC03 | Which test seams prove the behavior? | Component specs plus route-mock E2E / other | Keep component coverage and add E2E for each create error flow | Keep component tests and add route-mocked E2E for each create error flow. | User confirmed 2026-12-20; dt check-ac-trace requires E2E for AC01–AC03 | no |
| Q4 | AC01–AC03 | Update ADR 0006 implementation status now? | Now (respec) / last Ticket 17 issue | Defer to the last Ticket 17 issue | Leave ADR 0006 status unchanged; update it once when Ticket 17 closes. | User at G2, 2026-12-21 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/colors/lib/queries/useColorMutations.ts`; `src/modules/colors/lib/composables/useColorEditor.ts`; `src/modules/colors/ColorEditView.spec.ts`; `e2e/ColorAndSize.spec.ts` | Declare create-only 409 metadata; read field errors through `useApiErrors` | POST 409 maps `colors.codeTaken` to `code`; POST 500 and PATCH 409 use one default toast | `TC-COL-001: duplicate Color code appears on the code field` | — | — |
| AC02 | `src/modules/sizes/lib/queries/useSizeMutations.ts`; `src/modules/sizes/lib/composables/useSizeEditor.ts`; `src/modules/sizes/SizeEditView.spec.ts`; `e2e/ColorAndSize.spec.ts` | Declare create-only 409 metadata; read field errors through `useApiErrors` | POST 409 maps `sizes.codeTaken` to `code`; POST 500 and PATCH 409 use one default toast | `TC-SIZ-001: duplicate Size code appears on the code field` | — | — |
| AC03 | Both editor composables and component specs; `e2e/ColorAndSize.spec.ts` | Remove local API-error catches while preserving validation and success navigation | Both editors show mapped 409 field errors and exactly one default toast for unconfigured errors | `TC-COL-001`, `TC-SIZ-001` | — | — |

Strings / locale keys: reuse `colors.codeTaken` and `sizes.codeTaken` in `vi.json` and `en.json`. Loading / error / empty: query states unchanged; mutation field errors come from `useApiErrors`; unconfigured errors remain default toasts. Shared-environment writes: none.

Shared files needing G1 approval:

| File | Reason and scope |
| --- | --- |
| `docs/canonical/testing/traceability.md` | Update the existing `CMS-ERROR-01.a` evidence for these Color and Size cases after the tests pass; keep the criterion ID and wording unchanged. No runtime consumers or behavior change. |

Pre-change screen probe (HEAD): route-mocked ADMIN access to both create forms; all form controls had accessible names and keyboard Tab reached `Lưu`. No pre-existing issue relevant to this ticket was observed; no fix or suppression is proposed.

Post-change browser matrix: route-mocked ADMIN access to both forms; cover `vi` and `en`, light and dark, keyboard submission, and the accessible `code` field error. Permission behavior is unchanged, so no denied-role case is added. Real API is not needed in lite mode because all ACs are local; the local Backend was unavailable during planning and no shared-environment writes are planned.

Verification: focused Color and Size component specs, `e2e/ColorAndSize.spec.ts`, and the repository verify gate for the resulting code change group. No visual baseline or new UI layout is in scope.
