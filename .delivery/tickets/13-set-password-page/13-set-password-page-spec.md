# 13-set-password-page: Add one set-password page for invitations and password resets — Spec

|  |  |
| --- | --- |
| Ticket | [13-set-password-page](../../../docs/supporting/plan/tasks/done/13-set-password-page.md) |
| Linked docs | Backend 07-identity-access §3.3, §3.5 (806956c4); 03-user-stories US-1201, US-1203 (806956c4) |
| API contract | `openapi-v0.14.1`, `POST /auth/set-password` (`.delivery/13-set-password-page/sources/api-contract.json`) |
| External status | ready: be-demo#96, #97 đã `done` |

## 1. What the ticket does

Một trang `set-password` dùng chung cho Quản lý shop nhận Lời mời (US-1201) và cho Tài khoản nội bộ đặt lại mật khẩu (US-1203). Backend kiểm token, đổi Trạng thái Tài khoản và cấp phiên như đăng nhập; CMS kiểm mật khẩu ở client theo BR-AUTH-03, mở phiên, và báo link không còn hiệu lực.

Đã giao cùng Ticket 15 (#185): route `auth.set-password`, `ResetPasswordView` gọi `POST /auth/set-password { token, password }`, mutation khai báo `400 → linkRejected` (ADR 0006). Route `reset-password` đã không còn. Phần còn lại là AC02–AC06 và test của chúng.

Ngoài phạm vi: danh sách và thao tác Lời mời (Ticket 14); `consent` của `SetPasswordDto` (chỉ Khách hàng, xem Q2).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Route công khai `set-password` (guest guard như `login`), đọc `token` từ query; thay route `reset-password` và `ResetPasswordView` | local | — | Đổi view thành `SetPasswordView`; guard theo Q1 | `auth.routes.ts`, view | — |
| AC02 | Form mật khẩu và nhập lại; kiểm BR-AUTH-03 ở client, hiện từng điều kiện còn thiếu | local | Kiểm lại lần cuối | Danh sách 5 điều kiện cập nhật khi gõ; schema chặn submit | `SetPasswordView` | — |
| AC03 | Thành công: Backend cấp phiên; CMS lưu session, vào trang chủ; chưa có họ tên thì header hiện email | local | Trả `LoginResponseDto`, đặt refresh cookie | Mở phiên, nạp `GET /me`, về `home` | `useAuth`, view, `UserMenu` | — |
| AC04 | `400`: hiện thông báo link không còn hiệu lực + nút "Yêu cầu link đặt lại" tới `forgot-password`, ghi rõ nút chỉ dành cho Tài khoản đã đặt mật khẩu; không có nút gửi lại Lời mời | local | Một mã lỗi cho mọi loại link | Một nhánh hiển thị | view, `vi/en.json` | — |
| AC05 | Không có token trong URL: cùng màn hình link không còn hiệu lực | local | — | Dùng chung nhánh AC04 | view | — |
| AC06 | Token không vào log, analytics, Web Storage; xoá `token` khỏi thanh địa chỉ sau khi đọc | local | — | Giữ token trong memory của view, `router.replace` bỏ query | view | — |
| AC07 | `ForgotPasswordView` giữ thông báo chung (BR-AUTH-01), không đổi | local | — | Không sửa; test hiện có chứng minh | `ForgotPasswordView` | — |
| AC08 | Test: kiểm mật khẩu, thành công, `400`, thiếu token | local | — | Component spec + E2E | spec files | — |

To code: AC01–AC06, AC08. AC07: chỉ chứng minh bằng test hiện có.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /auth/set-password` | đã gọi, đổi cách dùng response | Body `{ token, password }` (không gửi `consent`). `200` trả `LoginResponseDto { accessToken, user }` + refresh cookie: CMS phải dùng `accessToken` (hiện bỏ qua) | AC03 |
| `GET /me` | không đổi | Nạp Tài khoản và `permissions` sau khi mở phiên, như `login` | AC03 |

New errors to handle: `400 invalid_link` → màn hình link không còn hiệu lực (AC04); `400 consent_required` → không xảy ra với Tài khoản nội bộ, cùng nhánh 400; `429` → toast chung (không khai báo).

## 4. Screens / modules

`SetPasswordView` có ba trạng thái loại trừ nhau:
1. **Link không dùng được**: không có token, hoặc mutation trả `400`. Alert lỗi, nội dung AC04, một nút tới `forgot-password` kèm ghi chú phạm vi của nút.
2. **Form**: mật khẩu (kèm danh sách 5 điều kiện BR-AUTH-03, mỗi điều kiện đạt/chưa đạt, đọc được bằng screen reader), nhập lại, nút submit có loading.
3. **Thành công**: không ở lại trang; mở phiên rồi chuyển tới `home`. Nạp `/me` lỗi → phiên bị thu hồi như `login`, lỗi toast.

`useAuth`: thêm hàm mở phiên từ access token có sẵn, `login` dùng chung hàm đó (không đổi hành vi `login`).

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Ticket ghi "guest guard như `login`"; code #185 cố ý bỏ `guestOnly` để người đang đăng nhập vẫn dùng được link | a) `guestOnly` theo ticket b) không guard, phiên mới thay phiên cũ | b: guard đẩy người đang đăng nhập về `/` và bỏ qua Lời mời | Không guard; phiên mới thay phiên đang có | user, 2026-12-22 (G1) | no |
| Q2 | AC03 | `SetPasswordDto.consent` / `consent_required` | gửi `consent` / không | Không gửi: Backend chỉ đòi đồng ý với Khách hàng (07 §3.1–3.2, US-501 AC4) | Không gửi; 400 dùng chung nhánh link | default: owner's output; 07-identity-access §3.1 | no |
| Q3 | AC03 | Đích sau khi thành công | `home` / safe redirect | `home` theo AC ("vào trang chủ back-office") | `home` | default: AC wording | no |
| Q4 | AC06 | Tải lại trang sau khi xoá token khỏi URL | giữ token ở storage / mất token | Mất token → màn hình link không còn hiệu lực; AC cấm Web Storage | Token chỉ ở memory | default: AC wording | no |
| Q5 | AC02 | Nguồn luật mật khẩu | schema mới / dùng `strongPassword` của hồ sơ | Dùng lại `strongPassword` (BR-AUTH-03 một chỗ), thêm danh sách điều kiện | dùng lại | default: shipped behaviour (Ticket 15) | no |
| Q6 | AC01 | Tên view và khoá i18n | giữ `ResetPassword*` / đổi `SetPassword*` | Đổi theo AC01 ("thay `ResetPasswordView`") | đổi | default: AC wording | no |
| Q7 | AC08 | Traceability chưa có tiêu chí cho trang đặt mật khẩu | thêm `CMS-AUTH-05.a–d` / không | Thêm 4 dòng `Not assessed`: kiểm mật khẩu, mở phiên, link không còn hiệu lực/thiếu token, token khỏi URL | Thêm CMS-AUTH-05.a–d, Not assessed | user, 2026-12-22 (G1) | no |
| Q8 | AC03 | Lời mời thật cần Mailpit, Docker đang tắt | chờ / tiếp tục với mock E2E | Tiếp tục; kiểm thật khi Mailpit chạy | continue | default: blocker rule (independent work) | no |
| Q9 | AC03 | Kiểm AC03 thật cần ghi lên be-demo local (tạo Lời mời, `POST /auth/set-password`) | ghi / giữ AC03 mở | Ghi: chỉ be-demo local, một Quản lý shop thử | Cho phép tạo một Lời mời Quản lý shop thử và đặt mật khẩu trên be-demo local | user, 2026-12-22 (publish) | no |

New glossary terms: none (Lời mời, Trạng thái Tài khoản do Backend định nghĩa).
