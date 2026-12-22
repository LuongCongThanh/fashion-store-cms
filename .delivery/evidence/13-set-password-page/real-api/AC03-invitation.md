# AC03: Lời mời thật trên be-demo local (2026-12-22)

Kiểm sau khi Mailpit chạy lại; người dùng duyệt các thao tác ghi trên be-demo local (spec Q9): 4 Lời mời Quản lý shop thử, mỗi tổ hợp ngôn ngữ × giao diện một link (link chỉ dùng một lần). Trước đó chạy `npm run db:sync` của be-demo (người dùng duyệt) để Admin local khớp `.env`. Không lưu token, mật khẩu hay credentials.

Mỗi lượt: `GET /health/ready` 200 → Admin local `POST /auth/login` (`X-Client-Surface: backoffice`) 200 → `POST /admin/staff` 201 → thư Lời mời trong Mailpit có link `http://localhost:3001/set-password?token=<redacted>` → CMS: nhập mật khẩu mới + xác nhận, bấm nút đặt mật khẩu → kiểm trang đích và header.

| Ngôn ngữ / giao diện | Email được mời | `POST /auth/set-password` | `html lang` / class `dark` | Trang đích | Header ("Menu tài khoản" / "Account menu") có email |
| --- | --- | --- | --- | --- | --- |
| vi / sáng | `ac03-setpw-1797913988703@example.com` | 200 | vi / không | `/` | có |
| en / sáng | `ac03-setpw-1797914317876@example.com` | 200 | en / không | `/` | có |
| vi / tối | `ac03-setpw-1797914320856@example.com` | 200 | vi / có | `/` | có |
| en / tối | `ac03-setpw-1797914323206@example.com` | 200 | en / có | `/` | có |

Ảnh chụp form và trang chủ: `.playwright-mcp/ac03-real-{form,home}-<locale>-<scheme>.png` (gitignored); lượt vi / sáng đầu tiên chỉ có `.playwright-mcp/ac03-real-home.png`.
