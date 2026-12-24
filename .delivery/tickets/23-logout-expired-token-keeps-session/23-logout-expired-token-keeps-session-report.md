# 23-logout-expired-token-keeps-session: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [23](../../../docs/supporting/plan/tasks/done/23-logout-expired-token-keeps-session.md) — Thu hồi phiên Backend khi đăng xuất với access token hết hạn |
| Code | `fix/23-logout-expired-token-keeps-session` — commits: `git log --oneline --grep "23"` |
| Date | 2026-12-24 |
| Mode | full (slice S1) |
| Results | unit 893/893 (cả bộ) · e2e 15/15 (3 mới) · real API 2/2 |

## 1. Summary

Cả bốn AC đạt. Người dùng đăng xuất khi access token hết hạn thì CMS refresh một lần rồi gọi lại lệnh đăng xuất một lần, cho cả "Đăng xuất" và "Đăng xuất khỏi mọi thiết bị". Đã chứng minh trên be-demo local với token hết hạn thật: tải lại trang vẫn ở Login.

Không thu hồi được phiên thì CMS vẫn về Login và hiện một thông báo. Phiên đã chết thì về Login im lặng.

Hai lỗi liên quan được tìm thấy và sửa trong lần giao này: khi đăng xuất gặp lỗi, refresh cookie còn sống có thể tự mở lại phiên qua guard trang Login (phiên mở từ link đặt mật khẩu) hoặc qua một refresh đang chạy dở.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | `401` thì refresh một lần rồi gọi lại một lần | `useAuth.spec.ts`: refreshes an expired access token once; TC-LOGOUT-001; real-A L1, L2 | Backend thật; mock HTTP | ✅ | [real-A](../../evidence/23-logout-expired-token-keeps-session/real-api/real-A.md) |
| AC02 | Refresh `401`: về Login, không toast, không `?redirect=` | `useAuth.spec.ts`: goes to a plain login page; ends on a plain login page; `session.spec.ts`; TC-LOGOUT-003 | mock HTTP | ✅ | [INDEX](../../evidence/23-logout-expired-token-keeps-session/INDEX.md) |
| AC03 | Mạng, `5xx`, `429`: về Login, một thông báo | `useAuth.spec.ts`: still logs out and says once; offline; call sent again fails; `session.spec.ts`; TC-LOGOUT-002 | mock HTTP | ✅ | [INDEX](../../evidence/23-logout-expired-token-keeps-session/INDEX.md) |
| AC04 | Sửa test khoá hành vi cũ | test cũ đã bỏ, thay bằng các case trên | — | ✅ | [INDEX](../../evidence/23-logout-expired-token-keeps-session/INDEX.md) |

Evidence index: `.delivery/evidence/23-logout-expired-token-keeps-session/INDEX.md`. Look first: `real-api/real-A.md`.

### Verification

