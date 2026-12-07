---
status: todo
pr:
blocked-by: []
---

# Send X-Client-Surface, read /me, and add my profile and password page

Cross-repo blocked by: be-demo Ticket 99 (`99-client-surface-header`), Ticket 100 (`100-me-for-every-account`) và Contract Version chứa cả hai.

Work Item: `P2-IDN-CMS-15` trong Phase 2.

## Yêu cầu

**Vấn đề.** CMS tự chặn Tài khoản `CUSTOMER` sau khi đăng nhập (`assertCmsUser` trong `useAuth.ts`, trả 403 riêng) và đọc Quyền từ `GET /auth/me`. Backend nay từ chối sai bề mặt ngay ở `POST /auth/login` bằng lỗi chung khi client khai `X-Client-Surface: backoffice` (BR-AUTH-08), gỡ `GET /auth/me` và thêm `GET`/`PATCH /me`, `PUT /me/password`. Chưa có trang để Quản lý shop và Admin tự sửa họ tên, đổi mật khẩu (US-1204), đăng xuất mọi thiết bị (US-1205).

**Phạm vi.**

- [ ] API client dùng chung gắn `X-Client-Surface: backoffice` vào **mọi** request.
- [ ] Bỏ nhánh tự chặn `CUSTOMER`; lỗi đăng nhập luôn là "Email hoặc mật khẩu không đúng" (US-1202 AC2).
- [ ] Đọc Tài khoản và `permissions` từ `GET /me` thay cho `GET /auth/me`.
- [ ] Trang "Hồ sơ của tôi" (từ menu tài khoản): sửa họ tên (`PATCH /me`); email và Vai trò chỉ đọc (US-1204 AC1).
- [ ] Đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới, nhập lại (BR-AUTH-03). Sai mật khẩu hiện tại: báo dưới ô đó. Thành công: dùng access token mới Backend trả và báo "Các thiết bị khác đã bị đăng xuất".
- [ ] Nút "Đăng xuất khỏi mọi thiết bị" (`POST /auth/logout-all`) cạnh nút đăng xuất (US-1205).
- [ ] Test: header có trên mọi request; đăng nhập bằng email Khách hàng hiện lỗi chung; đổi mật khẩu giữ phiên hiện tại.

**Ngoài phạm vi.** Trang đặt mật khẩu từ link (Ticket 13).

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối; Admin và Quản lý shop.
