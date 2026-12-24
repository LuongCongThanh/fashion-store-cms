# 07-02-identity-session: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [07/02](../../../docs/supporting/plan/tasks/todo/07-mvp-api-integration/issues/02-identity-session.md) — Đăng nhập, session và quyền trên API thật |
| Code | `chore/07-02-identity-session` — commits: `git log --oneline --grep "07-02"` |
| Date | 2026-12-24 |
| Mode | full (slice S1) |
| Results | unit 80/80 (7 spec có sẵn) · e2e 0/0 (không thêm) · real API 7/8 |

## 1. Summary

Chạy trên be-demo local với Contract Version `openapi-v0.22.0`. AC02, AC05 và AC06 đạt.

**AC01 chưa đạt.** Đăng nhập, refresh khi token hết hạn thật, refresh lỗi và đăng xuất khi token còn hạn đều đúng. Nhưng đăng xuất khi access token đã hết hạn không thu hồi phiên ở Backend: tải lại trang là vào lại tài khoản cũ. Lỗi được tách sang [Ticket 23](../../../docs/supporting/plan/tasks/done/23-logout-expired-token-keeps-session.md); 07/02 còn mở.

Không sửa `src/` hay `e2e/`.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Đăng nhập, refresh, đăng xuất; refresh lỗi về Login, không vòng lặp | real-A R1–R5; `httpClient.spec.ts:63`, `session.spec.ts:44`, `runtime.spec.ts:41` | Backend thật; mock HTTP | ⏸ blocked: R1–R4 đạt, R5 đỏ (Ticket 23) | [real-A](../../evidence/07-02-identity-session/real-api/real-A.md) |
| AC02 | Menu, hành động theo `permissions`; 403 thật | real-A R6, R7; `cmsRouting.spec.ts:37` | Backend thật; mock HTTP | ✅ | [real-A](../../evidence/07-02-identity-session/real-api/real-A.md) |
| AC05 | Quên mật khẩu, mật khẩu mới, mọi phiên cũ bị đăng xuất | real-A R8 | Backend thật, Mailpit | ✅ | [real-A](../../evidence/07-02-identity-session/real-api/real-A.md) |
| AC06 | Report ghi Contract Version, lệnh, kết quả | `npm run docs:check` | — | ✅ | [INDEX](../../evidence/07-02-identity-session/INDEX.md) |

Số request refresh: token hết hạn 1 (`200`); phiên bị thu hồi 1 (`401`), 15 giây sau không thêm, F5 thêm 1; nhận 403 thì 0.

Evidence index: `.delivery/evidence/07-02-identity-session/INDEX.md`. Look first: hàng R5 trong `real-A.md`.

### Verification

- Gate: `.delivery/07-02-identity-session/logs/gate/verify/summary.md`; `.delivery/07-02-identity-session/verification.json`.
- Gate `verify` lần đầu đỏ ở `scope` vì plan chưa nêu file Ticket 23; thêm vào plan rồi chạy lại: xanh. Bước `tests` là N/A (không đổi mã), nên 7 spec ở mục 7 được chạy riêng: 80/80.
- Script được thử trước trên Backend giả. Bốn lần thử có bước đỏ do script, Backend giả hoặc máy đang tải nặng; đã sửa script trước khi chạy thật. Các lần đó không phải bằng chứng. Lượt thật chạy một lần, không gặp `429`.
- Backend: thư mục mã ở `a8e7d8fa`; tiến trình đang chạy có từ trước commit đó, nên không biết chính xác commit. Các endpoint đã dùng khớp Contract đã pin.
- Không chạy: `logout-all` khi token đã hết hạn; đủ 4 tổ hợp ngôn ngữ × nền; E2E (không đổi mã).

## 3. External requests

Không cần repo khác làm gì. AC01 chờ [Ticket 23](../../../docs/supporting/plan/tasks/done/23-logout-expired-token-keeps-session.md) của CMS: waiting. Khi xong, chạy lại R5.

Nguyên nhân: CMS gọi `/auth/logout` với `noRefresh` (`src/modules/auth/lib/api/auth.api.ts`), nên `401` không kích hoạt refresh (`src/shared/api/client/httpClient.ts:118`) và `useAuth` nuốt lỗi. Backend chặn token hết hạn bằng `@Authorize()` trước khi thu hồi phiên và xoá cookie. Đề xuất sửa ở CMS: refresh một lần rồi gọi lại; cách này sửa cả `logout-all` và không đổi Contract.

## 4. Code review

