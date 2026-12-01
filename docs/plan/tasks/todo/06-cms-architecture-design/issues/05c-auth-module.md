# Chuyển auth sang modules/auth và public entry mới

Type: task
Status: ready-for-agent
Blocked by: 05b

Work Item: `P0-FND-CMS-05C` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

`src/features/auth/**` và `src/shared/lib/api/Permission.ts` chuyển theo cột đích của [inventory](../inventory.md) (dòng `src/features/auth/*`, `Permission.ts`):

- `UseAuth(.spec).ts` → `src/modules/auth/composables/useAuth(.spec).ts`; `Auth.routes.ts` → `src/modules/auth/auth.routes.ts`; `SafeRedirect(.spec).ts` → `src/modules/auth/safeRedirect(.spec).ts`.
- `stores/Auth.store.ts` → `stores/auth.store.ts`; `types/Auth.types.ts` → `types/auth.types.ts`; `schemas/Login.schema(.spec).ts` → `schemas/login.schema(.spec).ts`; `components/LoginForm.vue` giữ tên; `views/*View(.spec)` → gốc module (`src/modules/auth/LoginView.vue`…).
- `api/Auth.api.ts` tách ba file: `createAuthApi`, `AuthApi` → `src/integrations/backend/endpoints/auth.api.ts`; `useAuthApi` → `src/modules/auth/composables/useAuthApi.ts`; `useAuthMutations` → `src/modules/auth/queries/useAuthMutations.ts`. `api/Auth.mapper(.spec).ts` → `src/integrations/backend/mappers/auth.mapper(.spec).ts`.
- `src/shared/lib/api/Permission.ts` (`PendingPermission`, `RequiredPermission`) → `src/modules/auth/types/permission.types.ts`; xoá `src/shared/lib/`.

Tách từ issue 05 (người dùng đồng ý 01/12/2026). Không đổi hành vi; không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

1. Chuyển file theo danh sách. Endpoint chỉ biết path, DTO và mapper; quy tắc "tài khoản CUSTOMER không vào CMS" (`assertCmsUser`) là chính sách của CMS nên chuyển từ endpoint sang `modules/auth` (gọi trong `useAuth` sau `api.me()`), giữ ca test hiện có ("ends the session and revokes the cookie when /auth/me returns a customer").
2. Gom refresh vào endpoint: `createAuthApi` thêm `refresh()` (`POST /auth/refresh`, `skipAuth`); `app/runtime.ts` truyền `callRefresh: () => authApi.refresh()` (vẫn lười gọi `http`, giữ single-flight ở Session). Sau bước này mọi path auth nằm trong một file endpoint để issue 06 typed.
3. **Cập nhật mọi consumer, không để alias hay file re-export ở đường dẫn cũ.** Danh sách gốc 21 file dùng `useAuth` ở inventory (mục public symbols, dòng `auth`); kiểm lại bằng `git grep -l "features/auth"` trên source mới nhất, thêm `src/app/router/Routes.ts` (`auth.routes`), `src/testing/render.ts`, `src/testing/renderFeature.ts`, `src/testing/factories/user.factory.ts`, các consumer của `Permission.ts`. Kết thúc: `git grep "@features/auth\|shared/lib"` trong `src/`, `e2e/` rỗng.
4. `eslint.config.ts`: `FEATURES` đọc thư mục `src/features` nên tự bỏ `auth`; `MODULES.auth` đã có (không workflow con); `MODULE_PUBLIC.auth` giữ `composables/useAuth`, `types/auth.types`, `types/permission.types` và test kiểm allowlist khớp file thật; bỏ glob `src/shared/lib/**` ở dòng tầng đáy và comment "shared/lib … giữ quy ước cũ". `eslint.config.spec.ts`: đổi ca `@features/auth/*` sang `@modules/auth/*` (được phép: public entry; bị chặn: `stores/auth.store`, `composables/useAuthApi`, `queries/useAuthMutations` từ module khác và `layouts/`).
5. [Checklist operation](../api-contract-checklist.md): sáu dòng auth/session (login, me, forgot/reset password, logout, refresh) đổi cột Owner sang `src/integrations/backend/endpoints/auth.api.ts:createAuthApi.<op>`, trạng thái `legacy-untyped` (đã đối chiếu operation trong contract đang pin, caller còn cast), Slice giữ `06`.
6. Docs (mục 2 của gate): `docs/conventions/module-boundaries.md` (bảng interface công khai của `auth`), `project-structure.md`, `feature-structure.md`, `naming.md`, `docs/architecture/README.md` mục Authentication/RBAC, `navigation.md` nếu nhắc đường dẫn, `GLOSSARY.md` (vị trí kỹ thuật của **Session**, auth).

## Tiêu chí hoàn tất

- Không còn `src/features/auth/` và `src/shared/lib/`; không còn import `@features/auth`.
- Giữ nguyên URL, redirect an toàn, quyền và thông báo; test hiện có của `useAuth`, `safeRedirect`, `login.schema`, ba view, `auth.mapper`, guard và `layout.spec` xanh sau khi đổi đường dẫn.
- Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice): public entry `@modules/auth/composables/useAuth`, `types/auth.types`, `types/permission.types` ghi trong docs và lint chặn file riêng.
- Lệnh: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run knip`, `npm run docs:check`, `git diff --check`; E2E do CI chạy (auth/layout).
- Phần lớn diff là rename và dòng import. Nếu phần sửa nội dung vượt ~400 dòng, tách bước 3 (consumer ngoài auth) thành 05c2 trước khi mở PR, không gộp alias tạm.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Issue 05 gốc (đã tách)](05-runtime-layout-auth.md)
- [Issue 06 nhận bàn giao typing](06-typed-endpoint-proof.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments
