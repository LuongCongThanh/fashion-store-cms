# Lõi lên `shared/api`

Type: task
Status: done
PR: #163
Blocked by: none

## Mục tiêu

Chuyển phần lõi của `src/integrations/backend/` sang `src/shared/api/` theo [ADR 0005](../../../../../../canonical/adr/0005-backend-code-in-owning-module.md). Endpoint và mapper tạm ở chỗ cũ, chuyển ở 02–04.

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
- Docs: `docs/canonical/architecture/http-session.md`, `project-structure.md`, `module-boundaries.md`.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `src/integrations/backend/` chỉ còn `endpoints/`, `mappers/`.

## Comments

### 03/12/2026 — report

Người dùng duyệt ADR 0005 và yêu cầu làm issue này (03/12/2026).

- **Chuyển** (`git mv`):
  - `src/integrations/backend/{client,errors,session,generated}` → `src/shared/api/`, kèm spec;
  - import đổi sang `@shared/api/...`;
  - `src/integrations/backend/` còn `endpoints/`, `mappers/`, `permission.ts`.
- **`permission.ts` chưa chuyển:** `auth.api.ts`, `roles.api.ts` còn ở `integrations` import nó, mà `integrations` không được import module. Dời sang [issue 03](03-account-endpoints.md), kèm cách đặt cho khớp luật `noGenerated`.
- **Ngoài `src/`:**
  - `scripts/GenApi.ts` (`OUTPUT`, header);
  - header của `api.generated.ts` (giữ trùng; viết `modules/<m>/lib/api/` vì `*/` đóng comment);
  - `.github/workflows/ci.yml`, `vitest.config.ts`, `.prettierignore`;
  - `scripts/contract-bump.sh`.
- **ESLint:**
  - `noGenerated`, `BACKEND_CALLS` trỏ `@shared/api/...`;
  - allowlist `INTEGRATION_PUBLIC` áp cho cả `@shared/api/` và `@integrations/backend/`;
  - dòng mới `shared/api (DTO ok)`: không import tầng trên, UI dùng chung hay `@integrations/` (`noBackendEndpoints`);
  - `shared/api` thêm vào `NEW_ROOTS` (tên file camelCase).
- **ESLint spec:**
  - đường dẫn cũ đổi sang `shared/api`;
  - thêm 5 ca: lõi dùng generated được; lõi không import endpoint, mapper hay module; endpoint dùng `contractClient` được;
  - test allowlist tìm file ở cả hai gốc.
- **Docs:**
  - `GLOSSARY.md` (Generated API), `architecture/README.md`, `data-flow.md`, `http-session.md`;
  - `conventions/module-boundaries.md`, `project-structure.md`, `api-errors.md` (link);
  - link tới file đã chuyển trong `research/`, `archive/` (chỉ đổi đích link).
- **Coverage API:** không đổi (56 `typed`, 10 `blocked-no-contract`, 1 `external`). Checklist không có dòng trỏ file lõi.
- **Lệnh:**
  - `npm run lint`, `typecheck`, `test` (444 pass), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e` (6 pass): đạt;
  - `npm run gen:api` rồi `git diff --exit-code src/shared/api/generated/api.generated.ts`: sạch.

