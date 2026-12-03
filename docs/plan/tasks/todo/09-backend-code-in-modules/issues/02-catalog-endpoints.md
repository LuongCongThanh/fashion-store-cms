# Catalog: products, categories, colors, sizes

Type: task
Status: done
PR: #164
Blocked by: 01

## Mục tiêu

Endpoint và mapper của catalog về `lib/api/` của module sở hữu ([ticket 02 của map](../../../../../archive/initiatives/integrations-layout/issues/02-shared-endpoint-owners.md)).

## Công việc

- `products.api.ts`, `salePrices.api.ts`, `product.mapper.ts` (+ spec) → `modules/products/lib/api/`.
- `categories.api.ts`, `category.mapper.ts` → `modules/categories/lib/api/`.
- Tách `productOptions.api.ts`:
  - `modules/colors/lib/api/colors.api.ts` + `color.mapper.ts`
  - `modules/sizes/lib/api/sizes.api.ts` + `size.mapper.ts`
  - Spec `catalogOptions.api.spec.ts` tách theo hai file.
- `MODULE_PUBLIC` thêm `lib/api/categories.api`, `lib/api/colors.api`, `lib/api/sizes.api`. Luật `@typescript-eslint/no-restricted-imports` (`allowTypeImports: true`) chặn module khác import giá trị từ `lib/api/` của module này; spec lint có ca type được phép và ca hàm bị chặn.
- `products` mở query đếm Sản phẩm (ví dụ `lib/queries/useProductCountQuery.ts`, thêm vào `MODULE_PUBLIC`) cho `dashboard`. Endpoint dashboard gọi query này thay cho `useProductsApi()`; giữ test của widget.
- Thêm `api` vào `MODULE_LIB_DIRS`.

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). `products`, `categories`, `colors`, `sizes` không còn import `@integrations/`.

## Comments

### 04/12/2026 — report

Người dùng yêu cầu làm hết task 09 (04/12/2026).

- **Chuyển** (`git mv`):
  - `products.api.ts` (+ spec), `salePrices.api.ts`, `product.mapper.ts` → `modules/products/lib/api/`;
  - `categories.api.ts`, `category.mapper.ts` → `modules/categories/lib/api/`;
  - `color.mapper.ts` → `modules/colors/lib/api/`, `size.mapper.ts` → `modules/sizes/lib/api/`.
- **Tách `productOptions.api.ts`** thành `colors/lib/api/colors.api.ts` (`createColorsApi`, `useColorsApi`) và `sizes/lib/api/sizes.api.ts` (`createSizesApi`, `useSizesApi`); method đổi thành `list`/`create`/`update` như các endpoint khác. `catalogOptions.api.spec.ts` tách thành `categories.api.spec.ts`, `colors.api.spec.ts`, `sizes.api.spec.ts` (giữ nguyên các ca).
- **Dashboard:**
  - `products/lib/queries/useProductCountQuery.ts` trả `queryOptions`, với key dưới `productKeys.lists()` để mutation danh sách làm mới luôn số này;
  - `dashboard.pending-api.ts` đọc qua `queryClient.query(...)` (`fetchQuery` đã deprecated), không gọi endpoint của products;
  - test widget `products` giữ nguyên và đạt.
- **ESLint:**
  - thêm `api` vào `MODULE_LIB_DIRS`;
  - dòng `modules/<m>/lib/api (DTO ok)` cho phép Generated API và `client/`;
  - `moduleTypeOnly` suy từ `MODULE_PUBLIC`: entry trong `lib/api/` của module khác chỉ cho `import type`; áp cho module, app, layouts, router;
  - `BACKEND_CALLS` thêm `@modules/*/lib/api/**`, nên component chỉ `import type` từ endpoint;
  - `MODULE_PUBLIC` thêm `categories/lib/api/categories.api`, `colors/lib/api/colors.api`, `sizes/lib/api/sizes.api`, `products/lib/queries/useProductCountQuery`;
  - spec có 8 ca mới (type được, hàm bị chặn, query public được) và đổi các ca cũ sang đường mới.
- **Docs:**
  - checklist: dòng colors, sizes, dashboard;
  - `architecture/README.md` (public entry);
  - `module-boundaries.md` (endpoint của module);
  - `feature-structure.md` (khung có `api/`);
  - `project-structure.md`, `data-flow.md` (đường dẫn);
  - link trong `archive/`, `research/`.
- **Coverage API:** 56 `typed`, 10 `blocked-no-contract`, 1 `external`, không đổi.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (456 pass), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e` (6 pass): đạt.

