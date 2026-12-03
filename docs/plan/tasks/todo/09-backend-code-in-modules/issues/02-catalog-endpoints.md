# Catalog: products, categories, colors, sizes

Type: task
Status: ready-for-agent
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
