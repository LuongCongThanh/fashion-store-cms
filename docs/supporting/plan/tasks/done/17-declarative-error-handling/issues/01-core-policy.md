# 01: Lõi: policy, `meta.errors`, `useApiErrors`, ADR

Status: done
PR: #186

**Blocked by:** —

**What to build:** một chỗ duy nhất quyết định lỗi hiển thị ở đâu, và một composable để view đọc kết quả.

- [x] `errorPolicy.resolveErrorDisplay(error, rules)` trả `field` / `form` / `state` / `toast` / `silent`; tra `code` → status → `network` → `default` (huỷ chỉ tra `aborted`), rồi mặc định §O.4.
- [x] `QueryCache`/`MutationCache.onError` gắn thao tác và giá trị hiển thị vào object lỗi; chỉ `toast` mới gọi notifier.
- [x] `meta.errors` gõ kiểu trong `vueQuery.d.ts` (message là `MessageKey`).
- [x] `shared/composables/useApiErrors(mutation)` → `{ fieldErrors, formError, state }`, dẫn xuất từ `mutation.error`.
- [x] `meta.errorContext` (thao tác, tiêu đề toast) cho query/mutation của mọi module, kèm key `errorContext.*` (vi, en); issue 03–08 không cần làm lại.
- [x] Test cho policy, cache và composable.
- [x] ADR 0006; cập nhật §O.4 (`api-errors.md`) và `module-boundaries.md`.

## Comments

- 11/12/2026: xong code, chưa merge. `errorHandling: 'local'` vẫn chạy cho các module chưa chuyển (cache bỏ qua mutation `local` không có `meta.errors`); bỏ ở issue 09.
- 11/12/2026, sau review PR #186: người dùng chốt mặc định mới là mọi lỗi API (query lẫn mutation, kể cả 400/422 có `fields`) đều toast; chỉ lỗi khai báo `field`/`form`/`state` mới hiện chỗ khác. `resolveErrorDisplay` bỏ tham số `source` và hai giá trị `fields`/`inline`; `createAppQueryClient` gộp hai callback thành `onError`; `ErrorState` chỉ nêu thao tác (`errorContext`, không có thì `common.loadFailed`), lý do để ở toast. Đã cập nhật ADR 0006, §O.4, `module-boundaries.md`, `data-flow.md`, `localization.md`.
- 11/12/2026, sau review lần hai PR #186: chỉ mutation khai `errors`; `queryMeta` bỏ `errors` vì chưa view nào đọc lỗi khai báo của query. `queryClient.ts` dùng lại kiểu `meta` của `vueQuery.d.ts`. ADR 0006 ghi rõ request bị huỷ chỉ tra `aborted`.
- 18/12/2026: PR #186 đã merge vào `dev` ngày 11/12/2026, issue chuyển `done`. `errorHandling: 'local'` vẫn còn cho module chưa chuyển, bỏ ở issue 09.
