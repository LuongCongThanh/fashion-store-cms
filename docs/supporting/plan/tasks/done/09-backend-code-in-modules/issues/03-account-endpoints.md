# Tài khoản: auth, accounts, roles, vouchers

Type: task
Status: done
PR: #165
Blocked by: 02

## Mục tiêu

Endpoint và mapper còn lại có Contract về module sở hữu.

## Công việc

- `auth.api.ts` (+ spec), `auth.mapper.ts` (+ spec) → `modules/auth/lib/api/`. Cập nhật `app/runtime.ts`, `src/testing/` (chỉ `import type`).
- `staff.api.ts` + `internalAccount.mapper.ts` → `modules/accounts/lib/api/accounts.api.ts`, `internalAccount.mapper.ts`; chuyển `assignToAccount`/`removeFromAccount` (`/admin/internal-accounts/{accountId}/roles/{roleId}`) từ `roles.api` sang đây. Spec `staffRoles.api.spec.ts` tách theo hai file.
- `integrations/backend/permission.ts` (dời từ issue 01: `auth.api.ts`, `roles.api.ts` còn ở `integrations` import nó, mà `integrations` không được import module). `Permission` lấy từ Generated API, nên phải nằm trong `lib/api/` (luật `noGenerated`), không ở `lib/types/`: khai báo trong `modules/auth/lib/api/auth.api.ts` (`Permission` là một phần model đăng nhập), `lib/types/permission.types.ts` import type từ đó; `roles` lấy `Permission` qua public entry `auth/lib/api/auth.api` (chỉ type). Cập nhật `docs/canonical/architecture/http-session.md`, `README.md` (dòng `permission.ts`).
- `roles.api.ts` (CRUD Vai trò, `GET /admin/permissions`) + `role.mapper.ts` → `modules/roles/lib/api/`; `MODULE_PUBLIC` thêm `lib/api/roles.api` (chỉ type, cho `accounts`).
- `vouchers.api.ts` (+ spec), `voucher.mapper.ts` → `modules/vouchers/lib/api/`.
- Cập nhật checklist owner cho các operation đổi file.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `src/integrations/backend/endpoints/`, `mappers/` rỗng.

## Comments

### 04/12/2026 — report

Người dùng yêu cầu làm hết 03–05, không cần hỏi lại (04/12/2026).

- **Chuyển** (`git mv`):
  - `auth.api.ts`, `auth.mapper.ts` (+ spec) → `modules/auth/lib/api/`;
  - `staff.api.ts` → `modules/accounts/lib/api/accounts.api.ts` (`createAccountsApi`, `useAccountsApi`), `internalAccount.mapper.ts` theo cùng;
  - `roles.api.ts`, `role.mapper.ts` → `modules/roles/lib/api/`;
  - `vouchers.api.ts` (+ spec), `voucher.mapper.ts` → `modules/vouchers/lib/api/`;
  - `src/integrations/backend/endpoints/`, `mappers/` giờ rỗng.
- **Gán Vai trò:** `assignToAccount`/`removeFromAccount` chuyển từ `roles.api` sang `accounts.api` thành `assignRole`/`removeRole`; `useToggleInternalAccountRoleMutation` gọi `useAccountsApi()`. `staffRoles.api.spec.ts` tách thành `accounts.api.spec.ts` (gồm 2 ca gán/gỡ) và `roles.api.spec.ts`.
- **`Permission`:**
  - xoá `integrations/backend/permission.ts`;
  - `Permission` khai báo trong `auth/lib/api/auth.api.ts`, vì chỉ `lib/api/` được dùng Generated API;
  - `permission.types.ts`, `roles` (`PermissionMatrix.vue`, `role.schema.ts`) và `roles.api.ts` lấy bằng `import type` qua public entry `auth/lib/api/auth.api`.
- **ESLint:**
  - `MODULE_PUBLIC` thêm `auth/lib/api/auth.api`, `roles/lib/api/roles.api` (chỉ type);
  - dòng `app/runtime` dùng `moduleTypeOnly('auth')`, vì runtime phải gọi `createAuthApi` cho refresh của session (ADR 0002);
  - `INTEGRATION_PUBLIC` bỏ `permission`;
  - spec: 5 ca mới, ca cũ đổi sang đường mới.
- **Docs:**
  - checklist (staff, gán Vai trò, roles, auth, vouchers);
  - `architecture/README.md` (Quyền, public entry), `http-session.md` (Permission);
  - `conventions/module-structure.md`.
- **Coverage API:** 56 `typed`, 10 `blocked-no-contract`, 1 `external`, không đổi.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (461 pass), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e` (6 pass): đạt.

