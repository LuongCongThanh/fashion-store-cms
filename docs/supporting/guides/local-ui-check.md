# Kiểm tra giao diện CMS bằng trình duyệt ở máy local

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../README.md).

Dành cho người và agent cần mở CMS trong trình duyệt (Playwright MCP hoặc Playwright), đăng nhập và chụp màn hình. CMS dùng Backend thật; repo này không khởi động hoặc seed Backend.

## 1. Khởi động CMS

Khởi động Backend riêng theo hướng dẫn của [repo Backend](https://github.com/LuongCongThanh/be-demo) và chờ health check thành công:

```bash
curl -f http://localhost:8080/api/v1/health/ready
```

Từ root repo CMS:

```bash
npm run dev
```

Mở http://localhost:3001. Vite proxy `/api/v1` sang `http://localhost:8080`.

## 2. Tài khoản để đăng nhập

Dùng tài khoản Admin local được tạo theo hướng dẫn của Backend. Cách cấu hình bootstrap credentials và seed thuộc [repo Backend](https://github.com/LuongCongThanh/be-demo); không ghi mật khẩu thật vào tài liệu, commit hay prompt.

Cần thêm Tài khoản Staff thì tạo trong CMS tại **Quản trị > Tài khoản nội bộ** sau khi đăng nhập bằng Admin.

## 3. Đăng nhập

Trang: http://localhost:3001/login (route `auth.login`, `src/modules/auth/auth.routes.ts`). Form ở `src/modules/auth/lib/components/LoginForm.vue`, nhãn từ `src/i18n/locales/vi.json` (`auth.login.*`).

| Phần tử | Selector (role và label, không theo CSS) |
|---|---|
| Ô email | `getByLabel('Email')` |
| Ô mật khẩu | `getByLabel('Mật khẩu', { exact: true })` (nút "Hiện mật khẩu" cũng chứa chữ này) |
| Nút đăng nhập | `getByRole('button', { name: 'Đăng nhập', exact: true })` |

Đăng nhập xong, trang chuyển khỏi `/login` sang `/` (Tổng quan). Tài khoản Khách hàng bị Backend từ chối (CMS gửi `X-Client-Surface: backoffice`) và nhận cùng thông báo "Email hoặc mật khẩu không đúng" như sai mật khẩu.

## 4. Ảnh chụp và log

Playwright MCP chỉ ghi được vào thư mục trong repo. Lưu ảnh chụp và log vào `.playwright-mcp/` ở gốc repo (đã có trong `.gitignore`), ví dụ `.playwright-mcp/cms-after-login.png`. Không commit thư mục này.
