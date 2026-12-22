<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-06-vouchers-settings: Vouchers and store settings error display migration — Spec

|  |  |
| --- | --- |
| Ticket | [17-06-vouchers-settings](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/06-vouchers-settings.md) |
| Linked docs | Parent spec (SHA-256 `f23636f3`) / ADR 0006 (SHA-256 `70e6b017`) |
| API contract | [OpenAPI v0.14.1](https://github.com/LuongCongThanh/be-demo/releases/download/openapi-v0.14.1/openapi.json), `^/api/v1/admin/vouchers(/\{id\})?$` (2 paths, 8 schemas) |
| External status | Voucher contract available; Store settings is a `pending-api` screen (`PUT /settings/store` is not in the contract) |

## 1. What the ticket does

Voucher dùng chung một mutation lưu cho tạo và sửa. Khi POST bị từ chối vì mã trùng (409), mutation khai báo lỗi vào field `code`; PATCH 409 trong Contract là "Field locked after first use" nên giữ mặc định (toast), và xoá Voucher cũng dùng mặc định. Cài đặt cửa hàng không khai báo gì: mọi lỗi lưu đều toast theo default policy. Hai editor bỏ `try/catch` và `applyApiErrorToForm`; Voucher đọc lỗi field qua `useApiErrors`. Không đổi API hay giao diện.

Ngoài phạm vi: thay đổi Backend, nối API thật cho Cài đặt cửa hàng, xoá `applyApiErrorToForm` (Sản phẩm vẫn dùng, issue 07), xoá `errorHandling: 'local'` khỏi lõi (issue 09).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Voucher: `409 → field code (vouchers.codeTaken)` chỉ khi tạo mới; xoá dùng mặc định | local | POST trả 409 khi mã Voucher đã tồn tại | Khai báo 409 cho mutation tạo, hiển thị trên field `code`; PATCH và DELETE theo default policy | Voucher create/edit; CMS-ERROR-01.a | — |
| AC02 | Cài đặt cửa hàng: mặc định (mọi lỗi toast) | local | — (`pending-api`) | Bỏ `errorHandling: 'local'`; mọi lỗi lưu là một toast mặc định | Store settings; CMS-ERROR-01.a | — |
| AC03 | Bỏ `try/catch` trong `useVoucherEditor`, `useStoreSettingsEditor` | local | — | Dùng `mutate` + `onSuccess`; validation và điều hướng sau khi lưu giữ nguyên | Voucher và Store settings editors; CMS-ERROR-01.a | — |

To code: AC01–AC03. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /api/v1/admin/vouchers` | Existing; no change | 409: Code already exists; response remains `ErrorResponseDto` | AC01 |
| `PATCH /api/v1/admin/vouchers/{id}` | Existing; no change | 409: Field locked after first use → default toast | AC01 |
| `DELETE /api/v1/admin/vouchers/{id}` | Existing; no change | 409: Already used → default toast | AC01 |
| `PUT /settings/store` | `pending-api`, not in the contract | Unchanged; every error → default toast | AC02 |

New errors to handle: HTTP 409 on Voucher POST — show the localized field error on `code`; every other error uses the default policy (one toast).

## 4. Screens / modules

- Voucher create/edit: successful save still resets the form, shows `common.saved` and returns to `/vouchers`; POST 409 appears on `code`; delete still asks for confirmation and returns to `/vouchers`.
- Store settings: successful save still resets the form and shows `common.saved`; a failed save shows one toast and keeps the edits.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | How to limit the 409 mapping to create? | Two mutations / rule per operation | Dynamic `meta.errors` set only when no id, as Color and Size | Dynamic `meta.errors` only without an id; PATCH and DELETE 409 keep the default toast. | default: sibling answer 17-05 Q1; OpenAPI v0.14.1 | no |
| Q2 | AC01–AC03 | Which OpenAPI version is the baseline? | Configured v0.14.1 / other | Configured v0.14.1 scoped to admin vouchers | Use configured OpenAPI v0.14.1 scoped to admin vouchers. | default: sibling answer 17-05 Q2; delivery.config.json | no |
| Q3 | AC02, AC03 | A 422 with `fields` on save: map to fields or toast? | Keep `applyApiErrorToForm` / default toast | Default toast; the ADR default covers 400/422 with `fields` | Drop `applyApiErrorToForm` here; 422 with `fields` is one default toast. | default: ADR 0006 and errorPolicy.ts (§O.4) | no |
| Q4 | AC01–AC03 | How do E2E tests reach screens whose permission mock ADMIN lacks? | Per-spec `/me` override / change `MockApi.ts` | Per-spec `/me` override; keep `MockApi.ts` unchanged | Each E2E spec overrides /me with the permissions it needs; MockApi.ts stays unchanged. | User at G1, 2026-12-22; precedent OrderDetail spec Q6 | no |
| Q5 | AC01–AC03 | Update ADR 0006 implementation status now? | Now / last Ticket 17 issue | Defer to the last Ticket 17 issue | Leave ADR 0006 status unchanged; update it once when Ticket 17 closes. | default: sibling answer 17-05 Q4 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/vouchers/lib/queries/useVouchersQuery.ts`; `src/modules/vouchers/lib/composables/useVoucherEditor.ts`; `src/modules/vouchers/VoucherCreateView.spec.ts`; `src/modules/vouchers/VoucherEditView.spec.ts`; `e2e/Vouchers.spec.ts` | Create-only 409 `meta.errors`; drop `errorHandling: 'local'` on save and delete; field errors via `useApiErrors` | POST 409 maps `vouchers.codeTaken` to `code` without a toast; POST 500, PATCH 409 and DELETE 409 show one default toast | `TC-VOU-001: duplicate Voucher code appears on the code field` | — | — |
| AC02 | `src/modules/settings/lib/api/settings.pending-api.ts`; `src/modules/settings/StoreSettingsView.spec.ts`; `e2e/StoreSettings.spec.ts` | Drop `errorHandling: 'local'` on the save mutation | 422 with `fields` and 500 each show one default toast and no field error | `TC-SET-001: a failed Store settings save shows one toast` | — | — |
| AC03 | `src/modules/vouchers/lib/composables/useVoucherEditor.ts`; `src/modules/settings/lib/composables/useStoreSettingsEditor.ts`; both view specs; both E2E specs | Replace `try/catch` + `mutateAsync` with `mutate` + `onSuccess`; keep validation, success toast and navigation | Create and confirmed delete return to `/vouchers`; validation sends no request (both); settings save shows `common.saved` and resets | `TC-VOU-001`, `TC-SET-001` | — | — |

Strings / locale keys: reuse `vouchers.codeTaken`, `errorContext.vouchers.*`, `errorContext.settings.saveStore` in `vi.json` and `en.json`; no new key. Loading / error / empty: query states unchanged; mutation errors come from the policy. Shared-environment writes: none.

Shared files needing G1 approval:

| File | Reason and scope |
| --- | --- |
| `docs/canonical/testing/traceability.md` | Add the Voucher and Store settings evidence to `CMS-ERROR-01.a` after the tests pass; ID and wording unchanged. No runtime consumers. |

Browser check (route-mocked, per-spec `/me`): Voucher create with a duplicate code and Store settings save failing, `vi` and `en`, light and dark, keyboard submission, accessible `code` field error. Real API: the local Backend can check the Voucher POST 409 if it runs; Store settings has no Backend endpoint.

Verification: focused Voucher and Store settings component specs, both new E2E specs, and the repository verify gate for the code change group.
