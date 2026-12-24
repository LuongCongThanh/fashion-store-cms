# 07-02-identity-session: Đăng nhập, session và quyền trên API thật — Spec

|  |  |
| --- | --- |
| Ticket | [02-identity-session](../../../docs/supporting/plan/tasks/todo/07-mvp-api-integration/issues/02-identity-session.md) |
| Linked docs | [spec thư mục 07](../../../docs/supporting/plan/tasks/todo/07-mvp-api-integration/spec.md) |
| API contract | `openapi-v0.22.0` (đang pin, không đổi) |
| External status | ready: be-demo local và Mailpit chạy (2026-12-24) |

## 1. What the ticket does

Nghiệm thu đăng nhập, session và Quyền của CMS trên be-demo local. Mã CMS đã có trên `dev` (Ticket 12–16); lần giao này không sửa mã ứng dụng, chỉ tạo bằng chứng trên Backend thật và một report.

**Khác overlay:** `## Công việc` chỉ là một đoạn văn, nên AC lấy từ `Tiêu chí hoàn tất`. Số AC trùng số thứ tự tiêu chí. Tiêu chí 3 và 4 đã tick (Ticket 13–15): chỉ liệt kê, không chứng minh lại.

Bằng chứng còn thiếu (comment triage 2026-12-23): refresh khi token hết hạn và khi refresh lỗi (mới có unit test); 403 thật cho một hành động chỉ Admin được; quên mật khẩu (mới có E2E mock); report gộp.

