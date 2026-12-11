# 02: auth

Status: in-progress

**Blocked by:** 01

**What to build:** Login, Quên mật khẩu, Đặt mật khẩu, Hồ sơ chỉ hiển thị; luật nghiệp vụ về `auth.api`/`useAuth`.

- [x] `auth.api.forgotPassword` nuốt 4xx (chống dò email).
- [x] `useAuth` là service gọi endpoint trực tiếp; `login` đổi `/me` 401/403 thành `ApiError` mã `ACCOUNT_UNAVAILABLE`; logout best-effort im lặng.
- [x] Mutation cho view trong `lib/queries/`: đăng nhập, quên mật khẩu, đặt mật khẩu, sửa hồ sơ, đổi mật khẩu, kèm `meta.errors`.
- [x] `LoginView`, `ForgotPasswordView`, `ResetPasswordView`, `ProfileView`: bỏ `try/catch`, `isApiError`, `notifier.error`.
- [x] Cập nhật spec của các view; kiểm trên trình duyệt.

## Comments

- 11/12/2026: xong code, chưa merge. Bốn view auth không còn `try/catch`/`isApiError`/`notifier.error`; `useAuth` là service gọi endpoint trực tiếp, chỉ `loadSessionAccount` (guard, F5) là mutation global. Lỗi mạng ở bước `/me` lúc đăng nhập toast dưới thao tác "Không đăng nhập được" (thao tác của mutation đăng nhập). Kiểm trên trình duyệt: sai mật khẩu, `/me` 401, `/me` 403 đều một thông báo trong form, giữ `?redirect=`.
