# 15-login-surface-and-profile: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [15-login-surface-and-profile](../../../docs/supporting/plan/tasks/todo/15-login-surface-and-profile.md) — Send X-Client-Surface, read /me, and add my profile and password page |
| Code | `feature/15-login-surface-and-profile` — mã đã có trên `dev` qua `570bc86` (#185); lần giao này không có commit mã |
| Date | 2026-12-22 |
| Mode | lite (không có slice code) |
| Results | unit 691/691 (cả bộ) · e2e không chạy (không đổi spec) · real API không cần · browser check 101/101 (Admin 47, Quản lý shop thử 34, Khách hàng thử 20) |

## 1. Summary

Cả 7 mục `Phạm vi` đã tick và đã giao ở `570bc86`; lần giao này chỉ làm verify gate còn thiếu. Lint, typecheck, docs:check, i18n và cả bộ unit test xanh. Browser check vi + en × sáng + tối: Admin (chỉ xem) 47/47, Quản lý shop thử 34/34 (sửa họ tên, sai mật khẩu hiện tại báo dưới ô, đổi mật khẩu giữ phiên và đăng xuất thiết bị khác, đăng xuất mọi thiết bị). Đăng nhập CMS bằng Khách hàng thử có mật khẩu đúng (tạo ở G2 theo Q4, người dùng duyệt) → lỗi chung, ở lại `/login`, không giữ phiên: 20/20 (BR-AUTH-08).

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | `X-Client-Surface: backoffice` trên mọi request | `httpClient.spec.ts` (có sẵn); browser: 14 + 36 request `/api/v1`, đều có header | Admin, Quản lý shop | ✅ | `evidence/15-login-surface-and-profile/browser-check.md` |
| AC02 | Bỏ chặn `CUSTOMER`; lỗi đăng nhập luôn chung | `LoginView.spec.ts` `shows the same generic message when BE refuses a customer account…`; browser: Khách hàng thử với mật khẩu đúng → 401, lỗi chung giống email lạ, ở lại `/login`, không giữ phiên (4 tổ hợp, 20/20) | Khách hàng thử `t15-customer-…` | ✅ | như trên |
| AC03 | Đọc Tài khoản và `permissions` từ `GET /me` | browser: `GET /me` 5 lần, `GET /auth/me` 0 | Admin | ✅ | như trên |
| AC04 | Hồ sơ: sửa họ tên, email và Vai trò chỉ đọc | browser: Admin và Quản lý shop, `PATCH /me` 200, tên giữ sau reload | Quản lý shop thử | ✅ | như trên |
| AC05 | Đổi mật khẩu; sai mật khẩu hiện tại báo dưới ô; thành công giữ phiên, báo thiết bị khác đã đăng xuất | browser: 400 → lỗi dưới ô, không toast; 200 → thông báo, thiết bị này còn phiên, thiết bị B về Login | Quản lý shop thử | ✅ | như trên |
| AC06 | Nút "Đăng xuất khỏi mọi thiết bị" cạnh nút đăng xuất | browser: menu tài khoản, xác nhận, `POST /auth/logout-all` 200, cả hai thiết bị về Login | Quản lý shop thử | ✅ | như trên |
| AC07 | Test: header, email Khách hàng, đổi mật khẩu giữ phiên | unit có sẵn + browser như trên | — | ✅ | như trên |

Evidence index: `evidence/15-login-surface-and-profile/INDEX.md` (0 dòng: không có test mới được map). Look first: `evidence/15-login-surface-and-profile/browser-check.md`.

### Verification

Gate: `.delivery/15-login-surface-and-profile/logs/gate/verify/summary.md` (GATE GREEN: lint, typecheck, cap:i18n, docs:check, scope, ac-trace). `npm test`: 78 file, 691 test xanh (`.delivery/15-login-surface-and-profile/logs/npm-test.md`). Bỏ qua: E2E (không đổi spec hay view), real API (không có AC display/external), build/format (không đổi mã). a11y: mọi ô của trang Hồ sơ có nhãn (tìm bằng `getByLabel`), menu tài khoản có tên; chưa đi hết bằng bàn phím.

## 3. External requests

Không có.

## 4. Code review

Mode: main, một lượt. Diff từ `sinceRef` (`1b96ca5`) không có mã ứng dụng, chỉ ticket file và `.delivery/`; mã của ticket đã được review trong PR #185.

### 4.1 Standards

Không có finding (không có mã trong diff).

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | missing | — | Chưa có bằng chứng trình duyệt cho email Khách hàng thật (thiếu dữ liệu) | AC02, AC07 | fixed: Khách hàng thử tạo ở G2 (Q4), browser 20/20 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | browser đọc header của từng request | yes | — |
| AC02 | `LoginView.spec.ts` (route-mock) + Khách hàng thử trên Backend thật | yes | Q4 đã giải ở G2 |
| AC04–AC06 | browser đọc response, URL và text | yes | — |

### 4.4 Scope

`check-scope`: GREEN. Không đổi shared file.

### 4.5 Requested changes

Không có.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | Q4: cần một Khách hàng thử có mật khẩu để kiểm BR-AUTH-08 trên trình duyệt | resolved at G2: đã tạo và kiểm 20/20 | — |
| R2 | `POST /auth/refresh` bị 429 lúc khởi động làm trang trắng (thấy khi nhiều luồng dùng chung Backend). Có từ trước, ngoài ticket | medium | ticket riêng (xử lý lỗi) |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| `t12-shopmgr-1797936414611@example.test` (Backend local, tạo ở ticket 12) | 2026-12-22 | đổi họ tên, đổi mật khẩu, đăng xuất mọi thiết bị | active, không còn phiên |
| `t15-customer-1797955179613@example.test` (Backend local, Khách hàng thử, người dùng duyệt ở G2) | 2026-12-22 | đăng ký, đặt mật khẩu qua Mailpit, đăng nhập storefront một lần để kiểm mật khẩu | active |

## 7. Re-run

```bash
npx vite --port 3105 --strictPort   # nền, dừng theo PID sau khi kiểm
# script tạm nằm ngoài repo (scratchpad của phiên giao), không commit
node <scratchpad>/browser/t15/check-admin.mjs
node <scratchpad>/browser/t15/check-shop.mjs                # ghi lên Tài khoản thử
node <scratchpad>/browser/t15/provision-customer.mjs        # tạo Khách hàng thử (ghi, cần duyệt)
node <scratchpad>/browser/t15/check-customer-login.mjs
"$HOME/.agents/skills/delivering-tickets/bin/dt" slice-gate --key 15-login-surface-and-profile --label verify --trace
npm test
```
