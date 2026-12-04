# 02 — Đăng nhập, session và quyền trên API thật

Status: needs-triage
Blocked by: none
Cross-repo blocked by: none

Work Item `P2-IDN-CMS`. Hành trình J7 (phần CMS) ở workspace `docs/canonical/testing/critical-journeys.md`.

## Công việc

Accounts và roles đã hoàn tất chuyển cấu trúc (06/09); kiểm đăng nhập, refresh, đăng xuất và phân quyền của Tài khoản nội bộ trên Backend thật.

## Tiêu chí hoàn tất

- [ ] Đăng nhập, refresh khi access token hết hạn, đăng xuất; refresh lỗi thì về trang đăng nhập, không vòng lặp.
- [ ] Menu và hành động ẩn hoặc khoá theo quyền từ `auth/me`; Staff gọi hành động chỉ Admin được thì Backend trả 403 và CMS hiện lỗi, không đổi dữ liệu (J7).
- [ ] Admin quản lý Tài khoản nội bộ và gán Vai trò qua API thật (be-demo task 17, 18).
- [ ] Tài khoản Khách hàng không đăng nhập được CMS.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments
