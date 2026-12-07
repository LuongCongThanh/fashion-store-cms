# 02 — Đăng nhập, session và quyền trên API thật

Status: needs-triage
Blocked by: none
Cross-repo blocked by: cms#12, cms#13, cms#14, cms#15, be-demo#94, be-demo#95, be-demo#96, be-demo#97, be-demo#98, be-demo#99, be-demo#100

Điều kiện bắt đầu: Ticket CMS [12](../../12-remove-role-screens.md), [13](../../13-set-password-page.md), [14](../../14-staff-invitations.md), [15](../../15-login-surface-and-profile.md) đã `done`; be-demo Ticket 94–100 đã phát hành trong một Contract Version.

Work Item `P2-IDN-CMS`. Hành trình J7 (phần CMS) ở workspace `docs/canonical/testing/critical-journeys.md`.

## Công việc

Accounts và roles đã hoàn tất chuyển cấu trúc (06/09). Viết lại ngày 2026-12-07 theo ADR 0022 của be-demo (hai Vai trò cố định, Lời mời, `X-Client-Surface`, `/me`): issue này chỉ còn là bước nghiệm thu trên Backend thật sau khi Ticket CMS 12–15 xong; màn hình mới nằm ở các Ticket đó.

## Tiêu chí hoàn tất

- [ ] Đăng nhập, refresh khi access token hết hạn, đăng xuất; refresh lỗi thì về trang đăng nhập, không vòng lặp.
- [ ] Menu và hành động ẩn hoặc khoá theo `permissions` từ `GET /me`; Quản lý shop gọi hành động chỉ Admin được thì Backend trả 403 và CMS hiện lỗi, không đổi dữ liệu (J7).
- [ ] Admin mời Quản lý shop, người được mời đặt mật khẩu từ thư ở Mailpit và đăng nhập được; đổi email, vô hiệu hoá, bật lại chạy đúng trên API thật.
- [ ] Tài khoản Khách hàng đăng nhập CMS nhận lỗi chung như sai mật khẩu (Backend từ chối nhờ `X-Client-Surface`).
- [ ] Quên mật khẩu → link đặt lại → đăng nhập bằng mật khẩu mới; mọi phiên cũ bị đăng xuất.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments
