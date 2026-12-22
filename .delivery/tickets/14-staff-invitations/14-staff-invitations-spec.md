# 14-staff-invitations: Invite shop managers by email and manage their invitations — Spec

|  |  |
| --- | --- |
| Ticket | [14-staff-invitations](../../../docs/supporting/plan/tasks/todo/14-staff-invitations.md) |
| Linked docs | Backend 07-identity-access §2.2, §2.3, §3.3; 03-user-stories US-1001; user-profile §4.4 (280953db) |
| API contract | `openapi-v0.14.1`, `/admin/staff*` (`.delivery/14-staff-invitations/sources/api-contract.json`) |
| External status | ready: be-demo#97 `done` (Backend ticket 97, PR #265) |

## 1. What the ticket does

Admin mời Quản lý shop chỉ bằng email và quản lý Tài khoản nội bộ: thấy Trạng thái Tài khoản và trạng thái Lời mời, gửi lại Lời mời, sửa họ tên và email (có xác nhận), vô hiệu hoá và bật lại. Backend sở hữu trạng thái, Lời mời và thư; CMS gọi API Contract `v0.14.1` (đã có `invitationStatus` và `POST /admin/staff/{id}/invitations`, không cần nâng Contract) và hiển thị.

Đã có trên dev (giao cùng Ticket 15, kiểm lại mã và test): form mời chỉ ô email, `409` dưới ô email, thành công về danh sách + "Đã gửi Lời mời"; cột Trạng thái có "Chờ kích hoạt"; Vai trò cố định; email thay họ tên; xác nhận khi vô hiệu hoá; route có `meta.permission`. Checkbox của ticket chưa tick vì còn thiếu: chữ `409` chưa đúng ("Email đã được dùng"), nhãn `DISABLED` là "Ngừng hoạt động", và các phần ở AC02–AC07 bên dưới.

Ngoài phạm vi: trang đặt mật khẩu (Ticket 13, đã `done`).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Mời: form chỉ có email; `409` hiện "Email đã được sử dụng" dưới ô email; thành công về danh sách, báo "Đã gửi Lời mời" | local | Tạo Tài khoản Chờ kích hoạt, gửi thư | Đã có; sửa chữ `409` (Q1) | Create view, `vi.json` | — |
| AC02 | Danh sách: cột Trạng thái Tài khoản (Chờ kích hoạt, Hoạt động, Vô hiệu hoá) và trạng thái Lời mời (Đang chờ, Đã chấp nhận, Hết hạn); chưa có họ tên thì hiện email | display | Trả `status`, `invitationStatus` | Map `invitationStatus`, thêm cột Lời mời, nhãn Vô hiệu hoá | List view, table, badges | — |
| AC03 | Chi tiết: nút "Gửi lại Lời mời" chỉ hiện khi Tài khoản Chờ kích hoạt | local | Gửi Lời mời mới, huỷ link cũ; `409` nếu không còn Chờ kích hoạt | Nút + mutation + toast | Edit view | — |
| AC04 | Sửa họ tên và email; trước khi lưu email mới, hộp xác nhận: bị đăng xuất mọi thiết bị, mật khẩu cũ bị xoá, Lời mời mới gửi tới email mới | local | Đổi email, thu hồi phiên, xoá mật khẩu, gửi Lời mời | Form tên + email, xác nhận khi đổi email, `409` dưới ô email | Edit view | — |
| AC05 | Vô hiệu hoá và bật lại, có hộp xác nhận; bật lại Tài khoản chưa có mật khẩu thì báo cần gửi lại Lời mời | local | Trả `PENDING` khi bật lại Tài khoản chưa có mật khẩu | Xác nhận cả hai chiều, toast theo `status` trả về | Edit view | — |
| AC06 | Không có thao tác nào trên Tài khoản Admin; Admin không thấy chính mình trong danh sách có thể sửa | external | `/admin/staff` lọc `role: STAFF`; `:id` của Admin → `404` | Không thêm gì; kiểm trên Backend local | List, edit | — |
| AC07 | Chỉ Admin thấy menu và route này (theo `permissions`) | local | Chỉ cấp quyền `ADMINISTRATION_INTERNAL_ACCOUNT_*` cho Admin | Đã có (`meta.permission`); thêm test chứng minh | routes, sidebar | — |
| AC08 | Test: form mời chỉ một ô; hiển thị cột trạng thái; nút gửi lại chỉ ở Chờ kích hoạt; xác nhận khi đổi email | local | — | Component spec + E2E | spec files | — |

