# 15-login-surface-and-profile: Gửi X-Client-Surface, đọc /me, trang Hồ sơ và đổi mật khẩu — Spec

|  |  |
| --- | --- |
| Ticket | [15-login-surface-and-profile](../../../docs/supporting/plan/tasks/todo/15-login-surface-and-profile.md) |
| Linked docs | Backend identity/access rules (chỉ tham khảo, không snapshot: mọi AC đã giao) |
| API contract | openapi-v0.14.1 (không đổi trong lần giao này) |
| External status | ready (be-demo#99, #100 đã done theo main session, 2026-12-22) |

## 1. What the ticket does

Backend từ chối sai bề mặt ngay ở `POST /auth/login` (BR-AUTH-08), thay `GET /auth/me` bằng `GET`/`PATCH /me`, thêm `PUT /me/password` và `POST /auth/logout-all`. CMS gửi `X-Client-Surface: backoffice` trên mọi request, bỏ chặn `CUSTOMER` phía client, đọc `/me`, thêm trang Hồ sơ của tôi, đổi mật khẩu và đăng xuất mọi thiết bị.

**Đã giao trước:** cả 7 mục `Phạm vi` và mục lệnh của `Tiêu chí hoàn tất` đã có trên `dev` qua `570bc86` (#185). Lần giao này không có code: chạy lại verify gate trên mã hiện tại và làm browser check còn thiếu. `sinceRef` = điểm rẽ nhánh `1b96ca5`.

Ngoài phạm vi: trang đặt mật khẩu từ link (Ticket 13).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | API client gắn `X-Client-Surface: backoffice` vào mọi request | fixed on base (`570bc86`) | Kiểm bề mặt | Browser check (request thật) | httpClient | — |
| AC02 | Bỏ nhánh chặn `CUSTOMER`; lỗi đăng nhập luôn "Email hoặc mật khẩu không đúng" | fixed on base (`570bc86`) | Từ chối Khách hàng | Browser check | LoginView | — |
| AC03 | Đọc Tài khoản và `permissions` từ `GET /me` | fixed on base (`570bc86`) | Trả `/me` | Browser check | useAuth | — |
| AC04 | Trang "Hồ sơ của tôi": sửa họ tên (`PATCH /me`); email và Vai trò chỉ đọc | fixed on base (`570bc86`) | Lưu họ tên | Browser check | ProfileView, UserMenu | — |
| AC05 | Đổi mật khẩu (BR-AUTH-03); sai mật khẩu hiện tại báo dưới ô; thành công dùng token mới, báo thiết bị khác đã đăng xuất | fixed on base (`570bc86`) | Đổi mật khẩu, cấp token | Browser check | ProfileView | — |
| AC06 | Nút "Đăng xuất khỏi mọi thiết bị" (`POST /auth/logout-all`) cạnh nút đăng xuất | fixed on base (`570bc86`) | Thu hồi phiên | Browser check | UserMenu | — |
| AC07 | Test: header trên mọi request; email Khách hàng hiện lỗi chung; đổi mật khẩu giữ phiên | fixed on base (`570bc86`) | — | Browser check | — | — |

To code: none (mọi AC đã tick). External: none.

Traceability: CMS-AUTH-04.a, CMS-AUTH-04.b liên quan; ticket không đổi hành vi nên không đổi dòng trong lần giao này.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| mọi request | changed (đã giao) | header `X-Client-Surface: backoffice` | AC01 |
| `GET /me`, `PATCH /me`, `PUT /me/password`, `POST /auth/logout-all` | new (đã giao) | theo openapi-v0.14.1 | AC03–AC06 |

New errors to handle: none mới.

## 4. Screens / modules

- Login: mọi lỗi đăng nhập là một thông báo chung.
- Hồ sơ của tôi (`/profile`, từ menu tài khoản): họ tên sửa được; email, Vai trò chỉ đọc; form đổi mật khẩu.
- Menu tài khoản: Đăng xuất và Đăng xuất khỏi mọi thiết bị (có hộp xác nhận).

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01–AC07 | Mục đã tick có chứng minh lại không | a) liệt kê b) chứng minh lại | a | a: liệt kê, chỉ chạy verify gate và browser check | default: TICKETS.md, mục đã tick là done work | no |
| Q2 | — | `Cross-repo blocked by: be-demo#99, #100` còn mở? | a) đã xong b) chờ | a | a: đã done bên Backend | user, 2026-12-22 (qua main session) | no |
| Q3 | AC04–AC06 | Ghi lên Backend local | a) Tài khoản thử b) Admin bootstrap | a | a: sửa họ tên, đổi mật khẩu, logout-all chỉ trên Tài khoản thử t12-…; Admin chỉ xem | user, 2026-12-22 (qua main session) | no |
| Q4 | AC02 | Chứng minh BR-AUTH-08 cần Khách hàng có mật khẩu đúng | a) tạo Khách hàng thử b) email Khách hàng có sẵn, mật khẩu sai | a | a: tạo một Khách hàng thử `t15-customer-…` trên Backend local, kiểm 20/20 | user, 2026-12-22 (G2) | no |
| Q5 | — | Delivery target | review / pr | review | review: dừng trước G2 | overlay SKILL.md; main session | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. Không có slice code (mọi AC đã giao); chỉ chạy verify gate, không sửa file mã.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | — | Không đổi | `src/shared/api/client/httpClient.spec.ts` (có sẵn) | — | — | — |
| AC02 | — | Không đổi | `src/modules/auth/LoginView.spec.ts` (có sẵn) | — | — | — |
| AC04 | — | Không đổi | `src/modules/auth/ProfileView.spec.ts` (có sẵn) | — | — | — |
| AC05 | — | Không đổi | `src/modules/auth/ProfileView.spec.ts` (có sẵn) | — | — | — |

Browser check (port 3105, Playwright headless, script ngoài repo): vi + en × sáng + tối. Admin: Hồ sơ (email, Vai trò chỉ đọc, form đổi mật khẩu), menu có hai nút đăng xuất, mọi request `/api/v1` có header; không submit gì. Quản lý shop thử: sửa họ tên, sai mật khẩu hiện tại báo dưới ô, đổi mật khẩu thành công giữ phiên, logout-all về Login. Login bằng email Khách hàng → lỗi chung.

Strings / locale keys: none mới. Shared-environment writes: chỉ Backend local (Q3).
