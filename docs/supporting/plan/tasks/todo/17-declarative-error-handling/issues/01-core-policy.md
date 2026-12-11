# 01: Lõi: policy, `meta.errors`, `useApiErrors`, ADR

Status: in-progress

**Blocked by:** —

**What to build:** một chỗ duy nhất quyết định lỗi hiển thị ở đâu, và một composable để view đọc kết quả.

- [x] `errorPolicy.resolveErrorDisplay(error, rules, source)` trả `field` / `fields` / `form` / `state` / `toast` / `inline` / `silent`; tra `code` → status → `aborted`/`network` → `default`, rồi mặc định §O.4.
- [x] `QueryCache`/`MutationCache.onError` gắn thao tác và giá trị hiển thị vào object lỗi; chỉ `toast` mới gọi notifier.
- [x] `meta.errors` gõ kiểu trong `vueQuery.d.ts` (message là `MessageKey`).
- [x] `shared/composables/useApiErrors(mutation)` → `{ fieldErrors, formError, state }`, dẫn xuất từ `mutation.error`.
- [x] Test cho policy, cache và composable.
- [x] ADR 0006; cập nhật §O.4 (`api-errors.md`) và `module-boundaries.md`.

## Comments

- 11/12/2026: xong code, chưa merge. `errorHandling: 'local'` vẫn chạy cho các module chưa chuyển (cache bỏ qua mutation `local` không có `meta.errors`); bỏ ở issue 09.
