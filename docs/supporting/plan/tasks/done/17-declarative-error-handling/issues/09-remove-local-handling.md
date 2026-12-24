# 09: Bỏ `errorHandling: 'local'` và `applyApiErrorToForm`

Status: done

**Blocked by:** 02, 03, 04, 05, 06, 07, 08

- [x] Không còn mutation khai `errorHandling`; bỏ kiểu và nhánh `local` trong policy. Đối chiếu 2026-12-23: không còn mutation nào khai `errorHandling`; còn kiểu ở `src/app/providers/vueQuery.d.ts` và nhánh ở `src/app/providers/queryClient.ts`.
- [x] Xoá `shared/form/applyApiErrorToForm.ts`: đã xoá ở PR #206, vì sau #205 và #206 không còn chỗ dùng (knip báo file thừa).
- [x] ESLint chặn `isApiError` trong `*.vue`, và `useNotify().error` trong `*.vue` và `lib/composables/` (`no-restricted-imports`/`no-restricted-syntax`). User quyết 2026-12-23: không chặn `isApiError` ở `lib/composables/`, vì `useAuth.ts` dùng nó để kết thúc phiên khi gặp 401/403, không phải để hiển thị lỗi.
- [x] ADR 0006 `implementation: done`; chuyển Ticket 17 sang `done/`. Ban đầu ghi `full`, sửa thành `done` vì `full` không có trong bộ giá trị của `docs/agents/docs-structure.md`.

## Kết quả

- Error policy không còn `errorHandling`: bỏ kiểu và nhánh `local`. Mọi lỗi mutation theo `meta.errors` hoặc toast mặc định.
- ESLint chặn `isApiError` trong `*.vue` và toast lỗi trong `*.vue`, `lib/composables/`. Giới hạn user đã chấp nhận ngày 24/12/2026: `n.error` truyền làm callback qua biến tên khác không bị bắt.
- `InventoryListView.vue` bỏ `try/catch` quanh `mutateAsync`; hành vi giữ nguyên.
- ADR 0006 `implementation: done`; Ticket 17 đóng.
- PR: [#223](https://github.com/LuongCongThanh/fashion-store-cms/pull/223).
- Chưa kiểm: browser check và real API. `/inventory` gọi endpoint chưa có trên Backend, nên màn này chỉ có component test.

## Comments

### 2026-12-24: code và verify

- Bỏ `errorHandling` khỏi kiểu `meta` và nhánh `local` trong `queryClient.ts`. Mutation nào khai lại sẽ lỗi typecheck.
- ESLint: `no-restricted-syntax` cho `*.vue` (script và template) và `lib/composables/` (trừ spec), kê lại luật `../` cũ. Vì selector không lần theo được biến giữ `useNotify()`, luật cấm mọi lời gọi `x.error(...)` trừ `console` trong các file đó.
- User quyết 2026-12-24: sửa luôn `InventoryListView.vue`, view cuối cùng còn `try/catch` quanh `mutateAsync`. Hành vi giữ nguyên: lưu xong đóng dialog; lỗi thì một toast, dialog và dữ liệu nhập còn.
- `implementation: full` không có trong bộ giá trị của `docs/agents/docs-structure.md`, nên ADR 0006 ghi `done`.
- Kết quả: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run format:check`, `npm run docs:check` đạt; `npm test` 779/779; `npm run git-policy:test` 17/17. `npx playwright test --workers=1` với 5 spec `ColorAndSize`, `Vouchers`, `StoreSettings`, `ProductEditor`, `Dashboard`: 18/18. Có lần chạy đỏ chỉ vì quá thời gian chờ (e2e ở gate `final`; hai unit test ngoài ticket ở gate `verify` lần đầu); chạy lại không sửa code thì xanh. Nhiều khả năng do máy đang tải nặng, chưa đo.
- Test đã xanh sẵn (`TC-ERR-002`, `TC-LINT-003`, `TC-LINT-004`, `TC-INV-001`) được chứng minh bằng cách phá phần code tương ứng cho đỏ rồi trả lại.
- Traceability: `CMS-ERROR-01.a` `PARTIAL` → `PASS`.
- Không chạy: browser check và real API. Không có thay đổi người dùng thấy; `/inventory` gọi endpoint chưa có trên Backend nên chỉ có component test.
- Review (hai reviewer độc lập, không finding chặn, một vòng sửa): ESLint bắt thêm `useNotify().error` không gọi, destructure từ `notify`/`notifier` và `notify['error']`; `TC-INV-001` tìm nút theo tên; `api-errors.md` ghi đúng chỉ mutation khai `meta.errors`. Còn lọt: `n.error` truyền làm callback qua biến tên khác (ghi ở `module-boundaries.md`).
