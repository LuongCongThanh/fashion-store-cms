# 14-staff-invitations: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [14-staff-invitations](../../../docs/supporting/plan/tasks/todo/14-staff-invitations.md) — Lời mời Tài khoản Quản lý shop trong CMS |
| Code | `feature/14-staff-invitations` — commits: `git log --oneline --grep "14"` (chưa commit, đang ở G2) |
| Date | 2026-12-22 |
| Mode | full (slices S1, S2; S3 thêm ở G2) |
| Results | unit 51/51 (module `accounts`, `cmsRouting.spec.ts`, `shared/components/confirm`; `npm test` 715/715) · e2e 8/8 (`e2e/InternalAccounts.spec.ts`) · real API 6/6 (real-A R1–R6) |

## 1. Summary

Ticket 14 đã làm xong trên Contract `openapi-v0.14.1`. Danh sách có thêm cột Lời mời. Trang sửa có nút gửi lại Lời mời, form nhận cả họ tên lẫn email và hỏi xác nhận trước khi đổi email. Vô hiệu hoá và kích hoạt lại đều hỏi trước. Quản lý shop không vào được Tài khoản nội bộ. Cả 8 AC đều PASS: test component, E2E mock, và real-A R1–R6 trên be-demo local qua Mailpit. Riêng phần AC01 (form chỉ còn ô email, `409` dưới ô) đã làm cùng Ticket 15 trên dev; ticket này chỉ đổi chữ và thêm assert. Browser check vi/en × sáng/tối thấy cụm nút ở header trang sửa bị dàn rời; lỗi này đã sửa ngay trong ticket. Ở G2, người dùng yêu cầu sửa thêm hai lỗi UI (slice S3): bảng phải vừa khung 1280px khi email dài, và tiêu đề hộp xác nhận phải xuống dòng, không đè nút X. Cả hai đã sửa và kiểm lại.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Form mời chỉ có email; `409` dưới ô, không toast | `InternalAccountCreateView.spec.ts`, TC-ACC-001, real-A R2 | mock + Backend local | ✅ (làm cùng Ticket 15; ở đây đổi chữ, thêm assert `aria-invalid`) | `evidence/14-staff-invitations/e2e/AC01/tc-acc-001/`; `evidence/14-staff-invitations/real-api/real-A.md` |
| AC02 | Cột Trạng thái + Lời mời | `InternalAccountListView.spec.ts`, `accounts.api.spec.ts`, TC-ACC-004, real-A R2 | mock + Backend local | ✅ | `evidence/14-staff-invitations/e2e/AC02/tc-acc-004/` |
| AC03 | Gửi lại Lời mời khi `PENDING` | `InternalAccountEditView.spec.ts`, TC-ACC-005, real-A R3/R6 | mock + Backend local | ✅ | `evidence/14-staff-invitations/e2e/AC03/tc-acc-005/` |
| AC04 | Sửa họ tên/email, xác nhận khi đổi email | `InternalAccountEditView.spec.ts`, TC-ACC-006, real-A R4 | mock + Backend local | ✅ | `evidence/14-staff-invitations/e2e/AC04/tc-acc-006/` |
| AC05 | Xác nhận khi bật/tắt; bật lại về `PENDING` thì báo cần gửi lại | `InternalAccountEditView.spec.ts`, TC-ACC-007, real-A R5 | mock + Backend local | ✅ | `evidence/14-staff-invitations/e2e/AC05/tc-acc-007/` |
| AC06 | Admin không nằm trong `/admin/staff` | real-A R1 | Backend local | ✅ (5 dòng đều `STAFF`; `GET /admin/staff/<adminId>` → `404`) | `evidence/14-staff-invitations/real-api/real-A.md` |
| AC07 | Quản lý shop không thấy link, route bị chặn | `cmsRouting.spec.ts`, TC-ACC-008, real-A R6 | mock + Backend local (Quản lý shop thật) | ✅ | `evidence/14-staff-invitations/e2e/AC07/tc-acc-008/`; `real-A.md` |
| AC08 | Test cho mời, danh sách, gửi lại, sửa, lỗi | các file trên, TC-ACC-002/003 | mock | ✅ | `evidence/14-staff-invitations/e2e/AC08/` |