Ngoài phạm vi: trang trắng khi refresh bị `429` lúc khởi động (Ticket 19); sửa Backend; sửa lỗi sản phẩm tìm thấy (Q9).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Đăng nhập, refresh khi access token hết hạn, đăng xuất; refresh lỗi thì về trang đăng nhập, không vòng lặp | external | Cấp, xoay, thu hồi phiên | Kiểm thật R1–R5 | Login, Session | — |
| AC02 | Menu và hành động ẩn hoặc khoá theo `permissions` từ `GET /me`; Quản lý shop gọi hành động chỉ Admin được thì Backend trả 403, CMS hiện lỗi, không đổi dữ liệu | external | Tính Quyền, trả 403 | Kiểm thật R6, R7 | Sidebar, route, Tài khoản nội bộ | — |
| AC03 | Mời, đặt mật khẩu, đổi email, vô hiệu hoá, bật lại trên API thật | fixed on base (#203, #211) | — | — | — | — |
| AC04 | Khách hàng đăng nhập CMS nhận lỗi chung | fixed on base (#210) | — | — | — | — |
| AC05 | Quên mật khẩu → link đặt lại → đăng nhập bằng mật khẩu mới; mọi phiên cũ bị đăng xuất | external | Gửi thư, thu hồi mọi phiên | Kiểm thật R8 | Quên mật khẩu, Đặt mật khẩu | — |
| AC06 | Report ghi Contract Version, lệnh và kết quả | local (existing) | — | Report, evidence, traceability | tài liệu | — |

`external` ở đây nghĩa là: chỉ kiểm, không có mã CMS để sửa; `check-ac-trace` nhờ đó đòi bằng chứng real API.

Traceability: AC01 → CMS-AUTH-02.a, CMS-AUTH-02.b, CMS-AUTH-03.a, đề xuất CMS-AUTH-03.c; AC02 → CMS-PERM-01.a, CMS-PERM-03.a; AC05 → chưa có, đề xuất CMS-AUTH-06.a (Q8); AC06 → không có hành vi CMS.

To code: AC06 (tài liệu). External: AC01, AC02, AC05 (still verified).

## 3. API

Không đổi API. Endpoint dùng: `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/logout-all`, `/auth/forgot-password`, `/auth/set-password`; `GET /me`; `GET`/`POST /admin/staff`, `GET /admin/staff/{id}`, `POST /admin/staff/{id}/disable`.

`docs-json` của Backend đang chạy khớp `openapi-v0.22.0` ở mọi endpoint trên (so ngày 2026-12-24, bỏ mô tả và ví dụ). Backend chạy bản mới hơn tag; report ghi cả hai.

New errors to handle: không có.

## 4. Screens / modules

Không màn hình nào đổi. Các trạng thái quan sát: `/login?redirect=…` khi hết phiên, toast 403 "Không tạo được tài khoản nội bộ", trang `forbidden`, xác nhận đã gửi thư, form đặt mật khẩu.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | — | Nguồn AC khi `Công việc` là một đoạn văn | `Công việc` / `Tiêu chí hoàn tất` | Tiêu chí còn mở là AC | Tiêu chí 1, 2, 5, 6 | main session, 2026-12-24 | no |
| Q2 | AC01 | Làm access token hết hạn thế nào | chờ TTL thật / làm hỏng token trong bộ nhớ | Chờ `exp` thật; làm hỏng token chỉ để thử script | chờ TTL thật | default: AC wording ("hết hạn") | no |
| Q3 | AC01 | Làm refresh lỗi thế nào | logout-all ở phiên khác / giả 401 | Logout-all thật từ trình duyệt thứ hai | logout-all thật | default: AC wording (API thật) | no |
| Q4 | AC01 | "Không vòng lặp" đo thế nào | đếm request / nhìn màn hình | Đúng 1 refresh sau 401, 15 giây sau không thêm; F5 thêm đúng 1 | đếm request | default: AC wording | no |
| Q5 | AC02 | UI ẩn hành động, gọi từ CMS thế nào | thêm Quyền vào response `GET /me` / gọi HTTP ngoài CMS | Chỉ sửa `GET /me` ở trình duyệt; `POST /admin/staff` và 403 là thật | sửa `GET /me` | default: AC wording ("CMS hiện lỗi") | no |
| Q6 | AC01–AC05 | Bằng chứng: test commit hay script | spec real API / script ngoài repo + evidence | Script ngoài repo, evidence + report trong `.delivery/`, như Ticket 13–16 | script ngoài repo | default: sibling answers (13–16) | no |
| Q7 | AC01, AC02, AC05 | Ghi lên be-demo local | W1–W7 của plan / không ghi | Duyệt W1–W7; chỉ Tài khoản `t0702-…`, không ghi lên Admin | Duyệt W1–W7, chỉ localhost:8080 | user, 2026-12-24 | no |
| Q8 | AC01, AC05 | Traceability thiếu tiêu chí | thêm CMS-AUTH-03.c và CMS-AUTH-06.a / không | Thêm hai dòng `Not assessed`, chữ ở plan mục 1 | Thêm cả hai; trạng thái theo kết quả chạy thật | user, 2026-12-24 | no |
| Q9 | AC01 | R5 dự kiến đỏ: đăng xuất khi token đã hết hạn không thu hồi phiên | ticket lỗi riêng / sửa ở đây / bỏ R5 | Ticket lỗi riêng; tiêu chí 1 chưa tick tới khi sửa | Ticket lỗi riêng; tiêu chí 1 chưa tick, 07-02 còn mở; không sửa ở đây | user, 2026-12-24 | no |
| Q10 | AC01, AC02 | Script lấy đăng nhập Admin ở đâu | file ngoài repo do người dùng tạo / cho script đọc `.env` be-demo | File ngoài repo (plan mục 3) | File admin.env ngoài repo do người dùng điền; chỉ script đọc | user, 2026-12-24 | no |
| Q11 | — | Delivery target | review / pr | review | Ship: commit, push, PR vào `dev`; 07-02 vẫn mở | user, 2026-12-24 | no |
| Q12 | AC01 | Đăng xuất gặp lỗi mạng, `5xx`, `429` | im lặng / báo người dùng | Báo người dùng | Vẫn về Login và báo phiên có thể chưa đóng; làm ở Ticket 23 | user, 2026-12-24 | no |
| Q13 | AC01 | Hết phiên giữa chừng không xoá dữ liệu đã tải | ticket riêng / bỏ qua | Ticket riêng | Tạo Ticket 24, `needs-triage` | user, 2026-12-24 | no |

New glossary terms: none.
