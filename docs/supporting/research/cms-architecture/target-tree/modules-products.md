# Cây đích: module products

> **Ảnh chụp research lịch sử (nhãn được rà soát 04/12/2026), không phải inventory hay policy hiện hành.** Đây là cây đích ghi cho [issue 16](../../../plan/tasks/done/06-cms-architecture-design/issues/16-module-lib-layout.md), không phải danh sách file hiện tại. Tham khảo [ADR 0004](../../../../canonical/adr/0004-module-lib-layout.md), [ADR 0005](../../../../canonical/adr/0005-backend-code-in-owning-module.md), [kiến trúc CMS](../../../../canonical/architecture/README.md) và [conventions](../../../../canonical/conventions/README.md). [Mục lục research](README.md).

Cách đọc:

- File trong `lib/` đều chuyển từ thư mục cùng tên ở gốc module; chỉ ghi `← <đường dẫn cũ>` khi tên file hoặc nhánh khác (workflow cũ, đổi tên, `api/`); view trong `views/` lên gốc module. Đường dẫn cũ tính từ gốc module.
- `lib/components/common/`: component mà từ 2 màn hình trở lên dùng được tới, kể cả gián tiếp, tính theo import thật.
- `(public)`: có trong allowlist `MODULE_PUBLIC` của [`eslint.config.ts`](../../../../../eslint.config.ts), đường dẫn mới trong `lib/`.
- Spec (`*.spec.ts`) đi cùng file nó kiểm.

```text
src/modules/
└── products/
    ├── lib/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── ProductInfoForm.vue  ← product-editor/components/ProductInfoForm.vue
    │   │   │   └── ProductStatusBadge.vue
    │   │   ├── ImageUploader.vue  ← images/components/ImageUploader.vue
    │   │   ├── ProductFilters.vue  ← product-list/components/ProductFilters.vue
    │   │   ├── ProductImages.vue  ← images/components/ProductImages.vue
    │   │   ├── ProductSalePrices.vue  ← sale-prices/components/ProductSalePrices.vue
    │   │   ├── ProductTable.vue  ← product-list/components/ProductTable.vue
    │   │   └── ProductVariants.vue  ← variants/components/ProductVariants.vue
    │   ├── composables/
    │   │   ├── useProductCreate.ts  ← product-editor/composables/useProductCreate.ts
    │   │   ├── useProductEditor.ts  ← product-editor/composables/useProductEditor.ts
    │   │   ├── useProductImages.ts  ← images/composables/useProductImages.ts
    │   │   ├── useProductSalePrices.ts  ← sale-prices/composables/useProductSalePrices.ts
    │   │   └── useProductVariants.ts  ← variants/composables/useProductVariants.ts
    │   ├── queries/
    │   │   ├── productKeys.ts
    │   │   ├── useProductImageMutations.ts  ← images/queries/useProductImageMutations.ts
    │   │   ├── useProductMutations.ts  ← product-editor/queries/useProductMutations.ts
    │   │   ├── useProductQuery.ts
    │   │   ├── useProductsQuery.ts  ← product-list/queries/useProductsQuery.ts
    │   │   ├── useSalePriceMutations.ts  ← sale-prices/queries/useSalePrices.ts
    │   │   ├── useSalePricesQuery.ts  ← sale-prices/queries/useSalePrices.ts
    │   │   └── useVariantMutations.ts  ← variants/queries/useVariantMutations.ts
    │   ├── schemas/
    │   │   ├── product.schema.ts
    │   │   ├── productList.schema.ts  ← product-list/schemas/productList.schema.ts
    │   │   └── salePrice.schema.ts  ← sale-prices/schemas/salePrice.schema.ts
    │   ├── services/
    │   │   └── storageUpload.service.ts  ← images/services/storageUpload.service.ts
    │   └── types/
    │       ├── product.types.ts
    │       └── salePriceView.types.ts  ← sale-prices/types/salePriceView.types.ts
    ├── ProductCreateView.vue  ← product-editor/ProductCreateView.vue
    ├── ProductEditView.spec.ts
    ├── ProductEditView.vue
    ├── ProductListView.spec.ts  ← product-list/ProductListView.spec.ts
    ├── ProductListView.vue  ← product-list/ProductListView.vue
    └── products.routes.ts
```
