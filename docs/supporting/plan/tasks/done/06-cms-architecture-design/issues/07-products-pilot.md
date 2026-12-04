# Chuyển products làm mẫu theo chức năng

Type: task
Status: done
Blocked by: 06

Work Item: `P0-CAT-CMS-PILOT` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

products list/create/editor/variants/images/sale-prices, endpoints/mapping/queries cùng consumers categories/colors/sizes public hiện hữu.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Tách endpoint+mapper vào integration, query/cache vào modules; form schema/type/utility theo owner. Upload service chỉ khi seam có giá trị, storage không gắn auth Backend. Giữ các public dependencies cũ tạm đến ticket owner; không import private file bên module mới.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 07 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

List/filter/URL/create/edit/variant/image/sale price tests và flow E2E bị tác động pass; không hứa nhiều request atomic; giữ dirty draft, image cancel/progress, payload/permissions/URL/UI. Review mẫu trước mở rộng.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 02/12/2026 — report

**Cấu trúc** (`git mv`, đổi hoa thường qua tên tạm; `src/features/products/` không còn):

- Gốc module: `products.routes.ts`, `ProductEditView.vue` (+ spec), `components/ProductStatusBadge.vue`, `schemas/product.schema.ts`, `types/product.types.ts` (chỉ còn `PRODUCT_STATUSES`, `PRODUCT_GENDERS` `satisfies` kiểu contract, và `ColorGallery`), `queries/productKeys.ts`, `queries/useProductQuery.ts` (`useProductQuery`, `useInvalidateProduct`).
- `product-list/`: `ProductListView.vue` (+ spec), `components/ProductFilters.vue`, `ProductTable.vue`, `queries/useProductsQuery.ts`, `schemas/productList.schema.ts`.
- `product-editor/`: `ProductCreateView.vue`, `components/ProductInfoForm.vue`, `composables/useProductCreate.ts`, `useProductEditor.ts`, `queries/useProductMutations.ts`.
- `variants/`: `components/ProductVariants.vue`, `composables/useProductVariants.ts`, `queries/useVariantMutations.ts`.
- `images/`: `components/ImageUploader.vue`, `ProductImages.vue`, `composables/useProductImages.ts`, `queries/useProductImageMutations.ts`, `services/storageUpload.service.ts` (`postToStorage`, `StorageUploadError`: request external, không gắn auth Backend; service vì nó là seam thật giữa mutation và kho ảnh).
- `sale-prices/`: `components/ProductSalePrices.vue`, `composables/useProductSalePrices.ts`, `queries/useSalePrices.ts`, `schemas/salePrice.schema.ts`, `types/salePriceView.types.ts`.
- Integration: `endpoints/products.api.ts` (`createProductsApi`, `useProductsApi`, model `ProductListItem`, `ProductDetail`, `ProductVariant`, `ProductImage`, kiểu `ProductStatus`, `ProductGender`, `VariantStatus` từ contract, kiểu body `ContractBody<…>`), `endpoints/salePrices.api.ts` (`createSalePricesApi`, `useSalePricesApi`, `SalePrice`), `mappers/product.mapper.ts`. `types/SalePrice.types.ts` bỏ (model sang endpoint).

**Lệch inventory, có lý do:**

- `ProductEditView.vue` ở gốc module, không trong `product-editor/`: view ghép component của bốn workflow; lint cấm workflow import file riêng của workflow anh em (ca có sẵn trong `eslint.config.spec.ts`). Gốc module là "owner chung gần nhất" theo guide.
- Model Sản phẩm và Giá khuyến mãi ở endpoint, không ở `modules/products/types`: mapper ở `integrations/` không được import `modules/` (cùng quyết định 05c, ADR 0003 type đi theo owner).
- `useProductsApi`/`useSalePricesApi` ở endpoint (chỉ endpoint và runtime dùng `client/httpClient`, issue 03); module không có `composables/useXApi`.
- `components/` được `import type` từ `endpoints/` (`allowTypeImports` trên phần `BACKEND_CALLS` của luật presentational): comment cạnh `BACKEND_CALLS` đã ghi ý định này nhưng rule chưa làm; component vẫn không được import giá trị (gọi endpoint). Ca mới trong `eslint.config.spec.ts`.

**Coverage API (gate 1):** 19 dòng Slice 07 `typed` qua ContractClient (path params, query, body, response theo contract; không còn `as DTO`); dòng upload storage `external`, owner `storageUpload.service.ts`. Thay đổi trên dây: archive/unarchive Sản phẩm và Biến thể không gửi body `{}` nữa (contract không có body); path archive/unarchive Biến thể không còn ghép động. `endpoints/products.api.spec.ts` (mới) kiểm method/path/body của từng operation, query của list, mapping detail/list/ảnh/giá khuyến mãi.

**Docs (gate 2):** `architecture/README.md` (trạng thái migration, mục Media Upload), `data-flow.md`, `http-session.md`, `navigation.md`, `conventions/module-structure.md`, `project-structure.md`, `module-boundaries.md` (view ghép workflow ở gốc module, `import type` từ endpoint trong component), `guide.md` (ghi hai lệch trên); link trong `docs/supporting/research`, `docs/supporting/archive` trỏ file mới. GLOSSARY không nhắc đường dẫn products.

**Public entry (gate 3):** `modules/products` không có public entry (không module nào dùng); chỉ `app/router/routes.ts` import `products.routes.ts` (luật route). Endpoint ở `endpoints/` là public của integration.

**Draft dirty (gate 4):** `ProductEditView.spec.ts` "preserves unsaved edits when a background refresh returns changed server data" giữ nguyên và đạt.

**ESLint spec:** các ca dùng `features/products` làm ví dụ cây cũ đổi sang `features/roles` (còn đủ `UseRoles`, api, components, composables, schemas, types, views), giữ đúng ý từng ca.

**Lệnh:** `npm run lint`, `typecheck`, `test` (49 file, 425 test), `build`, `knip`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt. Không hứa nhiều request atomic (giữ comment lô giá khuyến mãi); dirty draft, cancel/progress ảnh, payload, quyền, URL giữ nguyên (test view, composable hiện có đạt không sửa ca).

**Cho slice 08–14:** theo mẫu này — endpoint `createXApi` + `useXApi` + model ở `integrations/backend/endpoints/x.api.ts` qua ContractClient; key ở `modules/x/queries/xKeys.ts`; query/mutation theo workflow; view ghép nhiều workflow đặt ở gốc module.
