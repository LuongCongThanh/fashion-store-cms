<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-06-vouchers-settings: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [17-06-vouchers-settings](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/06-vouchers-settings.md) — 17-06 vouchers and store settings error display migration |
| Code | `feature/17-06-vouchers-settings` — commits: `git log --oneline --grep "17-06"` |
| Date | 2026-12-22 |
| Mode | lite |
| Results | unit 11/11 · e2e 2/2 · real API 0/0 (không cần) |

## 1. Summary

AC01–AC03 đều PASS, không AC nào bị chặn. POST Voucher trùng mã hiện lỗi trên field `code` (không toast); PATCH 409 ("Field locked after first use"), DELETE 409 và lỗi chưa khai báo hiện đúng một toast mặc định. Cài đặt cửa hàng không khai báo gì: 422 có `fields` và 500 đều là một toast, form giữ dữ liệu đang sửa. Hai editor không còn `try/catch` hay `applyApiErrorToForm`; lưu thành công vẫn báo `common.saved` (Voucher quay về `/vouchers`).

Thay đổi hành vi có chủ đích (spec Q3): 422 có `fields` khi lưu Voucher hoặc Cài đặt cửa hàng trước đây gắn vào field, nay là một toast theo default policy của ADR 0006.

Real API: no real API needed: lite mode và AC01–AC03 đều là hành vi local của UI (khai báo lỗi trên mutation, hiển thị qua `useApiErrors` hoặc toast); Cài đặt cửa hàng chưa có endpoint Backend. Không ghi dữ liệu lên môi trường nào.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Voucher: POST 409 → field `code` (`vouchers.codeTaken`); sửa và xoá dùng mặc định | `e2e/Vouchers.spec.ts` TC-VOU-001; `VoucherCreateView.spec.ts` (409 field, 500 toast); `VoucherEditView.spec.ts` (PATCH 409, DELETE 409 → toast, dialog xác nhận thật) | route-mock 409 | ✅ | `.delivery/evidence/17-06-vouchers-settings/e2e/AC01/` |
| AC02 | Cài đặt cửa hàng: mặc định (mọi lỗi toast) | `e2e/StoreSettings.spec.ts` TC-SET-001; `StoreSettingsView.spec.ts` (422 có `fields`, 500 → 1 toast) | route-mock 422 / 500 | ✅ | `.delivery/evidence/17-06-vouchers-settings/e2e/AC02/` |
| AC03 | Bỏ `try/catch` trong `useVoucherEditor`, `useStoreSettingsEditor` | `VoucherCreateView.spec.ts` (thành công → list, validation không gửi POST); `VoucherEditView.spec.ts` (xoá đã xác nhận → list); `StoreSettingsView.spec.ts` (lưu thành công → `common.saved` và reset, validation không gửi PUT) | mock HTTP | ✅ | `.delivery/evidence/17-06-vouchers-settings/e2e/AC03/` |

Evidence index: `.delivery/evidence/17-06-vouchers-settings/INDEX.md`. Look first: `src/modules/vouchers/lib/queries/useVouchersQuery.ts` (rule 409 chỉ khi tạo) và `StoreSettingsView.spec.ts` (422 có `fields` nay là toast).

### Verification

- Gate: `.delivery/17-06-vouchers-settings/logs/gate/verify/summary.md` — GATE GREEN (lint, typecheck, tests, e2e, i18n, docs:check, scope, ac-trace, build, format, git-policy:test, test); `.delivery/17-06-vouchers-settings/verification.json`.
- Assertion: TC-VOU-001 kiểm text, accessible description của field `code`, 0 toast và body POST; TC-SET-001 kiểm đúng 1 toast có tiêu đề `errorContext.settings.saveStore`, không lộ thông điệp field, giữ giá trị đã sửa.
- Browser check (route-mock ADMIN, `/me` riêng theo Q4): Voucher create và Cài đặt cửa hàng × `vi`/`en` × sáng/tối, 8/8 — submit bằng Enter, field `code` có accessible description là lỗi, đúng 1 toast ở Cài đặt cửa hàng, mọi control có nhãn. Ảnh ở `.playwright-mcp/17-06-*.png` (không commit). Quyền không đổi nên không có denied role.
- Round review-r1: `.delivery/17-06-vouchers-settings/logs/gate/review-r1/summary.md` — GATE GREEN; verify chạy lại GREEN, `check-verification` OK, evidence 13/13 PASS.
- Đã thử bỏ `resetForm` sau khi lưu Cài đặt: test lưu thành công đỏ (rời trang bị chặn), rồi khôi phục.
- Không có skip hay exception được chấp nhận.

