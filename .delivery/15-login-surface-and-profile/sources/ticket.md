---
status: in-progress
pr:
blocked-by: []
---

# Send X-Client-Surface, read /me, and add my profile and password page

Cross-repo blocked by: be-demo#99, be-demo#100

## Yêu cầu

**Vấn đề.** CMS tự chặn Tài khoản `CUSTOMER` sau khi đăng nhập (`assertCmsUser` trong `useAuth.ts`, trả 403 riêng) và đọc Quyền từ `GET /auth/me`. Theo [Backend identity/access rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/07-identity-access.md), Backend từ chối sai bề mặt ngay ở `POST /auth/login` bằng lỗi chung khi client khai `X-Client-Surface: backoffice` (BR-AUTH-08), gỡ `GET /auth/me` và thêm `GET`/`PATCH /me`, `PUT /me/password`. Chưa có trang để Quản lý shop và Admin tự sửa họ tên, đổi mật khẩu (US-1204), đăng xuất mọi thiết bị (US-1205).

**Phạm vi.**

- [x] API client dùng chung gắn `X-Client-Surface: backoffice` vào **mọi** request.
- [x] Bỏ nhánh tự chặn `CUSTOMER`; lỗi đăng nhập luôn là "Email hoặc mật khẩu không đúng" (US-1202 AC2).
- [x] Đọc Tài khoản và `permissions` từ `GET /me` thay cho `GET /auth/me`.
- [x] Trang "Hồ sơ của tôi" (từ menu tài khoản): sửa họ tên (`PATCH /me`); email và Vai trò chỉ đọc (US-1204 AC1).
- [x] Đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới, nhập lại (BR-AUTH-03). Sai mật khẩu hiện tại: báo dưới ô đó. Thành công: dùng access token mới Backend trả và báo "Các thiết bị khác đã bị đăng xuất".
- [x] Nút "Đăng xuất khỏi mọi thiết bị" (`POST /auth/logout-all`) cạnh nút đăng xuất (US-1205).
- [x] Test: header có trên mọi request; đăng nhập bằng email Khách hàng hiện lỗi chung; đổi mật khẩu giữ phiên hiện tại.

**Ngoài phạm vi.** Trang đặt mật khẩu từ link (Ticket 13).

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối; Admin và Quản lý shop.
