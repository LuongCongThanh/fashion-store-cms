# 07-02-identity-session: Plan

Spec: [07-02-identity-session-spec.md](07-02-identity-session-spec.md) (decisions and questions: spec section 5). Mode: full (4 AC mở).

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC06 | `docs/canonical/testing/traceability.md`, ticket file, script kiểm ngoài repo | test có sẵn ở mục 2 | — | — |

AC01, AC02, AC05 chạy ở phase test-real. Không sửa `src/` hay `e2e/`.

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01, AC02, AC05 | — | Không sửa mã | — | — |
| AC06 | `docs/canonical/testing/traceability.md`, `docs/supporting/plan/tasks/todo/07-mvp-api-integration/issues/02-identity-session.md`, `docs/supporting/plan/README.md`, `docs/supporting/plan/tasks/todo/23-logout-expired-token-keeps-session.md`, `docs/supporting/plan/tasks/todo/24-clear-account-data-on-session-expiry.md`, `.delivery/retro-queue.md`, retro ở `state.retroFile` | Traceability; ticket; plan README; ticket lỗi (Q9, Q12, Q13); retro | — | — |

Report: `.delivery/tickets/07-02-identity-session/07-02-identity-session-report.md`; chi tiết từng bước: `.delivery/evidence/07-02-identity-session/real-api/real-A.md`. Cả hai ghi `openapi-v0.22.0`, commit Backend, lệnh, kết quả, số request refresh. Không ghi token, mật khẩu, link.

Traceability dự kiến sau khi chạy:

| Dòng | Đổi thành |
| --- | --- |
| CMS-AUTH-02.a | PASS: `httpClient.spec.ts` `refreshes once for concurrent 401s…`, `session.spec.ts` `shares one cookie-refresh request…` |
| CMS-AUTH-02.b | PARTIAL: về Login đã chứng minh (test + R3); thiếu xoá cache (`runtime.ts` không xoá cache ở `onAuthFailure`) |
| CMS-AUTH-03.a | PASS: `runtime.spec.ts` `clears the query cache on logout`, `useAuth.spec.ts` `logs out: clears the user…` |
| CMS-PERM-01.a | Giữ PARTIAL, thêm R6 |
| CMS-PERM-03.a | PARTIAL: R7; thiếu component test |

Dòng mới (spec Q8): CMS-AUTH-03.c `BLOCKED` bởi Ticket 23 (R5); CMS-AUTH-06.a `PARTIAL` (R8, thiếu test tự động).

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `docs/canonical/testing/traceability.md` | Nơi ghi kết quả | Chỉ các dòng trên | 4 lane cùng sửa file này: có thể xung đột khi merge |

## 2. Tests per AC

Test design: `.delivery/07-02-identity-session/test-design.json`. Test commit có sẵn, chạy lại ở verify: `httpClient.spec.ts`, `session.spec.ts`, `runtime.spec.ts`, `useAuth.spec.ts`, `guards.spec.ts`, `cmsRouting.spec.ts`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `httpClient.spec.ts`: một refresh cho nhiều 401 (có sẵn) | — | — | R1 đăng nhập; R2 token hết hạn thật; R3 refresh lỗi; R4 đăng xuất; R5 đăng xuất khi token hết hạn |
| AC02 | `cmsRouting.spec.ts`: route và sidebar theo Quyền (có sẵn) | — | — | R6 menu và nút hai Vai trò; R7 403 thật |
| AC05 | `SetPasswordView.spec.ts`: mở phiên sau khi đặt (có sẵn) | — | — | R8 đặt lại mật khẩu, hai phiên cũ |
| AC06 | `npm run docs:check`; report đủ Contract Version, lệnh, kết quả | — | — | R0 health, Contract, bản Backend |

| Bước | Thao tác | Đạt khi |
| --- | --- | --- |
| R1 | Đăng nhập qua form | login 200, `GET /me` 200, vào `/`; Web Storage không có token; cookie refresh HttpOnly |
| R2 | Để yên tới `exp` + 5 giây (đọc `exp` trong bộ nhớ, không in), bấm "Màu sắc" | `exp` đã qua; GET 401 → đúng 1 refresh 200 → GET 200 với token khác; ở nguyên trang, không toast, không tải lại trang trong lúc chờ |
| R3 | Hai trình duyệt cùng Tài khoản; B đăng xuất mọi thiết bị; A bấm một mục menu | A: 401 → đúng 1 refresh 401 → `/login?redirect=…`; 15 giây không thêm refresh; F5 thêm đúng 1, vẫn ở Login; đăng nhập lại về trang cũ |
| R4 | Đăng xuất khi token còn hạn, F5 | logout 200; F5 → refresh 401, ở lại Login |
| R5 | Như R2 nhưng bấm "Đăng xuất" sau khi hết hạn, F5 | Ở lại Login. **Dự kiến đỏ** (mục 5) |
| R6 | So menu, nút Thêm, route với `permissions` thật | Admin: thấy Voucher, Tài khoản nội bộ. Quản lý shop: không thấy hai mục đó, không nút Thêm ở hàng hoá; mở thẳng `/internal-accounts/new`, `/vouchers` → `forbidden` |
| R7 | Trình duyệt thêm 2 Quyền Tài khoản nội bộ vào response `GET /me`; Quản lý shop gửi form mời; gọi thêm `disable` một Tài khoản thử bằng phiên đó | `POST /admin/staff` 403 thật, toast "Không tạo được tài khoản nội bộ" + "Bạn không có quyền…", form giữ email; Admin đọc lại: tổng không đổi, không có email, không có thư; `disable` 403, Tài khoản vẫn `ACTIVE` |
| R8 | Hai phiên P1, P2 (đối chứng: GET 200); trình duyệt thứ ba xin link, mở thư Mailpit, đặt mật khẩu mới | P1, P2: 401 → 1 refresh 401 → Login. Mật khẩu cũ 401 lỗi chung; mật khẩu mới vào `/`; mở lại link cũ → link không còn hiệu lực |

