# 23-logout-expired-token-keeps-session: Thu hồi phiên Backend khi đăng xuất với access token hết hạn — Spec

|  |  |
| --- | --- |
| Ticket | [23](../../../docs/supporting/plan/tasks/todo/23-logout-expired-token-keeps-session.md) |
| Linked docs | [report 07/02](../07-02-identity-session/07-02-identity-session-report.md) (bước R5) |
| API contract | `openapi-v0.22.0` (đang pin, không đổi) |
| External status | ready: be-demo local và Mailpit chạy (2026-12-24) |

## 1. What the ticket does

Người dùng đăng xuất khi access token đã hết hạn thì phiên ở Backend phải bị thu hồi thật. CMS lấy token mới một lần rồi gọi lại lệnh đăng xuất. Nếu không thu hồi được, CMS vẫn về Login và nói rõ phiên có thể chưa đóng.

Ngoài phạm vi: đổi endpoint của Backend; dữ liệu còn lại khi hết phiên giữa chừng (Ticket 24).

| Bug |  |
| --- | --- |
| Environment / role | be-demo local, mọi Vai trò |
| Steps to reproduce | Đăng nhập, chờ access token hết hạn (900 giây), bấm "Đăng xuất", tải lại trang |
| Actual → expected | `logout` `401`, không refresh, tải lại vào `/` → phiên bị thu hồi, tải lại vẫn ở Login |
| Red command | `npx vitest run src/modules/auth/lib/composables/useAuth.spec.ts` → 20 test đỏ, không có refresh sau `401` |
| Root cause | `auth.api.ts:81,84`: `noRefresh` làm `httpClient.ts:118` ném `401`; `useAuth.ts:77,128` nuốt lỗi. Xác nhận bằng test đỏ và R5 của 07/02 |
| Regression seam | `useAuth().logout` và `logoutAll` với runtime thật, HTTP mock |

Trace to origin (`phases/1-bug.md` step 3):

| Bug line | Origin AC / decision (ticket, version) | Code today | Verdict |
| --- | --- | --- | --- |
| AC01 | 07/02 tiêu chí 1 (2026-12-24) | không refresh, phiên còn sống, `useAuth.ts:77` | bug |
| AC02 | 07/02 tiêu chí 1: về Login, không vòng lặp | không refresh, về Login | bug |
| AC03 | Ticket 23, quyết định của người dùng 2026-12-24 | nuốt lỗi, im lặng, `useAuth.ts:77,128` | bug |
| AC04 | Ticket 23 | test khoá hành vi cũ, `useAuth.spec.ts` | bug |

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `logout` và `logoutAll` nhận `401` thì refresh đúng một lần rồi gọi lại đúng một lần (CMS-AUTH-03.c) | local | Cấp token, thu hồi phiên | Refresh rồi gọi lại | Menu tài khoản | — |
| AC02 | Refresh cũng bị từ chối `401`: về Login như hiện nay, không toast hết phiên, không thêm `?redirect=`, không vòng lặp (CMS-AUTH-03.d đề xuất) | local | Trả `401` | Kết thúc phiên cục bộ, im lặng | Menu tài khoản, Login | — |
| AC03 | Không thu hồi được phiên vì mất mạng, `5xx`, `429` (lệnh đăng xuất hoặc refresh): vẫn xoá state cục bộ và về Login, kèm thông báo phiên có thể chưa được đóng; cả hai kiểu đăng xuất (CMS-AUTH-03.d đề xuất) | local | — | Một toast | Menu tài khoản, Login | — |
| AC04 | Sửa test đang khoá hành vi cũ ở `useAuth.spec.ts` (CMS-AUTH-03.c) | local | — | Thay bằng test hành vi mới | test | — |

To code: AC01–AC04. External: không có.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /auth/logout`, `/auth/logout-all`, `/auth/refresh` | không đổi | — | AC01–AC03 |

New errors to handle: mã client `SESSION_NOT_REVOKED`, do `useAuth` đặt khi không thu hồi được phiên; hiện một toast.

## 4. Screens / modules

Không có màn hình mới. Menu tài khoản giữ nguyên hai mục đăng xuất. Toast hiện trên trang Login sau khi chuyển trang.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC03 | Lỗi mạng, `5xx`, `429` thì làm gì | im lặng / báo | Báo | Vẫn về Login và báo phiên có thể chưa đóng | user, 2026-12-24 (ticket) | no |
| Q2 | AC01 | Sửa ở `httpClient` hay `useAuth` | bỏ `noRefresh` / refresh ở service | Service | `useAuth` refresh rồi gọi lại; `noRefresh` giữ nguyên | default: narrowest change | no |
| Q3 | AC02 | Refresh `401` phát `authFailure`, thêm `?redirect=` | thêm tuỳ chọn / gọi API refresh thẳng | Tuỳ chọn | `session.refresh({ silent: true })`, vẫn dùng chung một request | ADR 0002 | no |
| Q4 | AC03 | Nơi khai báo thông báo | mutation / service tự toast | Mutation | Mutation `errorContext.auth.logout`, chạy cả khi mất mạng | ADR 0006 | no |
| Q5 | AC03 | Gọi lại bằng token mới vẫn `401` | im lặng / báo | Báo | Báo: refresh thành công nghĩa là phiên còn sống | default: bám AC03 | no |
| Q6 | AC01 | Đăng xuất do CMS tự gọi khi nạp Tài khoản lỗi | đổi theo / giữ | Giữ | Giữ best-effort, không refresh, không báo | ticket: "Người dùng đăng xuất" | no |
| Q7 | AC03 | Chữ tiêu đề toast (ticket chỉ cho phần mô tả) | — | Theo mẫu `errorContext` | "Không xác nhận được việc đăng xuất" / "Could not confirm the sign-out" | default: mẫu có sẵn | no |
| Q8 | AC02, AC03 | Chưa có tiêu chí traceability | thêm CMS-AUTH-03.d / bỏ qua | Thêm | Thêm CMS-AUTH-03.d | user, 2026-12-24 | no |
| Q9 | AC01 | Tài khoản để chạy lại R5 thật | Quản lý shop thử có sẵn / Admin | Quản lý shop thử có sẵn | Quản lý shop thử t0702-mgr | user, 2026-12-24 | no |
| Q10 | AC03 | Phiên mở từ link đặt mật khẩu: guard Login khôi phục lại phiên khi đăng xuất lỗi | sửa / tách ticket | Sửa | `session.logout()` chặn `restore()`; gộp vào Q11 | default: AC03 yêu cầu về Login | no |
| Q11 | AC03 | Refresh đang chạy trả lời sau khi đăng xuất lỗi: mở lại phiên | sửa / tách ticket | Sửa | Session bỏ kết quả refresh cũ, không refresh sau đăng xuất tới lần `signIn` kế tiếp | default: AC03 yêu cầu về Login | no |

New glossary terms: none.
