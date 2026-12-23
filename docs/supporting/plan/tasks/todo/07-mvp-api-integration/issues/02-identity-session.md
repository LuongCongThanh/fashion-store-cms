# 02 — Đăng nhập, session và quyền trên API thật

Status: ready-for-agent
Blocked by: none
CMS blocked by: cms#12, cms#13, cms#14, cms#15
Cross-repo blocked by: be-demo#94, be-demo#96, be-demo#97, be-demo#99, be-demo#100

Ticket CMS: [12](../../../done/12-remove-role-screens.md), [13](../../../done/13-set-password-page.md), [14](../../../done/14-staff-invitations.md), [15](../../../done/15-login-surface-and-profile.md).

## Công việc

Nghiệm thu đăng nhập, session và Quyền trên Backend thật sau khi Ticket CMS 12–15 xong; màn hình mới nằm ở các Ticket đó. Accounts và roles đã hoàn tất chuyển cấu trúc (06/09).

## Tiêu chí hoàn tất

- [ ] Đăng nhập, refresh khi access token hết hạn, đăng xuất; refresh lỗi thì về trang đăng nhập, không vòng lặp.
- [ ] Menu và hành động ẩn hoặc khoá theo `permissions` từ `GET /me`; Quản lý shop gọi hành động chỉ Admin được thì Backend trả 403 và CMS hiện lỗi, không đổi dữ liệu.
- [x] Admin mời Quản lý shop, người được mời đặt mật khẩu từ thư ở Mailpit và đăng nhập được; đổi email, vô hiệu hoá, bật lại chạy đúng trên API thật. Đã chạy thật ở Ticket [13](../../../done/13-set-password-page.md) (#203) và [14](../../../done/14-staff-invitations.md) (#211).
- [x] Tài khoản Khách hàng đăng nhập CMS nhận lỗi chung như sai mật khẩu (Backend từ chối nhờ `X-Client-Surface`). Đã chạy thật ở Ticket [15](../../../done/15-login-surface-and-profile.md) (#210).
- [ ] Quên mật khẩu → link đặt lại → đăng nhập bằng mật khẩu mới; mọi phiên cũ bị đăng xuất.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments

- 2026-12-07: viết lại theo ADR 0022 của be-demo (hai Vai trò cố định, Lời mời, `X-Client-Surface`, `/me`); bỏ tiêu chí gán Vai trò qua API thật.
- 2026-12-23: đối chiếu blocker. Ticket CMS 12–15 đã ở `done/` (#203, #207, #210, #211). Backend Ticket 94, 96, 97, 99, 100 đã ở `done/` của be-demo. Issue này không còn blocker; Contract CMS đang pin là `openapi-v0.22.0` (từ Ticket 16, #212). Status giữ `needs-triage` tới khi triage.
- 2026-12-23 (triage): tiêu chí 3 và 4 đã có bằng chứng trên Backend thật từ Ticket 13–15, đã tick. Còn lại: (1) refresh khi access token hết hạn và khi refresh lỗi mới có unit test (`httpClient.spec.ts`); (2) menu và route theo `permissions` đã chạy thật ở Ticket 12 và 14, nhưng chưa gọi thẳng một hành động chỉ Admin được để thấy Backend trả 403; (3) quên mật khẩu mới có E2E mock (Ticket 13); (4) chưa có report gộp ghi `openapi-v0.22.0`. Bằng chứng cũ chạy trên `openapi-v0.14.1`. Status: `ready-for-agent`. Lỗi trang trắng khi refresh bị `429` theo dõi riêng ở [Ticket 19](../../19-refresh-throttled-blank-page.md).
