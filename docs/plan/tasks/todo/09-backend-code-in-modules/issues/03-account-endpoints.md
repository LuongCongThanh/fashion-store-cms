# Tài khoản: auth, accounts, roles, vouchers

Type: task
Status: ready-for-agent
Blocked by: 02

## Mục tiêu

Endpoint và mapper còn lại có Contract về module sở hữu.

## Công việc

- `auth.api.ts` (+ spec), `auth.mapper.ts` (+ spec) → `modules/auth/lib/api/`. Cập nhật `app/runtime.ts`, `src/testing/` (chỉ `import type`).
- `staff.api.ts` + `internalAccount.mapper.ts` → `modules/accounts/lib/api/accounts.api.ts`, `internalAccount.mapper.ts`; chuyển `assignToAccount`/`removeFromAccount` (`/admin/internal-accounts/{accountId}/roles/{roleId}`) từ `roles.api` sang đây. Spec `staffRoles.api.spec.ts` tách theo hai file.
- `integrations/backend/permission.ts` (dời từ issue 01: `auth.api.ts`, `roles.api.ts` còn ở `integrations` import nó, mà `integrations` không được import module). `Permission` lấy từ Generated API, nên phải nằm trong `lib/api/` (luật `noGenerated`), không ở `lib/types/`: khai báo trong `modules/auth/lib/api/auth.api.ts` (`Permission` là một phần model đăng nhập), `lib/types/permission.types.ts` import type từ đó; `roles` lấy `Permission` qua public entry `auth/lib/api/auth.api` (chỉ type). Cập nhật `docs/architecture/http-session.md`, `README.md` (dòng `permission.ts`).
- `roles.api.ts` (CRUD Vai trò, `GET /admin/permissions`) + `role.mapper.ts` → `modules/roles/lib/api/`; `MODULE_PUBLIC` thêm `lib/api/roles.api` (chỉ type, cho `accounts`).
- `vouchers.api.ts` (+ spec), `voucher.mapper.ts` → `modules/vouchers/lib/api/`.
- Cập nhật checklist owner cho các operation đổi file.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `src/integrations/backend/endpoints/`, `mappers/` rỗng.
