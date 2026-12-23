# E2E và dev server

- **Route glob của Playwright bắt nhầm module Vite.** `page.route('**/api/**')` khớp cả module nguồn mà Vite phục vụ, như `/src/modules/<module>/api/...`, nên trang không tải được code. Mock theo pathname: `page.route((url) => url.pathname.startsWith('/api/'), ...)`. (01-12)
- **Vite 8 chỉ cho một dev server mỗi project.** Một dev server còn sót trên cổng 3001 giữ khóa của Vite và chặn `webServer` của Playwright. Dừng dev server theo PID ngay sau browser check, rồi kiểm tra cổng 3001 trống trước lần chạy sau. (01-10, 01-12)
- **`webServer` của Playwright không lên khi người dùng đang chạy dev server trên 3001** — cause: khoá Vite của project đã bị dev server đó giữ, mà dev server ấy phải giữ nguyên. Fix: tự chạy vite cho E2E với env của `playwright.config.ts`: `VITE_API_BASE_URL=/api VITE_MOCK_AUTH=false npx vite --port 4174 --strictPort --bypass-lock`. (17-04, 17-05)
- **E2E xanh giả** — cause: `reuseExistingServer` dùng lại vite sót trên 4174 có base API `/api/v1` thay vì `/api` của config. Fix: mock theo đuôi path (`/admin/<resource>`), và kiểm 4174 trống trước E2E. (17-05)
- **"Found another Vite dev process"** — cause: Vite hoặc Playwright bị dừng đột ngột, để lại `node_modules/.vite/lock/<hash>.json`. Fix: xoá file chỉ sau khi chắc PID trong file đã chết. (17-08)