Evidence index: `.delivery/evidence/14-staff-invitations/INDEX.md` (8 dòng E2E, 0 FAIL). Look first: `.delivery/evidence/14-staff-invitations/real-api/real-A.md` và header trang sửa (`InternalAccountEditView.vue`, đã sửa sau browser check).

### Verification

Vòng G2 (S3): gate `S3`, `review-r3`, `verify` xanh hết; `check-verification` OK. Browser check G2 đạt 8/8 (vi/en × sáng/tối × 1280/375, chỉ đọc), xem `evidence/14-staff-invitations/real-api/real-A.md` mục G2.

Gate `verify` chạy sau lần sửa cuối, xanh 12/12: `.delivery/14-staff-invitations/logs/gate/verify/summary.md`; `.delivery/14-staff-invitations/verification.json`, `check-verification` OK. Không bỏ qua bước nào. Lịch sử: `verify` lần đầu đỏ ở `ac-trace` (plan vượt cap), `review-r1` đỏ ở `scope` (`module-structure.md` chưa có trong plan); cả hai đã sửa, `review-r2` xanh 12/12. Real API: `.delivery/14-staff-invitations/logs/real-A.log` 6/6, chạy một lần và không retry, trước khi sửa header. real-A tìm phần tử theo role và nhãn, nên việc sửa header không làm nó mất hiệu lực. Browser check: 4/4 tổ hợp, bàn phím đúng (Tab tới Lưu, Enter mở hộp, focus nằm trong hộp, Esc trả focus về Lưu), dò a11y không có lỗi, không request ghi nào. Assertion theo từng AC: mục 4.3 và `.delivery/14-staff-invitations/logs/review-spec.md`.

## 3. External requests

Không còn. Backend local tắt từ lúc vào test-real tới 22:59 ngày 2026-12-22. Khi Backend chạy lại thì đóng blocker AC06/AC07 (recheck `health/ready` 200), sau đó chạy real-A.

## 4. Code review

Review mode: parallel. Hai worker mới, mỗi worker một trục, chạy trên diff `HEAD`. Bản đầy đủ: `.delivery/14-staff-invitations/logs/review-standards.md` và `review-spec.md`.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | hard | `InternalAccountEditView.spec.ts:13`, `InternalAccountListView.spec.ts:7` | Fixture tự viết union trạng thái | strategy.md | fixed một phần (kiểu từ `accounts.api`); factory dùng chung → follow-up |
| S2 | hard | `useInternalAccountEditor.ts:43` | Draft email chưa có test refetch | strategy.md | fixed |
| S3 | hard | `useInternalAccountEditor.ts` | Thiếu chặn rời trang khi chưa lưu | api-errors.md | fixed (`useUnsavedGuard`) |
| S4 | hard | `module-structure.md:56` | Doc vẫn ghi "đổi tên" | documentation.md | fixed |
| S5 | hard | `InternalAccountEditView.vue:59` | Form inline không có `FormErrorSummary` | DESIGN.md §Form | reported (có từ trước) |
| S6 | hard | `useInternalAccountEditor.ts:56` | Boolean không có tiền tố | naming.md | reported (đã có tiền lệ) |
| S7 | judgement | `useInternalAccountEditor.ts:73` | Điều kiện lặp | smell | fixed (`FIELD_ERRORS`) |
| S8–S13 | judgement | nhiều file | Trùng `useHydrateForm`, 409 khai báo lặp, badge map màu khác nhau, selector theo `name` | smell | reported |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | — | AC06, AC07 chưa có bằng chứng thật | AC06, AC07 | fixed: real-A R1, R6 PASS |
| B1 | possibly wrong (browser check) | `InternalAccountEditView.vue:23` | Cụm nút ở header bị dàn rời, "Gửi lại Lời mời" nằm giữa trang | AC03 | fixed: gom vào nhóm canh phải, chụp lại, gate `verify` xanh |
| P2 | missing | `useInternalAccountsQuery.ts:75` | Nhánh `409` khi gửi lại chưa có test | AC03 | fixed (component test + nhánh phụ trong TC-ACC-005) |
| P3 | missing | `InternalAccountInvitationBadge.vue` | Màu badge chưa assert | AC02 | reported |
| P4 | possibly wrong | `useInternalAccountEditor.ts` | Toast "đã gửi Lời mời mới" suy ra từ `status` | AC04 | reported (theo Q4/Q5) |
| P5 | out of scope | `InternalAccountEditView.vue` | Chỉnh chiều rộng/lề vì email đã vào form | AC04 | reported |
| P6 | weak test | `InternalAccountEditView.spec.ts` | Assert theo key của notifier | AC08 | reported (chữ thật kiểm ở e2e) |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `InternalAccountCreateView.spec.ts`, TC-ACC-001 | yes | |
| AC02 | `InternalAccountListView.spec.ts`, TC-ACC-004 | yes | màu chưa assert |
| AC03 | `InternalAccountEditView.spec.ts`, TC-ACC-005 | yes | thêm nhánh `409` |
| AC04 | `InternalAccountEditView.spec.ts`, TC-ACC-006 | yes | |
| AC05 | `InternalAccountEditView.spec.ts`, TC-ACC-007 | yes | |
| AC06 | real-A R1 | yes | Backend local thật |
| AC07 | `cmsRouting.spec.ts`, TC-ACC-008, real-A R6 | yes | Quản lý shop thật |
| AC08 | tất cả các test trên | yes | |

