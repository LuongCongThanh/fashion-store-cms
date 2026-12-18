# E2E và dev server

- **Route glob của Playwright bắt nhầm module Vite.** `page.route('**/api/**')` khớp cả module nguồn mà Vite phục vụ, như `/src/modules/<module>/api/...`, nên trang không tải được code. Mock theo pathname: `page.route((url) => url.pathname.startsWith('/api/'), ...)`. (01-12)
- **Vite 8 chỉ cho một dev server mỗi project.** Một dev server còn sót trên cổng 3001 giữ khóa của Vite và chặn `webServer` của Playwright. Dừng dev server theo PID ngay sau browser check, rồi kiểm tra cổng 3001 trống trước lần chạy sau. (01-10, 01-12)
