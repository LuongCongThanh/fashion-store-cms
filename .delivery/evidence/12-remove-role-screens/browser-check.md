# Browser check 12-remove-role-screens (2026-12-22)

Môi trường: CMS `npx vite --port 3104` trên HEAD 1b96ca5, Backend local localhost:8080, Playwright headless Chromium 1280×800. Ảnh chụp ở `.playwright-mcp/t12/` (gitignored, không commit).

## Admin (Tài khoản Admin bootstrap, chỉ đọc) — 41/41 PASS

```
PASS [login] admin login leaves /login
PASS [vi-light] theme + lang applied — dark=false lang=vi
PASS [vi-light] sidebar has no role/permission entry — Tổng quan HÀNG HOÁ Sản phẩm Danh mục Danh sách size Bảng màu Voucher QUẢN TRỊ Tài khoản nội bộ | Tổng quan
PASS [vi-light] no link to /roles* — count=0
PASS [vi-light] Admin sees Internal accounts link — count=1
PASS [vi-light] /roles shows 404 — http://localhost:3104/roles
PASS [vi-light] /roles/new shows 404 — http://localhost:3104/roles/new
PASS [vi-light] /roles/r1/edit shows 404 — http://localhost:3104/roles/r1/edit
PASS [vi-light] Internal accounts role column = fixed label — rows=4 hasLabel=true
PASS [vi-light] Internal account detail role = fixed label — dd=Quản lý shop http://localhost:3104/internal-accounts/:id/edit
PASS [vi-light] Profile role = Admin — dd=Admin
PASS [vi-dark] theme + lang applied — dark=true lang=vi
PASS [vi-dark] sidebar has no role/permission entry — Tổng quan HÀNG HOÁ Sản phẩm Danh mục Danh sách size Bảng màu Voucher QUẢN TRỊ Tài khoản nội bộ | Tổng quan
PASS [vi-dark] no link to /roles* — count=0
PASS [vi-dark] Admin sees Internal accounts link — count=1
PASS [vi-dark] /roles shows 404 — http://localhost:3104/roles
PASS [vi-dark] /roles/new shows 404 — http://localhost:3104/roles/new
PASS [vi-dark] /roles/r1/edit shows 404 — http://localhost:3104/roles/r1/edit
PASS [vi-dark] Internal accounts role column = fixed label — rows=4 hasLabel=true
PASS [vi-dark] Internal account detail role = fixed label — dd=Quản lý shop http://localhost:3104/internal-accounts/:id/edit
PASS [vi-dark] Profile role = Admin — dd=Admin
PASS [en-light] theme + lang applied — dark=false lang=en
PASS [en-light] sidebar has no role/permission entry — Dashboard CATALOG Products Category Sizes Colors Vouchers ADMINISTRATION Internal accounts | Dashboard
PASS [en-light] no link to /roles* — count=0
PASS [en-light] Admin sees Internal accounts link — count=1
PASS [en-light] /roles shows 404 — http://localhost:3104/roles
PASS [en-light] /roles/new shows 404 — http://localhost:3104/roles/new
PASS [en-light] /roles/r1/edit shows 404 — http://localhost:3104/roles/r1/edit
PASS [en-light] Internal accounts role column = fixed label — rows=4 hasLabel=true
PASS [en-light] Internal account detail role = fixed label — dd=Shop manager http://localhost:3104/internal-accounts/:id/edit
PASS [en-light] Profile role = Admin — dd=Admin
PASS [en-dark] theme + lang applied — dark=true lang=en
PASS [en-dark] sidebar has no role/permission entry — Dashboard CATALOG Products Category Sizes Colors Vouchers ADMINISTRATION Internal accounts | Dashboard
PASS [en-dark] no link to /roles* — count=0
PASS [en-dark] Admin sees Internal accounts link — count=1
PASS [en-dark] /roles shows 404 — http://localhost:3104/roles
PASS [en-dark] /roles/new shows 404 — http://localhost:3104/roles/new
PASS [en-dark] /roles/r1/edit shows 404 — http://localhost:3104/roles/r1/edit
PASS [en-dark] Internal accounts role column = fixed label — rows=4 hasLabel=true
PASS [en-dark] Internal account detail role = fixed label — dd=Shop manager http://localhost:3104/internal-accounts/:id/edit
PASS [en-dark] Profile role = Admin — dd=Admin
```

Console: 2 lỗi 401 từ `POST /auth/refresh` trên trang đăng nhập trước khi có phiên (hành vi mong đợi).

## Quản lý shop (Tài khoản thử t12-shopmgr-…@example.test) — 33/33 PASS

Lần chạy đầu en-dark đỏ 2 mục do Backend trả 429 (ThrottlerException, nhiều luồng dùng chung Backend); chạy lại riêng en-dark sau 45 giây: 9/9 PASS.

```
PASS [login] shop manager login leaves /login
PASS [vi-light] theme + lang applied — dark=false lang=vi
PASS [vi-light] sidebar has no Admin-only entry — Tổng quan HÀNG HOÁ Sản phẩm Danh mục Danh sách size Bảng màu | Tổng quan
PASS [vi-light] no link to /internal-accounts or /roles — count=0
PASS [vi-light] /internal-accounts blocked (forbidden) — path=/403
PASS [vi-light] /roles shows 404
PASS [vi-light] /roles/new shows 404
PASS [vi-light] /roles/r1/edit shows 404
PASS [vi-light] Profile role = fixed shop manager label — dd=Quản lý shop
PASS [vi-dark] theme + lang applied — dark=true lang=vi
PASS [vi-dark] sidebar has no Admin-only entry — Tổng quan HÀNG HOÁ Sản phẩm Danh mục Danh sách size Bảng màu | Tổng quan
PASS [vi-dark] no link to /internal-accounts or /roles — count=0
PASS [vi-dark] /internal-accounts blocked (forbidden) — path=/403
PASS [vi-dark] /roles shows 404
PASS [vi-dark] /roles/new shows 404
PASS [vi-dark] /roles/r1/edit shows 404
PASS [vi-dark] Profile role = fixed shop manager label — dd=Quản lý shop
PASS [en-light] theme + lang applied — dark=false lang=en
PASS [en-light] sidebar has no Admin-only entry — Dashboard CATALOG Products Category Sizes Colors | Dashboard
PASS [en-light] no link to /internal-accounts or /roles — count=0
PASS [en-light] /internal-accounts blocked (forbidden) — path=/403
PASS [en-light] /roles shows 404
PASS [en-light] /roles/new shows 404
PASS [en-light] /roles/r1/edit shows 404
PASS [en-light] Profile role = fixed shop manager label — dd=Shop manager
PASS [en-dark] theme + lang applied — dark=true lang=en
PASS [en-dark] sidebar has no Admin-only entry — Dashboard CATALOG Products Category Sizes Colors | Dashboard
PASS [en-dark] no link to /internal-accounts or /roles — count=0
PASS [en-dark] /internal-accounts blocked (forbidden) — path=/403
PASS [en-dark] /roles shows 404
PASS [en-dark] /roles/new shows 404
PASS [en-dark] /roles/r1/edit shows 404
PASS [en-dark] Profile role = fixed shop manager label — dd=Shop manager
```
