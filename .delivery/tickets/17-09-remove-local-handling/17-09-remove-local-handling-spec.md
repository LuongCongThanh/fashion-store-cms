<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-09-remove-local-handling: Remove `errorHandling: 'local'` — Spec

|  |  |
| --- | --- |
| Ticket | [17-09](../../../docs/supporting/plan/tasks/done/17-declarative-error-handling/issues/09-remove-local-handling.md) |
| Linked docs | [Spec Ticket 17](../../../docs/supporting/plan/tasks/done/17-declarative-error-handling/spec.md) / [ADR 0006](../../../docs/canonical/adr/0006-declarative-error-display.md) |
| API contract | — (không đổi, không gọi endpoint mới) |
| External status | — |

## 1. What the ticket does

Issue cuối của Ticket 17: bỏ lối thoát `errorHandling: 'local'` để mọi lỗi mutation đi qua error policy, thêm ESLint để view và composable không tự hiển thị lỗi, rồi đóng ADR 0006 và Ticket 17. Không đổi API, chuỗi hay giao diện.

`src/` trước khi sửa: không mutation nào khai `errorHandling`; còn kiểu, nhánh policy và hai test dùng nó. Không `*.vue` nào dùng `isApiError`; không view hay composable nào gọi `useNotify().error`. **Còn lệch ADR 0006:** `InventoryListView.vue` `try/catch` quanh `mutateAsync` (Q5, sửa ở đây).

Ngoài phạm vi: `isApiError` trong `lib/composables/` (user quyết 2026-12-23), `useAuth`, `lib/queries/`, `error instanceof ApiError`.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Không còn mutation khai `errorHandling`; bỏ kiểu và nhánh `local` trong policy | local | — | Xoá kiểu, nhánh, comment; sửa hai test và `api-errors.md` | `app/providers`; CMS-ERROR-01.a | — |
| AC02 | Xoá `shared/form/applyApiErrorToForm.ts` | fixed on base (`1b96ca5`) | — | Đã xong ở PR #206 | — | — |
| AC03 | ESLint chặn `isApiError` trong `*.vue`, và `useNotify().error` trong `*.vue` và `lib/composables/` | local | — | Hai block `no-restricted-syntax` mới, giữ luật `../` cũ | `eslint.config.ts`; CMS-ERROR-01.a | — |
| AC04 | ADR 0006 `implementation: full`; chuyển Ticket 17 sang `done/` | local | — | Sửa ADR, chuyển thư mục, cập nhật plan README lúc publish | Docs; Tồn kho (Q5) | — |

To code: AC01, AC03, AC04. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| — | Không đổi | — | — |

New errors to handle: none.

## 4. Screens / modules

