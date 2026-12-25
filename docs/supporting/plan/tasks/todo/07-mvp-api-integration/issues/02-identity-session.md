# 02 — Đăng nhập, session và quyền trên API thật

Status: done
PR: #226, #229
Blocked by: none
CMS blocked by: cms#12, cms#13, cms#14, cms#15
Cross-repo blocked by: be-demo#94, be-demo#96, be-demo#97, be-demo#99, be-demo#100

Ticket CMS: [12](../../../done/12-remove-role-screens.md), [13](../../../done/13-set-password-page.md), [14](../../../done/14-staff-invitations.md), [15](../../../done/15-login-surface-and-profile.md).

## Công việc

Nghiệm thu đăng nhập, session và Quyền trên Backend thật sau khi Ticket CMS 12–15 xong; màn hình mới nằm ở các Ticket đó. Accounts và roles đã hoàn tất chuyển cấu trúc (06/09).

## Tiêu chí hoàn tất

- [x] Đăng nhập, refresh khi access token hết hạn, đăng xuất; refresh lỗi thì về trang đăng nhập, không vòng lặp.
- [x] Menu và hành động ẩn hoặc khoá theo `permissions` từ `GET /me`; Quản lý shop gọi hành động chỉ Admin được thì Backend trả 403 và CMS hiện lỗi, không đổi dữ liệu.
- [x] Admin mời Quản lý shop, người được mời đặt mật khẩu từ thư ở Mailpit và đăng nhập được; đổi email, vô hiệu hoá, bật lại chạy đúng trên API thật. Đã chạy thật ở Ticket [13](../../../done/13-set-password-page.md) (#203) và [14](../../../done/14-staff-invitations.md) (#211).
- [x] Tài khoản Khách hàng đăng nhập CMS nhận lỗi chung như sai mật khẩu (Backend từ chối nhờ `X-Client-Surface`). Đã chạy thật ở Ticket [15](../../../done/15-login-surface-and-profile.md) (#210).
- [x] Quên mật khẩu → link đặt lại → đăng nhập bằng mật khẩu mới; mọi phiên cũ bị đăng xuất.
- [x] Report ghi Contract Version, lệnh và kết quả.

## Kết quả

Cả sáu tiêu chí đạt trên be-demo local: tiêu chí 1, 2, 5 và 6 với `openapi-v0.22.0`. PR #226 ghi lượt chạy thật và tìm ra lỗi đăng xuất khi access token đã hết hạn; [Ticket 23](../../../done/23-logout-expired-token-keeps-session.md) (#229) sửa lỗi đó và chạy lại bước R5 xanh.

Tiêu chí 3 và 4 lấy bằng chứng từ Ticket 13–15 trên `openapi-v0.14.1`, không chạy lại trên `openapi-v0.22.0`. Còn theo dõi riêng: [Ticket 19](../../19-refresh-throttled-blank-page.md) (trang trắng khi refresh bị `429` lúc khởi động) và [Ticket 24](../../24-clear-account-data-on-session-expiry.md) (dữ liệu còn lại khi hết phiên giữa chừng). Các dòng `PARTIAL` về phiên và Quyền trong [traceability.md](../../../../../../canonical/testing/traceability.md) giữ nguyên.

## Comments

- 2026-12-07: viết lại theo ADR 0022 của be-demo (hai Vai trò cố định, Lời mời, `X-Client-Surface`, `/me`); bỏ tiêu chí gán Vai trò qua API thật.
- 2026-12-23: đối chiếu blocker. Ticket CMS 12–15 đã ở `done/` (#203, #207, #210, #211). Backend Ticket 94, 96, 97, 99, 100 đã ở `done/` của be-demo. Issue này không còn blocker; Contract CMS đang pin là `openapi-v0.22.0` (từ Ticket 16, #212). Status giữ `needs-triage` tới khi triage.
- 2026-12-23 (triage): tiêu chí 3 và 4 đã có bằng chứng trên Backend thật từ Ticket 13–15, đã tick. Còn lại: (1) refresh khi access token hết hạn và khi refresh lỗi mới có unit test (`httpClient.spec.ts`); (2) menu và route theo `permissions` đã chạy thật ở Ticket 12 và 14, nhưng chưa gọi thẳng một hành động chỉ Admin được để thấy Backend trả 403; (3) quên mật khẩu mới có E2E mock (Ticket 13); (4) chưa có report gộp ghi `openapi-v0.22.0`. Bằng chứng cũ chạy trên `openapi-v0.14.1`. Status: `ready-for-agent`. Lỗi trang trắng khi refresh bị `429` theo dõi riêng ở [Ticket 19](../../19-refresh-throttled-blank-page.md).
- 2026-12-24: chạy thật trên be-demo local, `openapi-v0.22.0`; [report](../../../../../../../.delivery/tickets/07-02-identity-session/07-02-identity-session-report.md). Tiêu chí 2, 5, 6 đạt. **Tiêu chí 1 chưa đạt:** đăng nhập, refresh khi token hết hạn thật (đúng một refresh), refresh lỗi về Login không vòng lặp, và đăng xuất khi token còn hạn đều đạt; nhưng đăng xuất khi access token đã hết hạn không thu hồi phiên ở Backend, tải lại trang là vào lại tài khoản cũ. Lỗi này theo dõi ở [Ticket 23](../../../done/23-logout-expired-token-keeps-session.md); issue này còn mở tới khi Ticket 23 xong và bước R5 chạy lại xanh. Để lại trên Backend local hai Tài khoản thử không xoá được: `t0702-exp-1798097959007-…` và `t0702-mgr-1798097959007-…`.
- 2026-12-24 (ship): người dùng duyệt mở PR với tiêu chí 1 còn mở. Đã chạy: script API thật R0–R8 (chỉ R5 đỏ); 7 file spec có sẵn về phiên và Quyền (80/80); `npm run lint`, `typecheck`, `cap:i18n`, `docs:check` xanh. Không chạy E2E vì không đổi mã. Traceability: đổi CMS-AUTH-02.a, 02.b, 03.a, CMS-PERM-01.a, 03.a; thêm CMS-AUTH-03.c, 06.a. Người dùng quyết: đăng xuất gặp lỗi mạng, `5xx` hoặc `429` thì vẫn về Login và báo phiên có thể chưa đóng (Ticket 23); dữ liệu còn lại khi hết phiên giữa chừng tách sang [Ticket 24](../../24-clear-account-data-on-session-expiry.md), mới đọc mã, chưa chạy thử.
- 2026-12-24 (Ticket 23): chạy lại bước R5 trên be-demo local, `openapi-v0.22.0`, token hết hạn thật: "Đăng xuất" và "Đăng xuất khỏi mọi thiết bị" đều thu hồi phiên, tải lại trang vẫn ở Login. Tiêu chí 1 đạt; [report](../../../../../../../.delivery/tickets/23-logout-expired-token-keeps-session/23-logout-expired-token-keeps-session-report.md).
- 2026-12-25: người dùng duyệt đóng issue sau khi #229 merge vào `dev`. Issue 03, 04, 05 không còn chờ issue này; Status của chúng giữ `needs-triage`.
