---
status: todo
pr:
blocked-by: [12-remove-role-screens, 13-set-password-page]
---

# Invite shop managers by email and manage their invitations

Cross-repo blocked by: be-demo#97

**Đã làm cùng Ticket 15 (nâng Contract `openapi-v0.14.1`).** Form mời chỉ còn ô email, thành công về danh sách và báo "Đã gửi Lời mời"; `409` báo dưới ô email. Danh sách và chi tiết hiện trạng thái Chờ kích hoạt, Vai trò cố định Quản lý shop, và email thay họ tên khi chưa có. Các mục còn lại (cột trạng thái Lời mời, gửi lại Lời mời, sửa email kèm xác nhận, báo khi bật lại Tài khoản chưa có mật khẩu) vẫn mở.

## Yêu cầu

**Vấn đề.** Form tạo Tài khoản nội bộ (`InternalAccountCreateView`, `InternalAccountForm`) đang bắt Admin nhập họ tên và mật khẩu ban đầu. Theo US-1001, Admin chỉ nhập email, người được mời tự đặt mật khẩu qua Lời mời. Trạng thái và luồng: [Backend identity/access rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/07-identity-access.md) §2.2, §2.3, §3.3. API: [Backend identity module](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/architecture/modules/identity.md) §4.4.

**Phạm vi.**

- [ ] Mời: form chỉ có email. `409` hiện "Email đã được sử dụng" ngay dưới ô email (US-1001 AC1). Thành công thì về danh sách và báo "Đã gửi Lời mời".
- [ ] Danh sách Tài khoản nội bộ: cột Trạng thái Tài khoản (Chờ kích hoạt, Hoạt động, Vô hiệu hoá) và trạng thái Lời mời (Đang chờ, Đã chấp nhận, Hết hạn). Chưa có họ tên thì hiện email (US-1001 AC3).
- [ ] Chi tiết: nút "Gửi lại Lời mời" chỉ hiện khi Tài khoản Chờ kích hoạt (AC4).
- [ ] Sửa họ tên và email. Trước khi lưu email mới, hộp xác nhận nói rõ: người đó bị đăng xuất khỏi mọi thiết bị, mật khẩu cũ bị xoá, Lời mời mới gửi tới email mới (AC5).
- [ ] Vô hiệu hoá và bật lại, có hộp xác nhận. Bật lại Tài khoản chưa có mật khẩu thì báo cần gửi lại Lời mời (AC6).
- [ ] Không có thao tác nào trên Tài khoản Admin; Admin không thấy chính mình trong danh sách có thể sửa (AC7).
- [ ] Chỉ Admin thấy menu và route này (theo `permissions`).
- [ ] Test: form mời chỉ một ô; hiển thị cột trạng thái; nút gửi lại chỉ ở Chờ kích hoạt; xác nhận khi đổi email.

**Ngoài phạm vi.** Trang đặt mật khẩu (Ticket 13).

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối; mời → mở thư ở Mailpit → đặt mật khẩu → đăng nhập bằng Tài khoản Quản lý shop.
