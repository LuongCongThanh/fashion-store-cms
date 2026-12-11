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
- **Khai báo ở tầng query/mutation**, không ở view: `meta.errors`, cùng chỗ với `meta.errorContext`. Khoá tra theo thứ tự `code` BE → HTTP status → `aborted` / `network` → `default`.
- **Mặc định khi không khai báo** (bảng §O.4): mọi lỗi API của query lẫn mutation đều toast, kể cả 400/422 có `fields` (người dùng chốt 11/12/2026 khi review PR #186). Query lỗi vẫn để `ErrorState` (tiêu đề thao tác + Retry) giữ chỗ, không lặp lại lý do. Lỗi đã khai báo `field`/`form`/`state` thì không toast.
- **View chỉ hiển thị:** gọi `mutate(...)`, đọc `useApiErrors(mutation)` → `{ fieldErrors, formError, state }`. Không `try/catch`, không kiểm `status`, không `notify.error`, không `applyApiErrorToForm`.
- **Luật nghiệp vụ ở tầng API/service:** `auth.api.forgotPassword` nuốt 4xx; `useAuth.login` đổi `/me` 401/403 thành mã `ACCOUNT_UNAVAILABLE`.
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
