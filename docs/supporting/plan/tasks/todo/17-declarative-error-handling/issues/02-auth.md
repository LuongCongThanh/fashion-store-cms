# 02: auth

Status: done
PR: #186

**Blocked by:** 01

**What to build:** Login, Quên mật khẩu, Đặt mật khẩu, Hồ sơ chỉ hiển thị; luật nghiệp vụ về `auth.api`/`useAuth`.

- [x] `auth.api.forgotPassword` nuốt 4xx trừ 429 (chống dò email; bị giới hạn tần suất thì báo lỗi).
- [x] `useAuth` là service giữ phiên; `login` đổi `/me` 401/403 thành `ApiError` mã `ErrorCode.ACCOUNT_UNAVAILABLE`; logout best-effort im lặng.
- [x] Mutation cho view trong `lib/queries/`: đăng nhập, quên mật khẩu, đặt mật khẩu, sửa hồ sơ, đổi mật khẩu, kèm `meta.errors`. `lib/queries/` chỉ gọi xuống `lib/api/`; việc cần phiên nhận hàm của `useAuth` qua tham số.
- [x] `LoginView`, `ForgotPasswordView`, `ResetPasswordView`, `ProfileView`: bỏ `try/catch`, `isApiError`, `notifier.error`.
- [x] Cập nhật spec của các view.
- [x] Kiểm lại trên trình duyệt sau khi đổi mặc định sang toast: E2E `e2e/Auth.spec.ts` (Playwright, API mock).

## Comments

- 11/12/2026: xong code, chưa merge. Bốn view auth không còn `try/catch`/`isApiError`/`notifier.error`; `useAuth` là service gọi endpoint trực tiếp, chỉ `loadSessionAccount` (guard, F5) là mutation global. Lỗi mạng ở bước `/me` lúc đăng nhập toast dưới thao tác "Không đăng nhập được" (thao tác của mutation đăng nhập). Kiểm trên trình duyệt: sai mật khẩu, `/me` 401, `/me` 403 đều một thông báo trong form, giữ `?redirect=`.
- 11/12/2026, sau review PR #186: sửa chiều phụ thuộc ngược (`useAuthMutations` import `useAuth`, `useAuth` tự tạo `useMutation`). `useLoadSessionAccountMutation` chuyển sang `lib/queries/`; `useLoginMutation`, `useUpdateProfileMutation`, `useChangePasswordMutation` nhận hàm của `useAuth`; quên mật khẩu, đặt mật khẩu gọi `auth.api` trực tiếp, bỏ `requestPasswordReset`/`setPassword` khỏi `useAuth`. `ACCOUNT_UNAVAILABLE` chuyển vào `errorCode.ts`. Lỗi field Backend trả (VD 422 `newPassword`) giờ toast theo mặc định mới. Unit test pass; chưa kiểm lại trên trình duyệt.
- 11/12/2026, sau review lần hai PR #186: `useAuth` không còn tạo `useMutation` (router guard gọi nó ngoài `setup()`, mỗi lần điều hướng để lại một observer). `useLoadSessionAccountMutation` đổi thành `useLoadSessionAccount`, dựng mutation thẳng trên mutation cache nên vẫn toast qua `MutationCache.onError`. `forgotPassword` không nuốt 429. Unit test pass; chưa kiểm lại trên trình duyệt.
- 11/12/2026: thêm `e2e/Auth.spec.ts` (9 ca, Playwright với `e2e/MockApi.ts`): sai mật khẩu, `/me` 401/403 sau đăng nhập, đăng nhập đúng theo `?redirect=`, quên mật khẩu (email không có, 429), link đặt mật khẩu hết hạn, sai mật khẩu hiện tại, Expired session. Ca 429 đỏ trên code trước khi sửa, xanh sau khi sửa.
- 18/12/2026: PR #186 đã merge vào `dev` ngày 11/12/2026, issue chuyển `done`.
