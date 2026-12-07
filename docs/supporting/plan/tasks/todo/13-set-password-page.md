---
status: todo
pr:
blocked-by: []
---

# Add one set-password page for invitations and password resets

Cross-repo blocked by: be-demo#96, be-demo#97

Mỗi Ticket be-demo ở dòng trên phải nằm trong một Contract Version đã phát hành. Nhánh Lời mời cần be-demo#97; trang cho link đặt lại chỉ cần be-demo#96.

Work Item: `P2-IDN-CMS-13` trong Phase 2.

## Yêu cầu

**Vấn đề.** Backend gộp đặt lại mật khẩu và nhận Lời mời vào một endpoint `POST /auth/set-password { token, password }` và gửi link `{CMS_URL}/set-password?token=…` cho Tài khoản nội bộ. CMS đang có `ResetPasswordView` gọi `POST /auth/reset-password` (bị gỡ). Nghiệp vụ: US-1201, US-1203 và luồng ở be-demo `docs/canonical/business/07-identity-access.md` §3.3, §3.5.

**Phạm vi.**

- [ ] Route công khai `set-password` (guest guard như `login`), đọc `token` từ query. Thay route `reset-password` và `ResetPasswordView`.
- [ ] Form: mật khẩu và nhập lại. Kiểm ở client theo BR-AUTH-03 (ít nhất 15 ký tự, có chữ hoa, chữ thường, chữ số, ký tự đặc biệt), hiện từng điều kiện còn thiếu; Backend vẫn là nơi kiểm cuối.
- [ ] Thành công: Backend cấp phiên như đăng nhập; CMS lưu session và vào trang chủ back-office. Tài khoản chưa có họ tên thì header hiện email (US-1201 AC3).
- [ ] Link không còn hiệu lực (`400`): hiện "Link không còn hiệu lực. Nếu bạn được mời, liên hệ Admin để được gửi lại Lời mời; nếu bạn quên mật khẩu, yêu cầu link mới." kèm nút tới `forgot-password`. Không có nút tự gửi lại Lời mời (US-1201 AC2).
- [ ] Không có token trong URL: cùng màn hình link không còn hiệu lực.
- [ ] Token không được ghi vào log, analytics hay Web Storage; xoá `token` khỏi thanh địa chỉ sau khi đọc.
- [ ] `ForgotPasswordView` giữ thông báo chung (BR-AUTH-01), không đổi.
- [ ] Test: component cho kiểm mật khẩu, nhánh thành công, nhánh `400`, thiếu token.

**Ngoài phạm vi.** Danh sách và thao tác Lời mời (Ticket 14).

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối, với link thật từ Mailpit.
