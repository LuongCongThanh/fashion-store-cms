---
status: done
pr: 203
blocked-by: []
---

# Add one set-password page for invitations and password resets

Cross-repo blocked by: be-demo#96, be-demo#97

Nhánh Lời mời cần be-demo#97; trang cho link đặt lại chỉ cần be-demo#96.

**Đã làm cùng Ticket 15 (nâng Contract `openapi-v0.14.1`).** Route đổi thành `set-password` (`auth.set-password`) và `ResetPasswordView` gọi `POST /auth/set-password { token, password }`. Các mục trong Phạm vi chưa đánh dấu vẫn còn nguyên: kiểm BR-AUTH-03 từng điều kiện, cấp phiên sau khi đặt, nội dung lỗi link, xoá token khỏi URL.

## Yêu cầu

**Vấn đề.** Backend gộp đặt lại mật khẩu và nhận Lời mời vào một endpoint `POST /auth/set-password { token, password }` và gửi link `{CMS_URL}/set-password?token=…` cho Tài khoản nội bộ. CMS đang có `ResetPasswordView` gọi `POST /auth/reset-password` (bị gỡ). Nghiệp vụ: US-1201, US-1203 và luồng trong [Backend identity/access rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/07-identity-access.md) §3.3, §3.5.

**Phạm vi.**

- [x] Route công khai `set-password` (guest guard như `login`), đọc `token` từ query. Thay route `reset-password` và `ResetPasswordView`.
- [x] Form: mật khẩu và nhập lại. Kiểm ở client theo BR-AUTH-03 (ít nhất 15 ký tự, có chữ hoa, chữ thường, chữ số, ký tự đặc biệt), hiện từng điều kiện còn thiếu; Backend vẫn là nơi kiểm cuối.
- [x] Thành công: Backend cấp phiên như đăng nhập; CMS lưu session và vào trang chủ back-office. Tài khoản chưa có họ tên thì header hiện email (US-1201 AC3).
- [x] Link không còn hiệu lực (`400`): hiện "Link không còn hiệu lực. Nếu bạn được mời, liên hệ Admin để được gửi lại Lời mời; nếu bạn quên mật khẩu, yêu cầu link mới." kèm nút "Yêu cầu link đặt lại" tới `forgot-password`, ghi rõ nút này chỉ dành cho Tài khoản đã đặt mật khẩu: người được mời chưa đặt mật khẩu sẽ không nhận thư nào (US-1203 AC2). Không có nút tự gửi lại Lời mời (US-1201 AC2). Backend trả cùng một mã lỗi cho mọi loại link, nên CMS không tách hai nhánh.
- [x] Không có token trong URL: cùng màn hình link không còn hiệu lực.
- [x] Token không được ghi vào log, analytics hay Web Storage; xoá `token` khỏi thanh địa chỉ sau khi đọc.
- [x] `ForgotPasswordView` giữ thông báo chung (BR-AUTH-01), không đổi.
- [x] Test: component cho kiểm mật khẩu, nhánh thành công, nhánh `400`, thiếu token.

**Ngoài phạm vi.** Danh sách và thao tác Lời mời (Ticket 14).

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [x] Kiểm trên trình duyệt: vi + en, sáng + tối, với link thật từ Mailpit.

## Kết quả

Giao qua PR #203. `ResetPasswordView` được thay bằng `SetPasswordView` trên route `auth.set-password` (không `guestOnly`, quyết định ở G1). Trang hiện 5 điều kiện BR-AUTH-03 khi gõ (`PasswordRequirements`, luật chung `PASSWORD_RULES`). Đặt mật khẩu xong thì mở phiên Backend cấp (`useAuth.setPassword`, dùng chung `openSession` với đăng nhập), xoá dữ liệu của phiên khác nếu có, rồi vào trang chủ. `400` và thiếu token dùng một màn hình "Link không còn hiệu lực" có nút "Yêu cầu link đặt lại". Token chỉ nằm trong memory và rời thanh địa chỉ ngay khi đọc. Traceability thêm `CMS-AUTH-05.a–d` (PASS).

Đặt mật khẩu bằng link Lời mời thật từ Mailpit đã kiểm sau khi giao (vi + en, sáng + tối, 4 Quản lý shop thử trên be-demo local). Refresh token cũ không bị thu hồi khi link mở phiên mới lúc đang đăng nhập (rủi ro thấp, ghi trong report).

## Comments

- 2026-12-22 (ship): Gate verify 13/13 GREEN (lint, typecheck, unit 107/107 module `auth`, E2E `e2e/Auth.spec.ts` 12/12, i18n, docs:check, scope, ac-trace, agents:check, build, format, git-policy:test, `npm test`). Backend local: token giả → `400 invalid_link`, màn hình "Link không còn hiệu lực" đúng ở vi + en, sáng + tối; token rời URL, không có trong Web Storage; Tab/Enter dùng được. Chưa kiểm nhánh thành công bằng link thật: Mailpit cần Docker, đang tắt (AC03 đã chứng minh bằng E2E mock TC-SETPW-003). Route giữ không `guestOnly` (quyết định ở G1). Traceability: thêm `CMS-AUTH-05.a–d`, cả bốn `PASS`. Chi tiết: `.delivery/tickets/13-set-password-page/13-set-password-page-report.md`.
- 2026-12-22 (AC03 thật): Mailpit chạy lại; `npm run db:sync` của be-demo để Admin local khớp `.env`. Mỗi tổ hợp vi/en × sáng/tối: Admin tạo Lời mời (`POST /admin/staff` 201), link lấy từ thư trong Mailpit, CMS đặt mật khẩu (`POST /auth/set-password` 200), vào `/`, header hiện email được mời: 4/4 PASS. Traceability không đổi (`CMS-AUTH-05.b` đã `PASS`). Chi tiết: `.delivery/evidence/13-set-password-page/real-api/AC03-invitation.md`.
