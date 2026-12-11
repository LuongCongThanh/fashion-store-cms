---
status: in-progress
pr: 186
blocked-by: []
---

# Xử lý lỗi tập trung: khai báo trên query/mutation, view chỉ hiển thị

Cross-repo blocked by: none

Nguồn: grilling với người dùng ngày 11/12/2026, sau khi sửa lỗi toast lặp ở trang đăng nhập và logout. Quyết định ghi ở [ADR 0006](../../../../../canonical/adr/0006-declarative-error-display.md).

## Vấn đề

Khoảng 20 chỗ trong view và composable của view tự `try/catch`, tự kiểm `status`/`code` rồi tự chọn nơi hiển thị lỗi (field, form, trạng thái màn hình, toast). Cùng một luật bị chép lại ở nhiều nơi (`409 → setErrors`, `applyApiErrorToForm` rồi `notify.error`), và hai luật nghiệp vụ nằm trong view (chống dò email ở quên mật khẩu, `/me` bị từ chối sau đăng nhập).

## Quyết định đã chốt

- **Một chỗ quyết định:** `errorPolicy` đổi mọi lỗi thành một giá trị hiển thị `field` / `form` / `state` / `toast` / `silent`.
- **Khai báo ở tầng mutation**, không ở view: `meta.errors`, cùng chỗ với `meta.errorContext`. Khoá tra theo thứ tự `code` BE → HTTP status → `network` → `default`; request bị huỷ chỉ tra `aborted`. Query chỉ khai `errorContext` (lỗi query luôn toast, trang giữ `ErrorState`).
- **Mặc định khi không khai báo** (bảng §O.4): mọi lỗi API của query lẫn mutation đều toast, kể cả 400/422 có `fields` (người dùng chốt 11/12/2026 khi review PR #186). Query lỗi vẫn để `ErrorState` (tiêu đề thao tác + Retry) giữ chỗ, không lặp lại lý do. Lỗi đã khai báo `field`/`form`/`state` thì không toast.
- **View chỉ hiển thị:** gọi `mutate(...)`, đọc `useApiErrors(mutation)` → `{ fieldErrors, formError, state }`. Không `try/catch`, không kiểm `status`, không `notify.error`, không `applyApiErrorToForm`.
- **Luật nghiệp vụ ở tầng API/service:** `auth.api.forgotPassword` nuốt 4xx trừ 429; `useAuth.login` đổi `/me` 401/403 thành mã `ACCOUNT_UNAVAILABLE`. Service (VD `useAuth`) có thể chạy ngoài `setup()` (router guard) nên không tạo `useQuery`/`useMutation`.
- `errorHandling: 'local'` còn dùng được trong lúc chuyển đổi, bỏ ở issue cuối.
- Mỗi API một thông báo, không gộp toast của các API khác nhau; cùng một lỗi chỉ hiện một lần.

## Thứ tự làm

Làm `auth` trước; sau đó mỗi module chuyển xong thì sửa luôn phần lệch phát hiện được ("làm đến đâu fix đến đó").

## Issue

| # | Issue |
|---|---|
| 01 | [Lõi: policy, `meta.errors`, `useApiErrors`, ADR](issues/01-core-policy.md) |
| 02 | [auth](issues/02-auth.md) |
| 03 | [accounts](issues/03-accounts.md) |
| 04 | [categories](issues/04-categories.md) |
| 05 | [colors, sizes](issues/05-colors-sizes.md) |
| 06 | [vouchers, settings](issues/06-vouchers-settings.md) |
| 07 | [products: tạo, sửa, Biến thể, giá khuyến mãi, ảnh](issues/07-products.md) |
| 08 | [dashboard](issues/08-dashboard.md) |
| 09 | [Bỏ `errorHandling: 'local'` và `applyApiErrorToForm`](issues/09-remove-local-handling.md) |

## Ngoài phạm vi

- Không đổi giao diện hay nội dung thông báo ngoài phần cần để hiển thị theo khai báo.
- Không thêm thuật ngữ vào GLOSSARY: đây là quyết định kỹ thuật.

## Comments

- 11/12/2026, review lần hai PR #186 (Standards và Spec, so với `dev` tại `2a86e3d`); report đầy đủ ở [review-pr-186.md](review-pr-186.md). Đã sửa trong PR:
  - `useAuth()` không còn tạo `useMutation`. Router guard gọi nó ngoài `setup()`, nên trước đây mỗi lần điều hướng để lại một `MutationObserver`. Nạp Tài khoản giờ dựng mutation thẳng trên mutation cache (`useLoadSessionAccount`), vẫn toast qua `MutationCache.onError`. Có test hồi quy.
  - `forgotPassword` không nuốt 429: khi bị giới hạn tần suất, email chưa được gửi.
  - `queryMeta` bỏ `errors`. `queryClient.ts` dùng lại kiểu `meta` của `vueQuery.d.ts`.
  - ADR 0006 ghi rõ request bị huỷ chỉ tra `aborted`, và chỉ mutation khai `errors`. `module-structure.md` thêm ngoại lệ cho service của module, khớp `data-flow.md`. `localization.md` đổi `<module>` thành `<namespace>`.
  - Issue 01 ghi phần `errorContext` cho mọi module đã làm; issue 07 ghi phần `useProductImages` đã làm.
- Giữ nguyên, có lý do:
  - `novalidate` trên ba form auth: cần để mỗi lỗi chỉ còn một thông báo.
  - Sửa định nghĩa Expired session trong GLOSSARY: chỉ sửa, không thêm thuật ngữ.
  - `useProductImages` còn kiểm `status === 422`: để issue 07.
- Còn mở: kiểm lại luồng auth trên trình duyệt sau khi đổi mặc định sang toast (issue 02).
- Kiểm tra: lint, typecheck, `npm test` (61 file, 521 test), build, knip, format:check, docs:check đều pass.