### 4.4 Scope

`check-scope` xanh trong mọi gate. File dùng chung đã đổi: `vi.json`/`en.json` (khoá `internalAccounts.*`, `errorContext.internalAccounts.*`), `cmsRouting.spec.ts`, `traceability.md` (CMS-PERM-01.a PARTIAL; CMS-ACC-01.b PASS; CMS-ACC-01.c; thêm CMS-ACC-02.a–d PASS, Q9 đã được duyệt) và `module-structure.md` (sửa một dòng theo S4). Vòng G2 thêm `src/shared/components/confirm/ConfirmDialog.vue` (chỉ class tiêu đề/mô tả). Consumer gồm `UserMenu`, `useUnsavedGuard` và editor của accounts, categories, products (3), vouchers; toàn bộ `npm test` 715/715 xanh. Contract và `api.generated.ts` không đổi.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-22 (G2) | Bảng vừa 1280px khi email dài; tiêu đề hộp xác nhận xuống dòng, không đè nút X | `InternalAccountTable.vue`, `ConfirmDialog.vue` (dùng chung) | `InternalAccountListView.spec.ts` "keeps a long email on one line…", `useConfirm.spec.ts` "wraps a long title…", browser check G2 8/8 |

Review vòng G2 chạy ở chế độ main, cùng phiên: 2 ghi chú judgement (G-S1, G-S2), không có finding chặn. Xem `review-standards.md` và `review-spec.md`, mục G2.


## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Ở 375px bảng 5 cột vẫn phải cuộn ngang trong khung của nó (đúng theo DESIGN.md); ở 1280px đã vừa khung (G2) | low | — |
| 2 | Chưa có factory staff dùng chung (S1); form sửa inline chưa có `FormErrorSummary` (S5) | low | follow-up |
| 3 | `TableLink` dùng chung: `line-clamp-1` không hiện "…" khi chuỗi liền; bảng này đã tự xử lý (G-S1), các bảng khác chưa | low | follow-up |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| `t14-b-1797955204755@example.test` (mời với `t14-a-…`) | 2026-12-22 | W1 mời, W2 gửi lại, W3 đổi họ tên "T14 Thử" và email, W4 tắt rồi bật | `PENDING`, Lời mời `PENDING`; để lại (không xoá được) |
| `t14-c-1797955204755@example.test` | 2026-12-22 | W1 mời, W5 đặt mật khẩu qua Mailpit, đăng nhập Quản lý shop | `ACTIVE`, Lời mời `ACCEPTED`; để lại |

## 7. Re-run

```bash
npx vitest run src/modules/accounts src/app/views/cmsRouting.spec.ts
npx playwright test e2e/InternalAccounts.spec.ts
# real-A + browser check (Backend local và Mailpit đang chạy; dev server: npx vite --port 3102 --strictPort):
node "<scratchpad>/t14/real-a.mjs" && node "<scratchpad>/t14/browser-check.mjs"
```