To code: AC01–AC05, AC07 (test), AC08. External: AC06 (kiểm trên Backend local).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /admin/staff`, `GET /admin/staff/{id}` | đã gọi | Đọc thêm `invitationStatus` (`PENDING`/`ACCEPTED`/`EXPIRED`/`null`) | AC02 |
| `POST /admin/staff` | không đổi | `{ email }`; `409` → dưới ô email | AC01 |
| `POST /admin/staff/{id}/invitations` | mới gọi | Không body; `201` trả `StaffResponseDto`; `409` khi không còn Chờ kích hoạt | AC03 |
| `PATCH /admin/staff/{id}` | đổi cách dùng | Gửi `{ fullName?, email? }` chỉ field đã đổi (trước chỉ `fullName`); `409` email đã dùng | AC04 |
| `POST /admin/staff/{id}/enable`, `/disable` | không đổi | Đọc `status` trả về sau `enable` (`ACTIVE` hoặc `PENDING`) | AC05 |

New errors to handle: `409` của `PATCH` → "Email đã được sử dụng" dưới ô email; `409` của gửi lại → toast mặc định của thao tác; `404` → toast/ErrorState chung.

## 4. Screens / modules

- **Danh sách:** cột Tên (link, email khi chưa có họ tên), Email, Vai trò, Trạng thái (Chờ kích hoạt warning, Hoạt động success, Vô hiệu hoá neutral), Lời mời (Đang chờ warning, Đã chấp nhận success, Hết hạn neutral, `null` → "—").
- **Chi tiết:** header có "Gửi lại Lời mời" (chỉ khi `PENDING` và có quyền MANAGE) và Vô hiệu hoá / Kích hoạt lại; form Tên + Email + Lưu (chỉ field đã đổi); thiếu quyền MANAGE thì chỉ xem.
- **Mời:** giữ nguyên, chỉ đổi chữ `409`.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Chữ `409` hiện là "Email đã được dùng" | giữ / đổi | Đổi vi thành "Email đã được sử dụng"; en giữ | đổi vi | default: AC wording; US-1001 AC1 | no |
| Q2 | AC02 | Nhãn `DISABLED` đang dùng `common.inactive` ("Ngừng hoạt động") | giữ / khoá riêng | Khoá `internalAccounts.statusDisabled` "Vô hiệu hoá" | khoá riêng | default: AC wording | no |
| Q3 | AC02 | Trạng thái Lời mời ở cột riêng hay gộp | cột riêng / gộp | Cột "Lời mời" riêng, badge subtle; `null` → "—" | cột riêng | default: contract (`null` khi chưa mời); DESIGN.md Badge | no |
| Q4 | AC04 | Đổi email của Tài khoản Vô hiệu hoá: Backend không gửi Lời mời | một nội dung / hai | Hai nội dung: Vô hiệu hoá thì nói không gửi Lời mời, cần bật lại rồi gửi lại | hai nội dung | default: owner's output; 07 §2.2 | no |
| Q5 | AC04 | Lưu tên và email | hai form / một form | Một form, `PATCH` chỉ field đã đổi; hỏi xác nhận chỉ khi email đổi | một form | default: copy pattern (edit view hiện có) | no |
| Q6 | AC05 | Cách báo "cần gửi lại Lời mời" | toast / alert | Toast thành công riêng khi `enable` trả `PENDING`; nút gửi lại hiện ngay | toast | default: owner's output (`status` trả về) | no |
| Q7 | AC03 | Hỏi xác nhận trước khi gửi lại? | có / không | Không: AC không yêu cầu, thao tác không phá dữ liệu | không | default: AC wording | no |
| Q8 | AC06 | CMS lọc Admin khỏi danh sách? | lọc / không | Không: Backend lọc `role: STAFF`; kiểm trên Backend local | không | default: owner's output; user-profile §4.4 | no |
| Q9 | AC02–AC05 | Traceability chưa có tiêu chí | thêm `CMS-ACC-02.a–d` / không | Thêm 4 dòng `Not assessed` | thêm | user, 2026-12-22 | no |
| Q10 | — | `blocked-by` 12, 13 và be-demo#97 | chờ / làm | 12 đã có mã trên dev (còn browser check, luồng khác), 13 `done`, be-demo#97 `done` | làm luôn | user, 2026-12-22 | no |
| Q11 | — | Contract | giữ `v0.14.1` / nâng | Giữ `v0.14.1`; không chạy `gen:api` với tag khác (Ticket 16 nâng) | giữ | user, 2026-12-22 | no |
| Q12 | AC01–AC06 | Ghi lên Backend local để kiểm thật | ghi / không | Chỉ `localhost:8080`: Lời mời và Tài khoản thử `t14-…@example.test`, đặt mật khẩu qua Mailpit, sửa tên/email, bật/tắt; không động Admin | cho phép | user, 2026-12-22 | no |
| Q13 | — | Delivery target | `pr` / `review` | `review`: dừng ở G2 (overlay CMS) | review | default: overlay SKILL.md | no |
| Q14 | AC06, AC07 | Backend local tắt lúc test-real | chờ / bỏ real API | Chờ Backend local chạy lại rồi chạy real-A R1–R6; không dùng môi trường khác | chờ | main session, 2026-12-22 | no |

New glossary terms: none (Lời mời, Trạng thái Tài khoản do Backend định nghĩa).
