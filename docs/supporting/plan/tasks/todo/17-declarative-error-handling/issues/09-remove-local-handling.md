# 09: Bỏ `errorHandling: 'local'` và `applyApiErrorToForm`

Status: ready-for-agent

**Blocked by:** 02, 03, 04, 05, 06, 07, 08

- [ ] Không còn mutation khai `errorHandling`; bỏ kiểu và nhánh `local` trong policy. Đối chiếu 2026-12-23: không còn mutation nào khai `errorHandling`; còn kiểu ở `src/app/providers/vueQuery.d.ts` và nhánh ở `src/app/providers/queryClient.ts`.
- [x] Xoá `shared/form/applyApiErrorToForm.ts`: đã xoá ở PR #206, vì sau #205 và #206 không còn chỗ dùng (knip báo file thừa).
- [ ] ESLint chặn `isApiError` trong `*.vue`, và `useNotify().error` trong `*.vue` và `lib/composables/` (`no-restricted-imports`/`no-restricted-syntax`). User quyết 2026-12-23: không chặn `isApiError` ở `lib/composables/`, vì `useAuth.ts` dùng nó để kết thúc phiên khi gặp 401/403, không phải để hiển thị lỗi.
- [ ] ADR 0006 `implementation: full`; chuyển Ticket 17 sang `done/`.