## 3. External requests

Không có.

## 4. Code review

Mode `parallel`: hai worker Explore (chỉ đọc) chạy song song; Standards đọc `logs/review-standards.diff`, Spec đọc `logs/review-spec.diff` và `logs/review-test-titles.txt`. Báo cáo: `logs/review-standards.md`, `logs/review-spec.md`. Một vòng sửa (review-r1). Kết quả: không vi phạm major ở code production; 4 finding test đã sửa.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | minor | `VoucherEditView.spec.ts:10` | `vi.mock(useConfirm)` bỏ qua dialog thật | runtime.md: HTTP là seam duy nhất | fixed: bấm "Xóa" trong dialog thật như `ProductEditView.spec.ts` |
| S2 | minor | `VoucherEditView.spec.ts` (factory) | Factory không gắn kiểu, `createdAt: 'x'` | runtime.md: factory hợp lệ | fixed ngày ISO; kiểu DTO reported (lint cấm import Generated API vào test) |
| S3 | minor | `VoucherCreateView.spec.ts` | Emit `update:modelValue`, assert `props('errors')` | runtime.md: assert theo hành vi | reported: theo test sẵn có của `VoucherEditView`; test 409 kiểm thêm text hiển thị, E2E kiểm accessible description |
| S4 | minor | `VoucherEditView.spec.ts:92` | Tên "used Voucher" nhưng `usedCount: 0` | Mysterious Name | fixed: đổi tên, cập nhật traceability |
| S5 | minor | `adr/0006…:51` | ADR ghi vouchers, settings "Chưa có" | strategy.md | reported: hoãn tới issue cuối của Ticket 17 (spec Q5) |
| S6 | minor | `traceability.md:99` | Tầng `U, C` nhưng có E2E (lệch từ trước) | traceability.md | reported: giữ nội dung criterion theo G1 |
| S7–S9 | smell | E2E specs | Khối `/me` và `toasts` lặp; submit bằng Enter | Duplicated Code; runtime.md | reported: cách override theo Q4; Enter là luồng bàn phím của browser check |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `VoucherEditView.spec.ts` | Thiếu test xoá thành công → `/vouchers`; confirm bị mock | §4 "delete still asks for confirmation and returns to `/vouchers`" | fixed: test mới qua dialog thật |
| P2 | missing | `StoreSettingsView.spec.ts:31` | Lưu thành công không kiểm `common.saved`, reset; thiếu test validation | §4 "resets the form and shows `common.saved`" | fixed: kiểm key, reset (rời trang không bị chặn), test validation không gửi PUT |
| P3 | possibly wrong | 3 view spec | "Bỏ `try/catch`" chỉ thấy qua diff | AC03 | reported: revert từng phần làm test đỏ (Spec reviewer xác nhận) |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | TC-VOU-001; POST 409 field, POST 500, PATCH 409, DELETE 409 | yes | text + accessible description + 0 toast; notifier đếm 1 |
| AC02 | TC-SET-001; 422 có `fields`, 500 | yes | 1 toast, không field error, giữ edits; đỏ trên HEAD |
| AC03 | tạo và xoá → list; validation (Voucher, Cài đặt) không gửi request; lưu Cài đặt → `common.saved` + reset | yes | quan sát router, notifier, HTTP history |

### 4.4 Scope

`check-scope`: SCOPE OK. File shared: `docs/canonical/testing/traceability.md` (G1 duyệt; không có consumer runtime).

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |

Không có.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | 422 có `fields` khi lưu Voucher hoặc Cài đặt cửa hàng nay là toast, không gắn vào field (Q3, theo ADR 0006) | thấp | user xác nhận ở G2 |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |

Không có.

## 7. Re-run

```bash
npx vitest run src/modules/vouchers/VoucherCreateView.spec.ts src/modules/vouchers/VoucherEditView.spec.ts src/modules/settings/StoreSettingsView.spec.ts
npx playwright test e2e/Vouchers.spec.ts e2e/StoreSettings.spec.ts
```
