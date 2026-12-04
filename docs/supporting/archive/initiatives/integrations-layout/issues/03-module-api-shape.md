# Hình dạng `lib/api/` trong module

Type: grilling
Status: resolved
Blocked by:

## Question

Trong `modules/<m>/lib/`, endpoint, mapper và type trả về đặt thế nào?

- Thư mục `lib/api/` riêng, hay để lẻ `lib/<m>.api.ts` như `<m>.pending-api.ts`?
- Mapper tách `<entity>.mapper.ts` (có spec riêng) hay gộp vào endpoint?
- Model trả về export từ endpoint hay đặt ở `lib/types/`?
- `<m>.pending-api.ts` đổi chỗ/tên cho khớp, hay giữ vì có ý nghĩa gating (`PendingPermission`)?

Đối chiếu [ADR 0004](../../../../../canonical/adr/0004-module-lib-layout.md) để không thêm loại thư mục mới không cần thiết.

Từ [ticket 01](01-core-classification.md): tên `api/` chưa có trong `MODULE_LIB_DIRS` của ESLint; tên chốt ở đây là glob cho luật `noGenerated` mới.

## Answer

Ngày 03/12/2026 người dùng chọn "làm tương tự mẫu của Storefront". Mẫu đó: `_lib/api/` của route chứa request function, mapper DTO và test cạnh nhau (`products/_lib/api/catalog.api.ts`, `catalog.mapper.ts`, `catalog.mapper.test.ts`), theo [ADR 0005 của Storefront](../../../../../../../fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md). Áp vào CMS:

```text
modules/<m>/lib/
├── api/
│   ├── <entity>.api.ts          # endpoint typed qua ContractClient, export model trả về
│   ├── <entity>.api.spec.ts
│   ├── <entity>.mapper.ts       # chỉ khi DTO lệch model; thuần, có spec
│   ├── <entity>.mapper.spec.ts
│   └── <m>.pending-api.ts       # endpoint chưa có trong Contract, giữ hậu tố để thấy gating
├── queries/  composables/  components/  schemas/  types/ …
```

- **Thư mục `lib/api/`:** mọi code gọi Backend của module nằm ở đây, kể cả `pending-api`; thêm `api` vào `MODULE_LIB_DIRS`. Đây là glob cho luật `noGenerated` mới (ticket 04).
- **Mapper tách file** `<entity>.mapper.ts` cạnh endpoint, có spec riêng, như `catalog.mapper.ts` của Storefront. Chỉ tạo khi DTO lệch model (quy tắc cũ của ADR 0003 giữ nguyên).
- **`<m>.pending-api.ts` chuyển vào `lib/api/`,** giữ hậu tố `.pending-api` vì hậu tố cho thấy route còn bị `PendingPermission` chặn. Public entry `orders/lib/orders.pending-api` đổi đường thành `orders/lib/api/orders.pending-api`.
- **Model trả về vẫn export từ `<entity>.api.ts`.** Khác Storefront: Storefront parse response bằng Zod nên model nằm ở `_lib/schemas/`. CMS không parse runtime, type lấy từ Contract qua ContractClient, nên không tạo transport schema. `lib/schemas/` của CMS giữ nghĩa Zod cho form và tham số danh sách. `lib/types/` chỉ chứa type nội bộ của module, không chép model.
- **Tên file:** giữ hậu tố `.api.ts` của CMS (camelCase theo ADR 0001), không theo kebab-case của Storefront.

