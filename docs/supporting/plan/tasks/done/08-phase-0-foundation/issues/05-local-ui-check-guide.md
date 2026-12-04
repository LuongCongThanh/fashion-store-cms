# Hướng dẫn chạy CMS local để kiểm tra giao diện

Type: task
Status: done
Blocked by: none

Work Item: `P0-FND-CMS-UICHECK` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Nguồn: retro workspace `docs/supporting/research/retros/2026-11-09-to-2026-12-01-earlier-sessions.md` mục 7.

## Mục tiêu và owner

Agent kiểm tra giao diện CMS bằng trình duyệt (Playwright MCP) phải đoán cách đăng nhập: các phiên 09–10/11 ghi `"input[type=email]" does not match any elements` và nhiều lần timeout 30 giây chờ `input[name=email]`. Cách bật mock auth từng nằm trong Ticket đã đóng `docs/supporting/plan/tasks/done/02-login-page/`; nay `src/` không còn mock auth, nên CMS chỉ đăng nhập được với Backend thật. Ảnh chụp lưu ra ngoài repo bị MCP chặn (`outside allowed roots`).

## Công việc

1. Viết `docs/supporting/guides/local-ui-check.md` (ngắn, theo thứ tự làm):
   - Khởi động: `mprocs` ở workspace (Redis, Mailpit, Backend :8080, CMS :3001), hoặc lệnh riêng của CMS nếu Backend đã chạy.
   - Tạo tài khoản Staff/Admin để đăng nhập: lệnh CLI tạo Admin của Backend (xác nhận tên lệnh trong `be-demo/README.md` hoặc `be-demo/test/system/cli-create-admin.e2e-spec.ts`).
   - Trang đăng nhập: route, accessible name của ô email, mật khẩu và nút đăng nhập, lấy từ source hiện tại (`src/features/auth/views/LoginView.vue` hoặc nơi tương đương). Ghi selector theo role và label, không theo CSS.
   - Ảnh chụp và log của Playwright MCP lưu trong `.playwright-mcp/` của repo.
2. Thêm `.playwright-mcp/` vào `.gitignore` nếu chưa có.
3. `AGENTS.md`: một dòng pointer tới `docs/supporting/guides/local-ui-check.md` cho việc kiểm tra giao diện bằng trình duyệt. `docs/README.md` liệt kê file mới.
4. Không đổi code ứng dụng.

## Tiêu chí hoàn tất

- Làm theo tài liệu từ một checkout sạch, đăng nhập được và chụp được một màn hình bằng Playwright MCP; ghi lệnh thực sự chạy vào report.
- `npm run docs:check` (hoặc kiểm tra tài liệu của repo) đạt.

## Tham chiếu

- [Spec task 08](../spec.md)

### 02/12/2026 — report

- Tài liệu mới `docs/supporting/guides/local-ui-check.md`: khởi động (`mprocs`, hoặc `npm run dev` khi Backend đã chạy), tài khoản (`npm run db:seed` của Backend tạo Admin từ `ADMIN_BOOTSTRAP_*`; `npm run cli -- create-admin --email --name` hỏi mật khẩu trên terminal), trang `/login` với selector theo label và role lấy từ `LoginForm.vue` và `vi.json`, ảnh chụp và log trong `.playwright-mcp/`.
- `.gitignore`: thêm `.playwright-mcp/`. `docs/README.md` liệt kê file mới.
- Pointer đặt ở `CLAUDE.md` (mục Repository workflow), không ở `AGENTS.md`: `AGENTS.md` của repo chỉ trỏ sang `CLAUDE.md` và `CLAUDE.md` ghi "Keep repository-wide instructions in this file", nên thêm dòng vào `AGENTS.md` sẽ trái quy ước đó.
- Làm theo tài liệu (02/12/2026): Backend `dev` build bằng `npm run build`, chạy `node dist/main` trên PostgreSQL tạm đã migrate và seed (Admin test), Redis và Mailpit bằng `docker compose`; CMS `npm run dev`. `curl http://localhost:3001/login` trả 200. Script Playwright (`chromium`) điền `getByLabel('Email')`, `getByLabel('Mật khẩu', { exact: true })`, bấm `getByRole('button', { name: 'Đăng nhập', exact: true })`: chuyển sang `/` (Tổng quan, menu Admin), lưu `.playwright-mcp/cms-after-login.png`. Phiên này không có Playwright MCP nên dùng Playwright của repo với đúng các selector đó; selector giống nhau cho MCP.
- `npm run docs:check`, `format:check` đạt. Không đổi code ứng dụng.
