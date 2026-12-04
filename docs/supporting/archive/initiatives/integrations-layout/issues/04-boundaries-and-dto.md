# Ranh giới ESLint và DTO sau khi bỏ `integrations`

Type: grilling
Status: resolved
Blocked by: 01, 02, 03

## Question

Viết lại các luật ESLint của [ADR 0003](../../../../../canonical/adr/0003-backend-api-boundary.md) cho cây mới:

- Ai được import `generated` (chỉ `shared/api/` và file endpoint/mapper trong module)?
- Ai được import `httpClient` trực tiếp (endpoint, `pending-api`)?
- Component có được `import type` model từ endpoint không?
- `MODULE_PUBLIC` mở endpoint thế nào?
- Có cần một "Endpoint list" chung như [ADR 0005 của Storefront](../../../../../../../fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md), hay `ContractClient` gõ theo `paths` đã đủ?

Bổ sung từ [ticket 01](01-core-classification.md):

- `Permission` về `modules/auth/lib/types/` (khi đó `roles` import `auth` qua public entry), hay chỗ khác?
- `session` ở lõi (đề xuất), hay ở `auth` kèm một interface nhỏ trong lõi?
- Giữ luật "module không import `client`, `session`, `errorPolicy`" bằng pattern mới, hay bỏ?
- `Paginated` ở `@shared/types` giữ nguyên hay gộp vào `shared/api/`?

Từ [ticket 02](02-shared-endpoint-owners.md): ESLint có chặn được "module khác chỉ `import type` từ endpoint của module sở hữu, không gọi hàm" không (vd `no-restricted-imports` với `allowTypeImports`, hay `@typescript-eslint/no-restricted-imports`)?

Từ [ticket 03](03-module-api-shape.md): người dùng muốn theo mẫu Storefront, nên câu "có cần Endpoint list chung" xét theo [ADR 0005 của Storefront](../../../../../../../fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md). Ở Storefront, list này tồn tại vì có MSW và API mock cũ; CMS không có hai thứ đó, và ContractClient đã gõ path theo `paths`.

## Answer

Người dùng đồng ý cả 7 đề xuất ngày 03/12/2026 (theo mẫu Storefront):

1. **`generated`** chỉ được import trong `shared/api/**` và `modules/*/lib/api/**`. Component, query, view không import.
2. **`httpClient`** chỉ được gọi trong `shared/api/**` và `modules/*/lib/api/**` (kể cả `pending-api`). `app/runtime.ts` vẫn tạo client.
3. **Endpoint của module khác** chỉ được `import type`: dùng `@typescript-eslint/no-restricted-imports` với `allowTypeImports: true` (rule có sẵn trong `node_modules/@typescript-eslint/eslint-plugin`). `MODULE_PUBLIC` thêm `lib/api/categories.api`, `colors.api`, `sizes.api`, `roles.api`, chỉ cho type.
4. **`Permission`** về `modules/auth/lib/types/permission.types.ts` (public entry sẵn có; `roles` lấy qua đó). **`session`** ở lõi `shared/api/session/`.
5. **Giữ luật cũ:** module chỉ lấy `ApiError`, `errorCode` từ `shared/api`; chỉ `lib/api/` lấy `client`; chỉ `app` và `auth` lấy `session`. Luật lõi không import `shared/components`, `shared/composables` giữ nguyên.
6. **Không tạo Endpoint list chung** như ADR 0005 của Storefront: list đó phục vụ MSW và API mock cũ, CMS không có; `ContractClient` đã kiểm path theo `paths` nên `tsc` báo khi path mất.
7. **`Paginated`** giữ ở `@shared/types/pagination.types`: `shared/components/table/DataTablePagination.vue` cũng dùng, không riêng API.

