<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-08-dashboard: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [17-08-dashboard](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/08-dashboard.md) — 17-08 dashboard error display migration |
| Code | `feature/17-08-dashboard` — commits: `git log --oneline --grep "17-08"` |
| Date | 2026-12-22 |
| Mode | lite |
| Results | unit 23/23 (`DashboardView.spec.ts`; `npm test` 692/692) · e2e 5/5 (`e2e/Dashboard.spec.ts`) · real API 0/0 (không cần) |

## 1. Summary

AC01 PASS. `DashboardView` không còn `try/catch` hay `useNotify`: `onMounted(() => ensureUser().finally(...))` chỉ tắt trạng thái tải. Lỗi `GET /me` vẫn toast đúng một lần qua `loadSessionAccount` (mutation cache); rejection còn lại đi lên error handler của app (`console.error` + notifier), notifier bỏ qua object lỗi đã hiện (spec Q1).

Thay đổi hành vi nhỏ có chủ đích: lỗi nạp Tài khoản trong view giờ được ghi thêm một dòng `console.error` (error handler §O.4). Trong app, router guard nạp Tài khoản trước khi view mount, nên người dùng không thấy khác biệt.

Real API: no real API needed: lite, AC01 là xử lý lỗi local của view, không ghi gì lên Backend.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | `DashboardView`: bỏ `try/catch` quanh `ensureUser`; lỗi đã toast qua `loadSessionAccount` | `DashboardView.spec.ts` (`GET /me` 500 trước khi có Tài khoản; `GET /me` 200 sau F5); `e2e/Dashboard.spec.ts` TC-DASH-005 | mock HTTP; route-mock | ✅ | `.delivery/evidence/17-08-dashboard/e2e/AC01/` |

Evidence index: `.delivery/evidence/17-08-dashboard/INDEX.md`. Look first: `src/modules/dashboard/DashboardView.vue` (khối `onMounted`) và test `shows a failed account load once…` trong `DashboardView.spec.ts`.

### Verification

- Gate: `.delivery/17-08-dashboard/logs/gate/verify/summary.md` — GATE GREEN (lint, typecheck, tests, e2e, i18n, docs:check, scope, ac-trace, build, format, git-policy:test, test); `.delivery/17-08-dashboard/verification.json`; `check-verification` VERIFICATION OK. Round `review-r1`: GATE GREEN.
- Assertion: `DashboardView.spec.ts` (test `…opens before the account is loaded`): đúng 1 object lỗi `status: 500` tới notifier, `console.error` nhận đúng object đó (chỉ error handler của app ghi), skeleton biến mất, hiện "Chưa có dữ liệu". Test này đỏ trên view của HEAD (đã chạy thử), xanh sau thay đổi. TC-DASH-005: sau F5 hiện tóm tắt và widget, không skeleton, 0 toast, đúng 1 `GET /me` cho lần tải đó.
- Browser check (Backend local, Admin, trước và sau thay đổi, Playwright headless): đăng nhập rồi F5 ở `vi`/`en` × sáng/tối, 4/4 — Dashboard hiện tiêu đề, hết loading, 0 toast lỗi, 0 lỗi console, 0 request lỗi, `lang` và class `dark` đúng, 6 điểm Tab đầu đều có tên. Ảnh không commit. Quyền không đổi nên không có vai trò bị từ chối. Round review-r1 chỉ sửa test, không đổi view. Lúc viết report Backend local đã tắt; không cần chạy lại.
- Không có skip hay exception được chấp nhận. Cảnh báo `[Vue warn]: inject() can only be used inside setup()` trong log dev server có cả trên HEAD (có từ trước).

## 3. External requests

Không có.

## 4. Code review

