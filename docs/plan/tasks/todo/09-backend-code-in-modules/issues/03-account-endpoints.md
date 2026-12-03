# Tài khoản: auth, accounts, roles, vouchers

Type: task
Status: ready-for-agent
Blocked by: 02

## Mục tiêu

Endpoint và mapper còn lại có Contract về module sở hữu.

## Công việc

- `auth.api.ts` (+ spec), `auth.mapper.ts` (+ spec) → `modules/auth/lib/api/`. Cập nhật `app/runtime.ts`, `src/testing/` (chỉ `import type`).
- `staff.api.ts` + `internalAccount.mapper.ts` → `modules/accounts/lib/api/accounts.api.ts`, `internalAccount.mapper.ts`; chuyển `assignToAccount`/`removeFromAccount` (`/admin/internal-accounts/{accountId}/roles/{roleId}`) từ `roles.api` sang đây. Spec `staffRoles.api.spec.ts` tách theo hai file.
- `roles.api.ts` (CRUD Vai trò, `GET /admin/permissions`) + `role.mapper.ts` → `modules/roles/lib/api/`; `MODULE_PUBLIC` thêm `lib/api/roles.api` (chỉ type, cho `accounts`).
- `vouchers.api.ts` (+ spec), `voucher.mapper.ts` → `modules/vouchers/lib/api/`.
- Cập nhật checklist owner cho các operation đổi file.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `src/integrations/backend/endpoints/`, `mappers/` rỗng.
