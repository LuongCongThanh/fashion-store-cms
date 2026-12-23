# E2E và dev server

- **Route glob của Playwright bắt nhầm module Vite.** `page.route('**/api/**')` khớp cả module nguồn mà Vite phục vụ, như `/src/modules/<module>/api/...`, nên trang không tải được code. Mock theo pathname: `page.route((url) => url.pathname.startsWith('/api/'), ...)`. (01-12)
- **Vite 8 chỉ cho một dev server mỗi project.** Một dev server còn sót trên cổng 3001 giữ khóa của Vite và chặn `webServer` của Playwright. Dừng dev server theo PID ngay sau browser check, rồi kiểm tra cổng 3001 trống trước lần chạy sau. (01-10, 01-12)
- **Dev server của người dùng trên 3001 vẫn cần giữ.** Tự chạy vite cho E2E với env của `playwright.config.ts`: `VITE_API_BASE_URL=/api VITE_MOCK_AUTH=false npx vite --port 4174 --strictPort --bypass-lock`. (17-04, 17-05)
- **E2E xanh giả.** `reuseExistingServer` dùng lại vite sót trên 4174 dù base API khác; config (như CI) đặt `VITE_API_BASE_URL=/api`, dev dùng `/api/v1`. Mock theo đuôi path (`/admin/<resource>`), không theo `/api/v1/...`, và kiểm 4174 trống trước E2E. (17-05)
- **"Found another Vite dev process"** sau khi Vite hoặc Playwright bị dừng đột ngột: file `node_modules/.vite/lock/<hash>.json` còn sót. Xoá chỉ sau khi chắc PID trong file đã chết. (17-08)