Mode `parallel`: hai worker Explore (chỉ đọc), Standards đọc `logs/review-standards.diff`, Spec đọc `logs/review-spec.diff` và `logs/review-test-titles.txt`. Báo cáo: `logs/review-standards.md`, `logs/review-spec.md`. Một vòng sửa (review-r1), chỉ sửa test. Kết quả: không vi phạm hard nào; 3 finding test đã sửa, còn lại reported.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | minor | `DashboardView.vue:34-38` | Lỗi đã toast lại được `console.error` ở error handler | api-errors §O.4; ADR 0006:44 | reported: theo Q1; `.catch()` sẽ lại là view tự bắt lỗi |
| S2 | minor | `DashboardView.spec.ts:213` | Test xanh cả trên code cũ | runtime.md: assert theo hành vi | fixed: thêm assert `console.error` nhận đúng lỗi, test đỏ trên HEAD |
| S3 | minor | `DashboardView.spec.ts:207` | Spy tắt mọi `console.error` | runtime.md:36 | fixed: assert spy chỉ nhận đúng lỗi 500 |
| S4 | minor | `e2e/Dashboard.spec.ts:143` | Đếm `GET /me` tuyệt đối, không reset khi trang tải lại | runtime.md: Test ổn định; mẫu `Auth.spec.ts` | fixed: đếm lại theo request `document`, mong 1 |
| S5 | smell | `e2e/Dashboard.spec.ts:139` | `TC-DASH-005:` có dấu hai chấm, 001–004 không | nhất quán tên | reported: dấu hai chấm theo quy ước tiêu đề E2E của capability `e2e` |
| S6 | minor | `traceability.md:99` | Cột Tầng `U, C` nhưng có bằng chứng E2E | traceability.md | reported: có từ trước, giữ nội dung criterion |
| S7 | smell | `DashboardView.vue:30-38` | `ensureUser` trong view thừa ở prod (guard đã nạp) | Duplicated Code | reported: ngoài phạm vi (spec Q2), đề xuất ticket riêng |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | possibly wrong | `DashboardView.spec.ts:205-218` | Test không phân biệt code mới với cũ | AC01 "lỗi đã toast qua `loadSessionAccount`" | fixed (cùng S2); đổi tên test cho đúng tình huống (chưa có Tài khoản) |
| P2 | missing | `useAuth.ts` (`restoreSession`) | Chưa test `POST /auth/refresh` lỗi mạng (không qua mutation cache) | AC01 | reported: vẫn một toast qua error handler; trong app guard gặp trước và view không mount |
| P3 | out of scope? | `traceability.md:99` | File dùng chung | plan §6 | reported: đã có trong plan, G1 tự động đã duyệt |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `DashboardView.spec.ts` (lỗi 500: 1 lỗi, `console.error`, hết loading, EmptyState; 200: widget hiện); TC-DASH-005 | yes | E2E chỉ chạm đường thành công (spec Q3) |

### 4.4 Scope

`check-scope`: SCOPE OK (planned 4 · plumbing · shared 1). File dùng chung: `docs/canonical/testing/traceability.md` (thêm hai bằng chứng vào CMS-ERROR-01.a, giữ `PARTIAL`, không có consumer runtime). Không có file ngoài plan.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | `docs/supporting/plan/README.md` dòng Ticket 17 vẫn ghi 03, 05–09 `ready-for-agent` (lệch từ trước); TICKETS.md chỉ sửa dòng này khi đóng folder | low | issue 09 |
| R2 | ADR 0006 chưa `implementation: full` (spec Q5) | low | issue 09 |
| R3 | `ensureUser` trong view thừa vì guard đã nạp (S7) | low | ticket riêng nếu muốn |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | 2026-12-22 | Chỉ đọc trên Backend local (đăng nhập Admin, `GET /me`, Dashboard); không ghi | không đổi |

## 7. Re-run

```bash
npx vitest run src/modules/dashboard/DashboardView.spec.ts
npx playwright test e2e/Dashboard.spec.ts
<dt> slice-gate --key 17-08-dashboard --label verify --trace --specs e2e/Dashboard.spec.ts
```