**Browser check** (cổng 3104, Playwright headless, làm nóng mọi route trước): R1–R8 ở vi/sáng/1280; các trạng thái người dùng thấy (Login hết phiên, toast 403, `forbidden`, quên và đặt mật khẩu) lặp ở en/tối/375. Email thử dài; bàn phím: đăng nhập, quên mật khẩu bằng Tab + Enter. Không đủ 4 tổ hợp vì UI không đổi.

**Nhịp rate limit** (theo IP và route, 60 giây): login 5, set-password 5, refresh và route khác 20, forgot-password 1 mỗi email. Script giữ dưới nửa mức: login ≤ 2/phút, set-password ≤ 2/phút, tải trang ≤ 8/phút; cả lượt khoảng 10 lần login. Gặp `429`: chờ 65 giây, chạy lại bước đúng một lần, ghi là môi trường. Trang trắng do `429` là Ticket 19, không tính đỏ. Cần các lane khác không dùng login/refresh trong khoảng 30 phút.

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC02 | Admin | Admin local | exists; người dùng tạo `<scratchpad>/07-02-identity-session/admin.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) | Đăng nhập 1 lần; mời, đọc danh sách |
| AC01 | Hết hạn thật | `t0702-exp-<ts>@example.test` | seed W1, W2 | R2, R5: hai trình duyệt chờ song song khoảng 15 phút |
| AC01, AC02, AC05 | Còn lại | `t0702-mgr-<ts>@example.test` | seed W1, W2 | R1, R3, R4, R6, R7, rồi R8 |
| AC05 | Link đặt lại | thư mới nhất trong Mailpit | seed W5 | dùng một lần, R8 |

Mật khẩu thử sinh ngẫu nhiên, chỉ ở bộ nhớ script. TTL > 30 phút thì dừng và hỏi. Thứ tự: `.delivery/07-02-identity-session/real-api-schedule.json`.

## 4. Shared-environment writes (approved at G1)

Chỉ `http://localhost:8080`.

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| W1 | Mời: `POST /admin/staff` ×2 | Admin local | `t0702-exp-…`, `t0702-mgr-…` | có (không xoá được) |
| W2 | Đặt mật khẩu lần đầu: `POST /auth/set-password` ×2 | Tài khoản thử | chính nó | không |
| W3 | `POST /auth/login`, `/auth/refresh`, `/auth/logout` | Admin local, Tài khoản thử | phiên của chính nó | không |
| W4 | `POST /auth/logout-all` | `t0702-mgr-…` | chính nó | không |
| W5 | `POST /auth/forgot-password` | khách | `t0702-mgr-…` | không |
| W6 | Đặt lại: `POST /auth/set-password` (và một lần dùng lại link, chờ 400) | `t0702-mgr-…` | chính nó | không |
| W7 | Chờ 403: `POST /admin/staff` (`t0702-denied-…`) ×2, `POST /admin/staff/{id}/disable` | `t0702-mgr-…` | `t0702-denied-…`, `t0702-exp-…` | chỉ khi Backend sai: tạo hoặc vô hiệu hoá Tài khoản thử |

## 5. External requests

Không có. Lỗi sản phẩm dự kiến (đọc mã, chưa chạy), chỉ báo cáo:

1. Đăng xuất khi access token đã hết hạn: `/auth/logout` trả 401 (`noRefresh`, Backend đòi token), CMS bỏ qua lỗi, cookie refresh còn sống; F5 đăng nhập lại. `logout-all` cùng nguyên nhân. R5 kiểm.
2. Hết phiên giữa chừng không xoá Query cache: Tài khoản đăng nhập sau trong cùng tab có thể thấy cache cũ. Chưa có bước kiểm.
3. Hai tab cùng refresh một cookie có thể bị Backend coi là dùng lại token và thu hồi mọi phiên. Không kiểm; script không mở hai tab trong một trình duyệt.

## 6. Test → evidence map

`.delivery/07-02-identity-session/evidence-map.json`: real-A R1–R5 → AC01; R6, R7 → AC02; R8 → AC05; `step:script:docs:check` → AC06.
