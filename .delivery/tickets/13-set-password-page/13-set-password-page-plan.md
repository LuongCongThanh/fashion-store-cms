# 13-set-password-page: Plan

Spec: [13-set-password-page-spec.md](13-set-password-page-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC05, AC06 | `src/modules/auth/SetPasswordView.vue`, `src/modules/auth/auth.routes.ts`, `src/modules/auth/lib/schemas/login.schema.ts`, `src/modules/auth/lib/components/PasswordRequirements.vue`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json` | `SetPasswordView.spec.ts`, `login.schema.spec.ts`, `PasswordRequirements.spec.ts` | TC-SETPW-002, TC-SETPW-004 | — |
| S2 | AC03, AC04, AC07, AC08 | `src/modules/auth/lib/composables/useAuth.ts`, `src/modules/auth/lib/api/auth.api.ts`, `src/modules/auth/lib/queries/useAuthMutations.ts`, `src/modules/auth/SetPasswordView.vue`, `e2e/Auth.spec.ts` | `useAuth.spec.ts`, `auth.api.spec.ts`, `SetPasswordView.spec.ts`, `ForgotPasswordView.spec.ts` | TC-SETPW-001, TC-SETPW-003 | S1 |

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/auth/ResetPasswordView.vue` → `src/modules/auth/SetPasswordView.vue` (git mv), `src/modules/auth/ResetPasswordView.spec.ts` → `src/modules/auth/SetPasswordView.spec.ts`, `src/modules/auth/auth.routes.ts`, `src/modules/auth/ProfileView.vue` (đổi khoá i18n đang mượn) | Route `auth.set-password` trỏ view mới; guard theo Q1 | `auth.resetPassword.*` → `auth.setPassword.*`; title "Đặt mật khẩu" / "Set your password" | — |
| AC02 | `src/modules/auth/lib/schemas/login.schema.ts`, `src/modules/auth/lib/schemas/profile.schema.ts`, `src/modules/auth/lib/components/PasswordRequirements.vue` (mới), `src/modules/auth/SetPasswordView.vue` | `PASSWORD_RULES` (một nguồn BR-AUTH-03) trong profile.schema, `strongPassword` dựng từ đó; `setPasswordSchema` dùng `strongPassword`; danh sách 5 điều kiện (`<ul>`, mỗi dòng icon + chữ, trạng thái đạt/chưa đạt bằng chữ ẩn cho screen reader) cập nhật khi gõ | `auth.setPassword.requirements.{minLength,lowercase,uppercase,digit,special,met,unmet}` | Submit có loading, khoá khi pending |
| AC03 | `src/modules/auth/lib/api/auth.api.ts`, `src/modules/auth/lib/composables/useAuth.ts`, `src/modules/auth/lib/queries/useAuthMutations.ts`, `src/modules/auth/SetPasswordView.vue` | `api.setPassword` trả `{ accessToken }`; `useAuth.setPassword` mở phiên qua hàm chung với `login` (signIn → `GET /me` noRefresh → lỗi thì thu hồi); mutation nhận hàm đó như `useLoginMutation`; thành công → `router.replace({ name: 'home' })` | — | Nạp `/me` lỗi → thu hồi phiên, toast `errorContext.auth.setPassword` |
| AC04 | `src/modules/auth/SetPasswordView.vue`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json` | Một alert `role=alert`: nội dung theo ticket + nút tới `forgot-password` + ghi chú nút chỉ cho Tài khoản đã đặt mật khẩu; không có nút gửi lại Lời mời | `auth.setPassword.linkInvalid`, `auth.setPassword.requestResetLink`, `auth.setPassword.requestResetLinkNote` | — |
| AC05 | `src/modules/auth/SetPasswordView.vue` | Không có token → cùng nhánh AC04 (bỏ `missingToken` riêng) | xoá `missingToken` | — |
| AC06 | `src/modules/auth/SetPasswordView.vue` | Đọc `route.query.token` một lần vào `ref`, rồi `router.replace` giữ path, bỏ `token` khỏi query; không ghi storage hay log | — | — |
| AC07 | — | Không sửa `ForgotPasswordView` | — | — |
| AC08 | `docs/supporting/plan/tasks/done/13-set-password-page.md`, `docs/supporting/plan/README.md`, `docs/supporting/plan/tasks/todo/07-mvp-api-integration/issues/02-identity-session.md` | Đóng ticket (TICKETS.md): `git mv` sang `done/`, chuyển dòng trong plan README, sửa link trỏ tới ticket | — | — |
| AC08 | `src/modules/auth/SetPasswordView.spec.ts`, `src/modules/auth/lib/components/PasswordRequirements.spec.ts`, `src/modules/auth/lib/schemas/login.schema.spec.ts`, `src/modules/auth/lib/composables/useAuth.spec.ts`, `src/modules/auth/lib/api/auth.api.spec.ts`, `e2e/Auth.spec.ts` | Test theo mục 2 | — | — |

Shared files (G1 approves each): none. `useAuth.ts` là public entry của `auth`; `login` giữ nguyên hành vi (test `useAuth.spec.ts` hiện có chạy lại). `docs/canonical/testing/traceability.md` chỉ sửa nếu Q7 được duyệt.

## 2. Tests per AC

Test design: `.delivery/13-set-password-page/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `SetPasswordView.spec.ts`: có token → hiện form đặt mật khẩu với tiêu đề mới | TC-SETPW-004: mở `/set-password?token=…` hiện form | — | — |
| AC02 | `login.schema.spec.ts`: 14 ký tự / 15 ký tự, thiếu từng loại ký tự, nhập lại không khớp; `PasswordRequirements.spec.ts`: từng điều kiện đổi đạt/chưa đạt; `SetPasswordView.spec.ts`: mật khẩu yếu không gọi API | TC-SETPW-004: gõ mật khẩu thì điều kiện đổi trạng thái | — | — |
| AC03 | `useAuth.spec.ts`: setPassword mở phiên, nạp `/me`, `/me` lỗi thì thu hồi, phiên cũ mất Query cache; `auth.api.spec.ts`: trả `accessToken`; `SetPasswordView.spec.ts`: thành công → `home` | TC-SETPW-003: đặt xong vào Tổng quan, header hiện email khi `fullName` null | — | Lời mời thật qua Mailpit → đặt mật khẩu → vào back-office |
| AC04 | `SetPasswordView.spec.ts`: `400` hiện alert, nút tới `forgot-password`, ghi chú phạm vi, không toast | TC-SETPW-001: link đã dùng hiện alert và nút yêu cầu link | — | Token giả trên Backend local → `400` → alert |
| AC05 | `SetPasswordView.spec.ts`: không token → cùng alert, không form | TC-SETPW-002: `/set-password` không token hiện alert | — | — |
| AC06 | `SetPasswordView.spec.ts`: sau mount URL không còn `token`, submit vẫn gửi token | TC-SETPW-004: URL không còn `token=` | — | — |
| AC07 | `ForgotPasswordView.spec.ts`: thông báo chung (test hiện có, không đổi) | an unknown email still reads as sent, so no email is revealed (Auth.spec.ts, hiện có) | — | — |
| AC08 | `SetPasswordView.spec.ts`: bốn nhánh kiểm mật khẩu, thành công, `400`, thiếu token | TC-SETPW-001..004 | — | — |

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC04 | `POST /auth/set-password` token sai → `400 invalid_link` | Không cần | Token ngẫu nhiên | Không ghi dữ liệu |
| AC03 | Lời mời thật → đặt mật khẩu → vào back-office | Tài khoản Chờ kích hoạt + thư ở Mailpit | external: Docker/Mailpit đang tắt | Browser check khi Mailpit chạy |

## 4. Shared-environment writes (approved at G1)

None. Backend local, không phải môi trường dùng chung.

## 5. External requests

None.

## 6. Test → evidence map

`.delivery/13-set-password-page/evidence-map.json`: TC-SETPW-001 → AC04, TC-SETPW-002 → AC05, TC-SETPW-003 → AC03, TC-SETPW-004 → AC01, AC02, AC06; AC07, AC08 → `step:unit`.
