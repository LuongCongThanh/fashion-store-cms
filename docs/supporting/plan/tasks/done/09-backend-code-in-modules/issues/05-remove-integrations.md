# Xoá `src/integrations` và đối chiếu cuối

Type: task
Status: done
PR: #167
Blocked by: 04

## Công việc

- Xoá `src/integrations/` (đã rỗng), alias `@integrations/*` (`tsconfig.app.json`, `internalPattern` của perfectionist), các luật/dòng ESLint nhắc tới nó (`INTEGRATION_PUBLIC`, `BACKEND_CALLS` cũ, glob tạm ở 01) và ca tương ứng trong `eslint.config.spec.ts`.
- ADR 0003: ghi phần vị trí code được ADR 0005 thay; ADR 0005 đổi `Status: accepted` nếu chưa.
- Rà docs: `docs/canonical/architecture/README.md`, `data-flow.md`, `docs/canonical/conventions/*`, `GLOSSARY.md`, `docs/canonical/testing/`. Không sửa `docs/supporting/research/`, `docs/supporting/archive/` (lịch sử).
- Đối chiếu: import graph không có cycle runtime; `knip`; checklist 56/10/1 như trước.
- Đóng [map integrations-layout](../../../../../archive/initiatives/integrations-layout/map.md) (chuyển sang `docs/supporting/archive/initiatives/`) nếu chưa đóng.

## Tiêu chí hoàn tất

Tiêu chí kết thúc của [spec](../spec.md); report ghi lệnh thực sự chạy và kết quả.

## Comments

### 04/12/2026 — report

- **Xoá:**
  - `src/integrations/` không còn trên đĩa (git không giữ thư mục rỗng);
  - alias `@integrations/*` ở `tsconfig.app.json` và ở `internalPattern` của perfectionist;
  - `integrations` khỏi `NEW_ROOTS`.
- **ESLint:**
  - bỏ dòng `integrations`, `integrations/backend (DTO ok)` và luật `noBackendEndpoints`; `noApiCoreUpward` (chặn `@modules/**`) đã đủ để lõi không biết endpoint;
  - `INTEGRATION_PUBLIC` đổi thành `API_CORE_PUBLIC = ['errors/apiError', 'errors/errorCode']` (bỏ `endpoints/`), chỉ tính từ `@shared/api/`;
  - đổi tên theo: `MODULE_API_CORE_EXTRA`, `apiCoreBoundary`, `apiCorePublic`, `apiCoreForRuntime`, `apiCoreForErrorPolicy`;
  - `BACKEND_CALLS` bỏ `@integrations/backend/endpoints`.
- **Spec ESLint:**
  - bỏ ca `src/integrations/storage`;
  - ca lõi không biết endpoint đổi sang `@modules/auth/lib/api/auth.api`;
  - test allowlist chỉ còn gốc `src/shared/api/`;
  - 191 ca qua.
- **Docs:**
  - ADR 0003 ghi phần vị trí code bị ADR 0005 thay; ADR 0001, 0002, 0004 thêm ghi chú trỏ ADR 0005; ADR 0005 đã `accepted`;
  - `architecture/README.md`, `data-flow.md` (sơ đồ, bảng tầng, mục DTO), `http-session.md`;
  - `conventions/module-structure.md`, `module-boundaries.md`, `project-structure.md` (bỏ dòng alias);
  - `GLOSSARY.md`, `docs/canonical/testing/` không nhắc `integrations`;
  - `docs/supporting/research/`, `docs/supporting/archive/` và task 06 không sửa.
- **Đối chiếu:**
  - import graph: script trong máy theo alias `@x/` → `src/x/`, bỏ `import type` và spec. Kết quả 254 file, 667 cạnh, 0 vòng. Không dùng được `madge` vì không tải package mới;
  - `npm run knip`: đạt;
  - checklist API: 56 `typed`, 10 `blocked-no-contract`, 1 `external` như trước.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (461 pass), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run gen:api` + `git diff --exit-code` file generated, `npm run test:e2e` (6 pass): đạt.

