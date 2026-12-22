# 13-set-password-page: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [13-set-password-page](../../../docs/supporting/plan/tasks/done/13-set-password-page.md) — Add one set-password page for invitations and password resets |
| Code | `feature/13-set-password-page` — commits: `git log --oneline --grep "13"` |
| Date | 2026-12-22 |
| Mode | full (slices S1, S2) |
| Results | unit 107/107 (module `auth`) · e2e 12/12 (`e2e/Auth.spec.ts`) · real API 1/1 (AC04), AC03 ⏸ |

## 1. Summary

Trang `set-password` giờ dùng chung cho Lời mời và đặt lại mật khẩu: kiểm BR-AUTH-03 ở client với danh sách 5 điều kiện cập nhật khi gõ, mở phiên Backend cấp rồi vào trang chủ, một màn hình "Link không còn hiệu lực" cho cả `400` lẫn thiếu token, token bị xoá khỏi URL ngay khi đọc. AC01–AC08 đều PASS bằng component test và E2E mock. Trên Backend local, nhánh `400 invalid_link` chạy thật; nhánh thành công trên API thật (AC03) chưa kiểm được vì Mailpit cần Docker, đang tắt.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Route `set-password`, đọc token, thay `ResetPasswordView` | `SetPasswordView.spec.ts`, TC-SETPW-004 | mock | ✅ (Q1: không guard, theo G1) | `evidence/13-set-password-page/e2e/AC01, AC02, AC06/tc-setpw-004/` |
| AC02 | Kiểm BR-AUTH-03, hiện từng điều kiện còn thiếu | `login.schema.spec.ts`, `PasswordRequirements.spec.ts`, `SetPasswordView.spec.ts`, TC-SETPW-004 | mock | ✅ | `evidence/13-set-password-page/e2e/AC01, AC02, AC06/tc-setpw-004/` |
| AC03 | Thành công: mở phiên, vào trang chủ, header hiện email | `useAuth.spec.ts`, `auth.api.spec.ts`, `SetPasswordView.spec.ts`, TC-SETPW-003 | mock | ✅ mock · ⏸ API thật (Mailpit) | `evidence/13-set-password-page/e2e/AC03/tc-setpw-003/`; request: mục 3 |
| AC04 | `400`: thông báo + nút yêu cầu link đặt lại + ghi chú phạm vi | `SetPasswordView.spec.ts`, TC-SETPW-001, real-A | mock + Backend local | ✅ | `evidence/13-set-password-page/e2e/AC04/tc-setpw-001/`; `.delivery/13-set-password-page/logs/real-A.log` |
| AC05 | Không token: cùng màn hình | `SetPasswordView.spec.ts`, TC-SETPW-002 | mock + Backend local | ✅ | `evidence/13-set-password-page/e2e/AC05/tc-setpw-002/` |
| AC06 | Token không vào storage/log; xoá khỏi URL | `SetPasswordView.spec.ts`, TC-SETPW-004, real-A | mock + Backend local | ✅ | `evidence/13-set-password-page/e2e/AC01, AC02, AC06/tc-setpw-004/` |
| AC07 | `ForgotPasswordView` không đổi | `ForgotPasswordView.spec.ts`, Auth.spec (hiện có) | mock | ✅ (không sửa file) | `evidence/13-set-password-page/e2e/AC07/` |
| AC08 | Test kiểm mật khẩu, thành công, `400`, thiếu token | `SetPasswordView.spec.ts`, TC-SETPW-001..004 | mock | ✅ | `evidence/13-set-password-page/e2e/AC08/` |

Evidence index: `.delivery/evidence/13-set-password-page/INDEX.md`. Look first: `.delivery/13-set-password-page/logs/real-A.log` (Backend thật, 4 tổ hợp vi/en × sáng/tối).

### Verification

Gate `verify`: `.delivery/13-set-password-page/logs/gate/verify/summary.md` (13/13 GREEN: lint, typecheck, tests, e2e, i18n, docs:check, scope, ac-trace, agents:check, build, format, git-policy:test, test) và `.delivery/13-set-password-page/verification.json`. Không bỏ qua bước nào.

Browser check trên Backend local thật (script `.playwright-mcp/check-13.mjs`, ảnh ở `.playwright-mcp/t13/`, không commit): vi + en, sáng + tối; không token → alert, không form; có token → URL không còn query, danh sách điều kiện đổi khi gõ; Tab từ ô mật khẩu sang ô nhập lại, Enter gửi form; Backend trả `400 invalid_link` → alert đúng nội dung; token không có trong Web Storage. Chưa kiểm bằng Quản lý shop thật (cần Mailpit).

Traceability: thêm `CMS-AUTH-05.a–d` (duyệt ở G1), cả bốn `PASS`.

## 3. External requests

**[13-set-password-page / AC03] Môi trường local thiếu Mailpit nên chưa chạy được Lời mời thật**