| | |
| --- | --- |
| Base | `65f8b30` |
| Diffs | toàn bộ thay đổi của worktree: chỉ tài liệu và hồ sơ giao việc |
| Mode | main: phiên chính đọc một lượt; không có reviewer độc lập |
| Standards sources | `docs/canonical/conventions`, `docs/canonical/testing` |
| Spec inputs | spec, plan, ticket, Ticket 23, `real-A.json`, API Contract |
| Mechanical checks | check-state, check-scope, check-ac-trace, `docs:check`: OK |
| Rounds | 0 round: không có finding phải sửa. Quyết định của người dùng được ghi sau lượt đọc này, rồi chạy lại gate `verify` |

Phiên chính đã đọc diff, Ticket 23, report và JSON của lượt chạy thật; đối chiếu nguyên nhân R5 trong `auth.api.ts`, `httpClient.ts`, `useAuth.ts` và guard đăng xuất của Backend: đúng.

### 4.1 Standards

Không có finding.

### 4.2 Spec

Không có finding chặn. AC01 chưa đạt là kết quả nghiệm thu, đã ghi ở mục 1.

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | R1–R5; `httpClient.spec.ts:63`, `session.spec.ts:44`, `runtime.spec.ts:41` | no | R5 đỏ, chờ Ticket 23 |
| AC02 | R6, R7; `cmsRouting.spec.ts:37` | yes | 403 trên màn hình chưa có component test |
| AC05 | R8 | yes | Chưa có test tự động (CMS-AUTH-06.a) |
| AC06 | `docs:check` và đọc report | yes | — |

### 4.4 Scope

SCOPE OK. File dùng chung: `traceability.md` (5 dòng đổi, 2 dòng thêm), plan README. Không đổi `src/` hay `e2e/`.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-24 | Đăng xuất lỗi thì báo người dùng (spec Q12) | Ticket 23 | tiêu chí mới trong Ticket 23 |
| 2026-12-24 | Ticket cho dữ liệu còn lại khi hết phiên (Q13) | Ticket 24 | — |
| 2026-12-24 | Hai dòng traceability (Q8) | `traceability.md` | `docs:check` |

### 4.6 Review gaps

| # | Gap | Touches (AC id / behavior / safety / none; keep these words) | Recommendation | Decision (user, date: answer; "not asked: reason" only for none) |
| --- | --- | --- | --- | --- |
| 1 | Tiêu chí 1 chưa đạt: R5 đỏ | AC01 | Ship tài liệu, để 07-02 mở tới khi Ticket 23 xong | user, 2026-12-24: ship, 07-02 vẫn mở |
| 2 | Không có reviewer độc lập | none | Chấp nhận: chỉ đổi tài liệu | not asked: không đổi mã |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Đăng xuất khi token hết hạn để phiên sống; người dùng máy sau đó vào được tài khoản cũ | cao | Ticket 23 |
| 2 | Hết phiên giữa chừng không xoá Query cache và Tài khoản trong store (`runtime.ts`, `onAuthFailure` chỉ điều hướng). Cache không tách theo Tài khoản, nên người đăng nhập sau trong cùng tab có thể thấy thoáng dữ liệu cũ. Mới đọc mã, chưa chạy | trung bình | [Ticket 24](../../../docs/supporting/plan/tasks/todo/24-clear-account-data-on-session-expiry.md) |
| 3 | Hai tab cùng refresh một cookie có thể bị Backend coi là dùng lại token. Mới đọc mã, chưa chạy | chưa rõ | chưa có ticket |
| 4 | CMS-AUTH-06.a và CMS-PERM-03.a chỉ có bằng chứng chạy tay, chưa có test tự động | thấp | traceability, `PARTIAL` |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| `t0702-exp-1798097959007-…@example.test` | 2026-12-24 | Mời, đặt mật khẩu, đăng nhập | `ACTIVE`, Quản lý shop; không xoá được |
| `t0702-mgr-1798097959007-…@example.test` | 2026-12-24 | Mời, đặt và đặt lại mật khẩu, đăng xuất mọi thiết bị | `ACTIVE`, Quản lý shop; không xoá được |

Mật khẩu của hai Tài khoản không được lưu. Vài phiên của chúng chưa đăng xuất; cookie đã mất cùng trình duyệt thử và phiên tự hết hạn. Mailpit giữ ba thư (hai Lời mời, một link đặt lại, link nào cũng đã dùng). Phiên Admin của script đã đăng xuất (`200`).

## 7. Re-run

```bash
npx vitest run src/shared/api/client/httpClient.spec.ts src/shared/api/session/session.spec.ts src/app/runtime.spec.ts src/modules/auth/lib/composables/useAuth.spec.ts src/app/router/guards.spec.ts src/app/views/cmsRouting.spec.ts src/modules/auth/SetPasswordView.spec.ts
npm run docs:check
# Lượt real API: script ngoài repo, mỗi lần chạy tạo thêm hai Tài khoản thử không xoá được.
MODE=real node real-a.cjs
```
