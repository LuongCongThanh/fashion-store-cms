# Kiểm tra giao diện CMS bằng trình duyệt ở máy local

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../README.md).

Dành cho người và agent cần mở CMS thật trong trình duyệt (Playwright MCP hoặc Playwright), đăng nhập và chụp màn hình. CMS không còn mock auth: chỉ đăng nhập được với Backend thật.

## 1. Khởi động

Ở repo workspace `fashion-store`:

```bash
mprocs          # Redis, Mailpit, Backend :8080, CMS :3001, Storefront :3000
```

Chỉ cần CMS khi Backend đã chạy ở cổng 8080: trong repo này `npm run dev` (http://localhost:3001; Vite proxy `/api/v1` sang `http://localhost:8080`).

Kiểm Backend đã sẵn sàng: `curl -f http://localhost:8080/api/v1/health/ready`.

## 2. Tài khoản để đăng nhập

Backend tạo Admin khi seed, từ `ADMIN_BOOTSTRAP_EMAIL` và `ADMIN_BOOTSTRAP_PASSWORD` trong `be-demo/.env`:

```bash
cd ../be-demo && npm run db:seed     # upsert Admin; không ghi đè mật khẩu đã đổi
```

Cần thêm một Admin khác: `npm run build && npm run cli -- create-admin --email <email> --name <name>` trong `be-demo` (lệnh hỏi mật khẩu trên terminal, nên người chạy, không phải agent). Tài khoản Staff tạo trong CMS ở **Quản trị > Tài khoản nội bộ** sau khi đăng nhập bằng Admin.

Không ghi mật khẩu thật vào tài liệu, commit hay prompt.

## 3. Đăng nhập

Trang: http://localhost:3001/login (route `auth.login`, `src/modules/auth/auth.routes.ts`). Form ở `src/modules/auth/lib/components/LoginForm.vue`, nhãn từ `src/i18n/locales/vi.json` (`auth.login.*`).

| Phần tử | Selector (role và label, không theo CSS) |
|---|---|
| Ô email | `getByLabel('Email')` |
| Ô mật khẩu | `getByLabel('Mật khẩu', { exact: true })` (nút "Hiện mật khẩu" cũng chứa chữ này) |
| Nút đăng nhập | `getByRole('button', { name: 'Đăng nhập', exact: true })` |

Đăng nhập xong, trang chuyển khỏi `/login` sang `/` (Tổng quan). Tài khoản không phải Staff/Admin nhận thông báo "Tài khoản này không có quyền truy cập CMS.".

## 4. Ảnh chụp và log

Playwright MCP chỉ ghi được vào thư mục trong repo. Lưu ảnh chụp và log vào `.playwright-mcp/` ở gốc repo (đã có trong `.gitignore`), ví dụ `.playwright-mcp/cms-after-login.png`. Không commit thư mục này.