- `app/providers`: `handle()` luôn gắn thao tác, gắn cách hiển thị, và chỉ `toast` mới gọi notifier.
- Tồn kho (`/inventory`, Q5): điều chỉnh tồn thành công thì đóng dialog; lỗi thì một toast, dialog và dữ liệu nhập còn nguyên (như hiện nay).

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC03 | Chặn bằng rule nào? | `no-restricted-imports` / `no-restricted-syntax` | Chỉ `no-restricted-syntax`: không đụng bảng `BOUNDARIES` | `no-restricted-syntax`, dùng chung hằng selector `../` | Ticket cho cả hai rule; flat config thay, không gộp | no |
| Q2 | AC03 | `useNotify()` gán vào biến tên khác thì sao? | Chỉ bắt tên `notify` / bắt mọi `.error()` | Bắt mọi lời gọi `.error()` trừ `console`, destructure, tham chiếu | Theo đề xuất; thêm `vue/no-restricted-syntax` cho template | Probe trên mẫu vi phạm; 0 lỗi trên 341 file `src/` | no |
| Q3 | AC03 | Test trong `lib/composables/` có bị chặn? | Có / không | Không: spec cần assert `notifier.error` | Bỏ qua `*.spec.ts` | default: ticket chặn hiển thị lỗi, không chặn assert | no |
| Q4 | AC04 | `full` không có trong bộ giá trị `implementation` | `full` / `done` | `done`, đúng nghĩa ticket muốn | Ghi `implementation: done` | `docs/agents/docs-structure.md` (`done`, `partial`, `not-started`) | no |
| Q5 | AC04 | `InventoryListView` còn `try/catch` + `mutateAsync`, trái ADR 0006 | Sửa ở đây / để ADR `partial` / ghi ngoại lệ | Sửa ở đây: vài dòng, ADR `done` mới đúng với source | Sửa trong 17-09: mutate(..., { onSuccess }) và test TC-INV-001; ADR 0006 ghi done lúc publish | user, 2026-12-24 | no |
| Q6 | AC01, AC03 | Criterion nào? | CMS-ERROR-01.a / dòng mới | CMS-ERROR-01.a: ownership hiển thị lỗi; không thêm ID | Dùng CMS-ERROR-01.a; `PASS` khi đọc và chạy đủ bằng chứng | `traceability.md`: chỉ theo dõi hành vi CMS | no |
| Q7 | AC03, AC04 | Có cần test E2E? | Không áp dụng / thêm E2E | Không áp dụng: hai AC không đổi luồng nào | Không áp dụng, ghi lý do ở ô E2E; không tính là bằng chứng E2E | default: ma trận tầng test (E2E khi AC đổi luồng) | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/app/providers/vueQuery.d.ts`; `src/app/providers/queryClient.ts`; `src/app/providers/queryClient.spec.ts`; `src/app/runtime.spec.ts`; `docs/canonical/conventions/api-errors.md`; `docs/canonical/testing/traceability.md` | Bỏ `errorHandling` khỏi `mutationMeta`, bỏ nhánh `return` sớm; bỏ câu "cách cũ" ở bảng §O.4 | `TC-ERR-001` (thay ca `local` cũ); `TC-ERR-002` (thay ca `local` của runtime) | Chạy lại 5 spec đã dẫn ở CMS-ERROR-01.a | — | — |
| AC03 | `eslint.config.ts`; `eslint.config.spec.ts`; `docs/canonical/conventions/module-boundaries.md` | Block `src/**/*.vue` và block `src/modules/*/lib/composables/**/*.ts`; mỗi block kê lại selector `../` | `TC-LINT-001` đến `TC-LINT-004` | Không áp dụng: luật lint, không đổi luồng nào (Q7) | — | — |
| AC04 | `docs/canonical/adr/0006-declarative-error-display.md`; `docs/supporting/plan/README.md`; `docs/supporting/plan/tasks/done/17-declarative-error-handling/` (chuyển từ `todo/`: `01-core-policy.md 02-auth.md 03-accounts.md 04-categories.md 05-colors-sizes.md 06-vouchers-settings.md 07-products.md 08-dashboard.md review-pr-186.md spec.md`); `src/modules/inventory/InventoryListView.vue`, `src/modules/inventory/InventoryListView.spec.ts` | Sửa đóng lúc publish; Q5: `mutate(..., { onSuccess })` thay `try/catch` | `TC-INV-001`; `docs:check` | Không áp dụng: tài liệu và viết lại giữ nguyên luồng (Q7) | — | — |

Test cases:

- `TC-ERR-001`: mutation khai `errorHandling: 'local'` vẫn toast. `@ts-expect-error` chứng minh kiểu đã bỏ. Đỏ trên HEAD.
- `TC-ERR-002`: mutation lỗi 500 qua runtime toast đúng một lần; lỗi khai báo `field` không toast.
- `TC-LINT-001`: `isApiError` trong `*.vue` đỏ (import, import đổi tên, namespace).
- `TC-LINT-002`: `useNotify().error` đỏ trong view, layout, template và `lib/composables/`.
- `TC-LINT-003`: vẫn xanh với `notify.success`, `console.error`, `mutation.error`, `isApiError` trong `useAuth.ts`, `notifier.error` trong spec và `app/runtime.ts`.
- `TC-LINT-004`: `import('../…')` vẫn đỏ trong `*.vue` và `lib/composables/`.
- `TC-INV-001`: `POST` điều chỉnh tồn lỗi 500: một toast, dialog mở, dữ liệu nhập còn. Xanh sẵn trên HEAD: chứng minh bằng cách đổi `onSuccess` cho đỏ. Test lưu thành công có sẵn assert thêm dialog đóng.

Strings / locale keys: none. Loading / error / empty: không đổi. Shared-environment writes: none.

Shared files needing G1 approval:

| File | Reason and scope |
| --- | --- |
| `src/app/providers/queryClient.ts` | Xoá nhánh chết. Consumer: `app/runtime.ts` (mọi test qua `renderFeature`) |
| `src/app/providers/vueQuery.d.ts` | Thu hẹp kiểu `meta` toàn app; `npm run typecheck` kiểm mọi mutation |
| `src/app/runtime.spec.ts` | Bỏ ca `local`, không còn hành vi đó |
| `docs/canonical/testing/traceability.md` | CMS-ERROR-01.a: thêm test, bỏ phần "Thiếu" |

Browser check: AC01, AC03 không đổi gì người dùng thấy. Q5: `/inventory` gọi pending API chưa có trên Backend, nên component test thay browser check.

Verification: lint, typecheck, `npm test`, `format:check`, build, `docs:check`, `git-policy:test`; E2E `e2e/ColorAndSize.spec.ts`, `e2e/Vouchers.spec.ts`, `e2e/StoreSettings.spec.ts`, `e2e/ProductEditor.spec.ts`, `e2e/Dashboard.spec.ts`. Test data: none.