- Gate: `.delivery/23-logout-expired-token-keeps-session/logs/gate/verify/summary.md`; `.delivery/23-logout-expired-token-keeps-session/verification.json`.
- Đỏ trước khi sửa: 20 test ở `useAuth.spec.ts`. Bốn test ở `session.spec.ts` đỏ khi gỡ phần chặn refresh sau đăng xuất.
- Trình duyệt (response giả lập): vi và en, sáng và tối, 1280 và 375, tên và email dài, đăng xuất bằng bàn phím: 8/8 tổ hợp đạt.
- Lần chạy E2E đầu đỏ 13/15 vì Git Bash đổi `VITE_API_BASE_URL=/api` thành đường dẫn Windows; sửa biến môi trường, không sửa mã hay test.
- Không chạy: lỗi mạng, `5xx`, `429` do Backend thật gây ra (chỉ giả lập); trình đọc màn hình.

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | `dd6b3a8` |
| Diffs | review-standards.diff (436 dòng), review-spec.diff (200 dòng) |
| Mode | parallel: hai reviewer độc lập, chỉ đọc |
| Standards sources | conventions, http-session, ADR 0002, ADR 0006, testing strategy, TESTS.md |
| Spec inputs | ticket, spec, plan, API Contract |
| Mechanical checks | check-state, check-test-design, check-ac-trace, check-scope: OK |
| Rounds | 1 round: sửa S1–S3, P1–P3, P5, P6; gate S1 xanh. Phiên chính tự kiểm lại phần sửa, không gọi lại reviewer |

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | thấp | `api-errors.md`, `http-session.md`, `errorCode.ts`, `session.ts` | Mô tả hẹp hơn hành vi của mã | conventions/README | fixed |
| S2 | thấp | `e2e/Auth.spec.ts`, `session.ts` | Boolean thiếu tiền tố | naming | fixed `isAlive`; `silent` giữ theo `skipAuth`, `noRefresh` |
| S3 | thấp–vừa | `useAuth.spec.ts` | Hai test không kiểm mã lỗi | TESTS.md | fixed |
| S4–S6 | thấp | `useAuth.ts`, `e2e/Auth.spec.ts` | Giống `retryAfterRefresh`; mất `requestId`; E2E trùng một phần | nhận xét | reported |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | possibly wrong | `session.ts` | Refresh trả lời sau đăng xuất mở lại phiên | AC03 | fixed, 3 test mới |
| P2 | missing | `useAuth.spec.ts` | Không kiểm xoá Tài khoản và cache | AC03 | fixed |
| P3 | missing | `useAuth.spec.ts` | Lệnh gọi lại gặp lỗi | AC03 | fixed |
| P4 | missing | `en.json` | Chữ tiếng Anh không có test tự động | AC03 | reported: đã xem trên trình duyệt |
| P5 | missing | `traceability.md` | Thiếu CMS-AUTH-03.d | AC02, AC03 | fixed |
| P6 | possibly wrong | `session.ts` | `?redirect=` khi request khác dùng chung refresh | AC02 | fixed: thêm test, URL cuối là `/login` |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `useAuth.spec.ts` (chuỗi lệnh và token), TC-LOGOUT-001, L1, L2 | yes | cả hai kiểu đăng xuất |
| AC02 | `useAuth.spec.ts`, `session.spec.ts`, TC-LOGOUT-003 | yes | — |
| AC03 | `useAuth.spec.ts`, `session.spec.ts`, TC-LOGOUT-002 | yes | lỗi được giả lập |
| AC04 | `useAuth.spec.ts` | yes | — |

### 4.4 Scope

SCOPE OK. File dùng chung: `session.ts` (`refresh()` không tham số giữ hành vi cũ khi còn phiên), `errorCode.ts`, `vi.json`, `en.json` (chỉ thêm), `traceability.md`. Consumer được chạy lại trong cả bộ unit test.

### 4.5 Requested changes

Không có.

### 4.6 Review gaps

Không có gap nào chạm AC, hành vi hay an toàn.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Backend không phản hồi thì đăng xuất chờ hết timeout 15 giây mỗi lệnh, tối đa ba lệnh, không có chỉ báo đang chạy. Timeout có từ trước; refresh và gọi lại làm thời gian tối đa dài hơn | thấp | chưa có ticket |
| 2 | Hết phiên giữa chừng không xoá dữ liệu đã tải | trung bình | [Ticket 24](../../../docs/supporting/plan/tasks/todo/24-clear-account-data-on-session-expiry.md) |
| 3 | 07/02 đã đủ tiêu chí nhưng còn `in-progress` | thấp | người dùng quyết định đóng |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| `t0702-mgr-…@example.test` | 2026-12-24 | Đặt lại mật khẩu nhiều lần, đăng nhập, đăng xuất mọi thiết bị | `ACTIVE`, Quản lý shop; mật khẩu không được lưu |

Mailpit giữ các thư đặt lại mật khẩu, link đều đã dùng hoặc đã bị thay.

## 7. Re-run

```bash
npx vitest run src/modules/auth/lib/composables/useAuth.spec.ts src/shared/api/session/session.spec.ts
npx playwright test e2e/Auth.spec.ts
npm run docs:check
```