- **AC:** AC03 — "Thành công: Backend cấp phiên như đăng nhập; CMS lưu session và vào trang chủ back-office."
- **What fails or is missing:** Docker Desktop tắt, Mailpit (`localhost:8025`) không chạy; không có thư Lời mời hay link đặt lại để lấy token thật.
- **Impact:** chỉ nhánh thành công trên API thật; CMS đã chứng minh bằng mock E2E TC-SETPW-003.
- **Needed:** bật Docker Desktop, chạy Mailpit theo `docker-compose.yml` của be-demo.
- **We will then:** mời một Quản lý shop từ CMS, mở thư ở Mailpit, đặt mật khẩu, kiểm vào trang chủ và header hiện email. Status: waiting.

## 4. Code review

Chế độ `main`: hai lượt Standards và Spec trong cùng phiên, mỗi lượt đọc diff riêng (`logs/review-standards.diff`, `logs/review-spec.diff`); hai lượt có chung context nên không độc lập hoàn toàn. Sửa 2 finding trong 2 round (round 2 chỉ sửa lint của round 1), gate `review-r2` GREEN.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| ST1 | judgement | `src/modules/auth/SetPasswordView.spec.ts:67` | Assert `> 0` điều kiện chưa đạt, không nói gì về kết quả | testing/strategy.md: assert kết quả quan sát được | fixed: assert đúng 4 chưa đạt, 1 đạt |
| ST2 | judgement | `src/modules/auth/lib/schemas/profile.schema.ts` | `PASSWORD_RULES` (BR-AUTH-03 dùng chung) nằm trong schema của hồ sơ | module-structure.md: `<entity>.schema.ts` | reported: chuyển sang `password.schema.ts` khi có consumer thứ ba |
| ST3 | judgement | `src/modules/auth/SetPasswordView.vue` | `id="password-requirements"` cố định | — | reported: trang chỉ có một form |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| SP1 | missing | `e2e/Auth.spec.ts` TC-SETPW-004 | Không test nào kiểm token không nằm trong Web Storage | AC06 "không được ghi vào … Web Storage" | fixed: TC-SETPW-004 đọc localStorage + sessionStorage |
| SP2 | possibly wrong | `src/modules/auth/lib/composables/useAuth.ts` | Phiên cũ bị thay nhưng refresh token cũ không bị thu hồi phía Backend | AC03; Q1 | reported: mục 5 #2 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `SetPasswordView.spec.ts:42` (h1 "Đặt mật khẩu", có form); TC-SETPW-004 `Auth.spec.ts:179` | yes | |
| AC02 | `login.schema.spec.ts` (biên 14/15/16, thiếu từng loại); `PasswordRequirements.spec.ts`; `SetPasswordView.spec.ts:78` (không POST); TC-SETPW-004 `:182–189` | yes | |
| AC03 | `useAuth.spec.ts` (token mới, `/me`, thu hồi, xoá cache); `SetPasswordView.spec.ts:98–99`; TC-SETPW-003 `:171–172` | yes (mock) | API thật ⏸ |
| AC04 | `SetPasswordView.spec.ts:109–114`; TC-SETPW-001 `:131–135`; real-A | yes | |
| AC05 | `SetPasswordView.spec.ts:50–51`; TC-SETPW-002 `:142–143` | yes | |
| AC06 | `SetPasswordView.spec.ts:57, 87`; TC-SETPW-004 (URL, storage) | yes | |
| AC07 | `ForgotPasswordView.spec.ts` "shows the same confirmation…"; Auth.spec "an unknown email…" | yes | file không đổi |
| AC08 | các test trên | yes | |

### 4.4 Scope

`check-scope`: OK (17 planned, 0 requested). File dùng chung: `useAuth.ts` (public entry `auth`; `login` giữ hành vi, `useAuth.spec.ts` chạy lại xanh), `profile.schema.ts` (`strongPassword` giữ thông báo cũ, `profile.schema.spec.ts` và `ProfileView.spec.ts` xanh), `traceability.md` (Q7). Không có file ngoài plan.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | AC03 chưa chạy trên API thật (mục 3) | medium | user (bật Docker/Mailpit) |
| 2 | Phiên cũ khi mở link của Tài khoản khác: CMS xoá Tài khoản và Query cache, nhưng không thu hồi refresh token cũ phía Backend (cookie bị ghi đè) | low | CMS |
| 3 | Có sẵn từ trước: E2E in cảnh báo Vue `inject() can only be used inside setup()` (cũng có ở ca đăng nhập không liên quan) | low | CMS |
| 4 | Có sẵn từ trước: icon `i-lucide-link-2-off` của alert không hiện trong ảnh chụp dev | low | CMS |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | 2026-12-22 | Không ghi dữ liệu; chỉ gọi `POST /auth/set-password` với token giả trên Backend local | Không đổi |

## 7. Re-run

```bash
npx vitest run src/modules/auth
npx playwright test e2e/Auth.spec.ts
# Backend local đang chạy, rồi: npm run dev
node .playwright-mcp/check-13.mjs .playwright-mcp/t13
```
