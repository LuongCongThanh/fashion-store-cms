# Browser check 15-login-surface-and-profile (2026-12-22)

Môi trường: CMS `npx vite --port 3105` trên HEAD 1b96ca5, Backend local localhost:8080, Playwright headless Chromium 1280×800. Script và ảnh chụp nằm ngoài repo (scratchpad của phiên giao, không commit).

## Admin bootstrap (chỉ xem, không submit) — 47/47 PASS

```
PASS [login] Admin login leaves /login
PASS [vi-light] profile page renders
PASS [vi-light] theme + lang applied — dark=false
PASS [vi-light] full name is an editable input
PASS [vi-light] email shown read-only — dd has an email
PASS [vi-light] role read-only = Admin — dd=Admin
PASS [vi-light] Save disabled while name unchanged
PASS [vi-light] password field "Mật khẩu hiện tại" labelled
PASS [vi-light] password field "Mật khẩu mới" labelled
PASS [vi-light] password field "Xác nhận mật khẩu mới" labelled
PASS [vi-light] user menu: My profile, Sign out, Sign out of all devices — Hồ sơ của tôi / Đăng xuất / Đăng xuất khỏi mọi thiết bị
PASS [vi-light] logout-all next to logout — idx 1/2
PASS [vi-dark] profile page renders
PASS [vi-dark] theme + lang applied — dark=true
PASS [vi-dark] full name is an editable input
PASS [vi-dark] email shown read-only — dd has an email
PASS [vi-dark] role read-only = Admin — dd=Admin
PASS [vi-dark] Save disabled while name unchanged
PASS [vi-dark] password field "Mật khẩu hiện tại" labelled
PASS [vi-dark] password field "Mật khẩu mới" labelled
PASS [vi-dark] password field "Xác nhận mật khẩu mới" labelled
PASS [vi-dark] user menu: My profile, Sign out, Sign out of all devices — Hồ sơ của tôi / Đăng xuất / Đăng xuất khỏi mọi thiết bị
PASS [vi-dark] logout-all next to logout — idx 1/2
PASS [en-light] profile page renders
PASS [en-light] theme + lang applied — dark=false
PASS [en-light] full name is an editable input
PASS [en-light] email shown read-only — dd has an email
PASS [en-light] role read-only = Admin — dd=Admin
PASS [en-light] Save disabled while name unchanged
PASS [en-light] password field "Current password" labelled
PASS [en-light] password field "New password" labelled
PASS [en-light] password field "Confirm new password" labelled
PASS [en-light] user menu: My profile, Sign out, Sign out of all devices — My profile / Sign out / Sign out of all devices
PASS [en-light] logout-all next to logout — idx 1/2
PASS [en-dark] profile page renders
PASS [en-dark] theme + lang applied — dark=true
PASS [en-dark] full name is an editable input
PASS [en-dark] email shown read-only — dd has an email
PASS [en-dark] role read-only = Admin — dd=Admin
PASS [en-dark] Save disabled while name unchanged
PASS [en-dark] password field "Current password" labelled
PASS [en-dark] password field "New password" labelled
PASS [en-dark] password field "Confirm new password" labelled
PASS [en-dark] user menu: My profile, Sign out, Sign out of all devices — My profile / Sign out / Sign out of all devices
PASS [en-dark] logout-all next to logout — idx 1/2
PASS [all] X-Client-Surface: backoffice on every /api/v1 request (14)
PASS [all] account read from GET /me, never GET /auth/me — /me=5 /auth/me=0
distinct API calls: POST /api/v1/auth/refresh, POST /api/v1/auth/login, GET /api/v1/me, GET /api/v1/admin/products
```

## Quản lý shop thử (t12-shopmgr-…@example.test) — 34/34 PASS

