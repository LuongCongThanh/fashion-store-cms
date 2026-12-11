# 01: Lõi: policy, `meta.errors`, `useApiErrors`, ADR

Status: in-progress

**Blocked by:** —

**What to build:** một chỗ duy nhất quyết định lỗi hiển thị ở đâu, và một composable để view đọc kết quả.

- [x] `errorPolicy.resolveErrorDisplay(error, rules)` trả `field` / `form` / `state` / `toast` / `silent`; tra `code` → status → `aborted`/`network` → `default`, rồi mặc định §O.4.
- [x] `QueryCache`/`MutationCache.onError` gắn thao tác và giá trị hiển thị vào object lỗi; chỉ `toast` mới gọi notifier.
- [x] `meta.errors` gõ kiểu trong `vueQuery.d.ts` (message là `MessageKey`).
- [x] `shared/composables/useApiErrors(mutation)` → `{ fieldErrors, formError, state }`, dẫn xuất từ `mutation.error`.
- [x] Test cho policy, cache và composable.
- [x] ADR 0006; cập nhật §O.4 (`api-errors.md`) và `module-boundaries.md`.

## Comments

- 11/12/2026: xong code, chưa merge. `errorHandling: 'local'` vẫn chạy cho các module chưa chuyển (cache bỏ qua mutation `local` không có `meta.errors`); bỏ ở issue 09.
- 11/12/2026, sau review PR #186: người dùng chốt mặc định mới là mọi lỗi API (query lẫn mutation, kể cả 400/422 có `fields`) đều toast; chỉ lỗi khai báo `field`/`form`/`state` mới hiện chỗ khác. `resolveErrorDisplay` bỏ tham số `source` và hai giá trị `fields`/`inline`; `createAppQueryClient` gộp hai callback thành `onError`; `ErrorState` chỉ nêu thao tác (`errorContext`, không có thì `common.loadFailed`), lý do để ở toast. Đã cập nhật ADR 0006, §O.4, `module-boundaries.md`, `data-flow.md`, `localization.md`.
