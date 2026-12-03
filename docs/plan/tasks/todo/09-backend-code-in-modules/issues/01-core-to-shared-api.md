# Lõi lên `shared/api`

Type: task
Status: ready-for-agent
Blocked by: none

## Mục tiêu

Chuyển phần lõi của `src/integrations/backend/` sang `src/shared/api/` theo [ADR 0005](../../../../../adr/0005-backend-code-in-owning-module.md). Endpoint và mapper tạm ở chỗ cũ, chuyển ở 02–04.

## Công việc

- `git mv`:
  - `client/` (`httpClient`, `contractClient` + spec)
  - `errors/` (`apiError`, `errorCode`, `errorPolicy` + spec)
  - `session/` (`session`, `session.store` + spec)
  - `generated/api.generated.ts`
- Đường dẫn ngoài `src/`, theo [ghi chép ticket 01](../../../../../archive/initiatives/integrations-layout/issues/01-core-classification.md):
  - `scripts/GenApi.ts` (`OUTPUT`, `HEADER`: "DTO chỉ được import trong `shared/api/` và `modules/*/lib/api/` (ADR 0005)", giữ trùng với header file generated)
  - `.github/workflows/ci.yml`
  - `vitest.config.ts`
  - `.prettierignore`
- `permission.ts` → `modules/auth/lib/types/permission.types.ts` (gộp với file cùng tên nếu đã có); `roles` import qua public entry sẵn có.
- ESLint:
  - thêm dòng boundary `shared/api` (không import `app/`, `layouts/`, `modules/`, `shared/components`, `shared/composables`);
  - `noGenerated` và luật `httpClient` cho phép `shared/api/**`, `modules/*/lib/api/**` và chỗ cũ `integrations/backend/endpoints|mappers` (tạm, xoá ở 05);
  - giữ luật module chỉ lấy `apiError`, `errorCode`; `session` chỉ cho `app`, `auth`.
- Docs: `docs/architecture/http-session.md`, `project-structure.md`, `module-boundaries.md`.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `src/integrations/backend/` chỉ còn `endpoints/`, `mappers/`.