```
PASS [login] shop manager login leaves /login
PASS [vi-light] profile page renders
PASS [vi-light] theme + lang applied
PASS [vi-light] role read-only = Quản lý shop label — dd=Quản lý shop
PASS [vi-light] email read-only = test account
PASS [vi-light] user menu has Sign out and Sign out of all devices side by side — Hồ sơ của tôi / Đăng xuất / Đăng xuất khỏi mọi thiết bị
PASS [vi-light] rename: PATCH /me succeeds — status=200
PASS [vi-light] rename: new name kept after reload
PASS [vi-light] rename: account menu shows the new name
PASS [en-light] profile page renders
PASS [en-light] theme + lang applied
PASS [en-light] role read-only = Quản lý shop label — dd=Shop manager
PASS [en-light] email read-only = test account
PASS [en-light] user menu has Sign out and Sign out of all devices side by side — My profile / Sign out / Sign out of all devices
PASS [en-light] wrong current password: message under the field — status=400
PASS [en-light] wrong current password: no toast — toast matches=0
PASS [vi-dark] profile page renders
PASS [vi-dark] theme + lang applied
PASS [vi-dark] role read-only = Quản lý shop label — dd=Quản lý shop
PASS [vi-dark] email read-only = test account
PASS [vi-dark] user menu has Sign out and Sign out of all devices side by side — Hồ sơ của tôi / Đăng xuất / Đăng xuất khỏi mọi thiết bị
PASS [vi-dark] change password: PUT /me/password succeeds — status=200
PASS [vi-dark] change password: says other devices were signed out
PASS [vi-dark] change password: this device still signed in after reload — /profile
PASS [vi-dark] change password: other device sent to Login — /login
PASS [en-dark] profile page renders
PASS [en-dark] theme + lang applied
PASS [en-dark] role read-only = Quản lý shop label — dd=Shop manager
PASS [en-dark] email read-only = test account
PASS [en-dark] user menu has Sign out and Sign out of all devices side by side — My profile / Sign out / Sign out of all devices
PASS [en-dark] logout-all: POST /auth/logout-all succeeds — status=200
PASS [en-dark] logout-all: this device at Login — /login
PASS [en-dark] logout-all: other device at Login — /login
PASS [all] X-Client-Surface: backoffice on every /api/v1 request (36)
writes: PATCH /me 200, PUT /me/password (wrong current) 400, PUT /me/password 200, POST /auth/logout-all 200
distinct API calls: POST /api/v1/auth/refresh, POST /api/v1/auth/login, GET /api/v1/me, GET /api/v1/admin/products, PATCH /api/v1/me, PUT /api/v1/me/password, POST /api/v1/auth/logout-all
```

## Đăng nhập bằng Khách hàng thật (BR-AUTH-08) — 20/20 PASS

Lần đầu (trước G2), Backend local không có Khách hàng nào nên chỉ kiểm được email không tồn tại (4/4 thông báo chung). Ở G2, người dùng cho tạo một Khách hàng thử. Lúc 23:00, sau khi Backend local chạy lại, đã tạo `t15-customer-1797955179613@example.test`:

- `POST /auth/register` (bề mặt storefront) → 202.
- Link kích hoạt trong Mailpit → `POST /auth/set-password` → 200.

Mật khẩu chỉ nằm trong scratchpad, không in ra và không commit. Kiểm chứng mật khẩu đúng: `POST /auth/login` với `X-Client-Surface: storefront` → 200.

CMS (`backoffice`), cùng email và mật khẩu đúng đó, vi + en × sáng + tối:

```
PASS [vi-light] real Customer credentials: generic message, stays on /login — status=401
PASS [vi-light] same message as an unknown email — status unknown=401
PASS [vi-light] no session kept after the Customer attempt — storage keys=0
PASS [vi-light] theme and locale applied
PASS [vi-light] no console error beyond the 401 response — 5 console errors
PASS [vi-dark] real Customer credentials: generic message, stays on /login — status=401
PASS [vi-dark] same message as an unknown email — status unknown=401
PASS [vi-dark] no session kept after the Customer attempt — storage keys=0
PASS [vi-dark] theme and locale applied
PASS [vi-dark] no console error beyond the 401 response — 7 console errors
PASS [en-light] real Customer credentials: generic message, stays on /login — status=401
PASS [en-light] same message as an unknown email — status unknown=401
PASS [en-light] no session kept after the Customer attempt — storage keys=0
PASS [en-light] theme and locale applied
PASS [en-light] no console error beyond the 401 response — 5 console errors
PASS [en-dark] real Customer credentials: generic message, stays on /login — status=401
PASS [en-dark] same message as an unknown email — status unknown=401
PASS [en-dark] no session kept after the Customer attempt — storage keys=0
PASS [en-dark] theme and locale applied
PASS [en-dark] no console error beyond the 401 response — 7 console errors
```

Ghi chú:

- Các "console errors" đều là dòng `Failed to load resource` của response 401 (và 429 trước khi thử lại), không có lỗi ứng dụng.
- "storage keys" đếm khoá Web Storage có `token`/`session`/`auth` cộng với cookie. Sau lần thử chỉ còn `vue-router:scroll` và các khoá devtools hoặc tuỳ chọn, không có cookie.
- Backend dùng chung với hai luồng khác nên `POST /auth/login` thỉnh thoảng trả 429. Script đợi 30 giây rồi thử lại.
