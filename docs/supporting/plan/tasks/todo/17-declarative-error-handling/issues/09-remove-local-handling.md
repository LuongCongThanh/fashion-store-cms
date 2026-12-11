# 09: Bỏ `errorHandling: 'local'` và `applyApiErrorToForm`

Status: ready-for-agent

**Blocked by:** 02, 03, 04, 05, 06, 07, 08

- [ ] Không còn mutation khai `errorHandling`; bỏ kiểu và nhánh `local` trong policy.
- [ ] Xoá `shared/form/applyApiErrorToForm.ts`.
- [ ] ESLint chặn `isApiError` và `useNotify().error` trong `*.vue` và `lib/composables/` (nếu làm được bằng `no-restricted-imports`/`no-restricted-syntax`).
- [ ] ADR 0006 `implementation: full`; chuyển Ticket 17 sang `done/`.
