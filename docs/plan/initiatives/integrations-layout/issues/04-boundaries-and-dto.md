# Ranh giới ESLint và DTO sau khi bỏ `integrations`

Type: grilling
Status: open
Blocked by: 01, 02, 03

## Question

Viết lại các luật ESLint của [ADR 0003](../../../../adr/0003-backend-api-boundary.md) cho cây mới:

- Ai được import `generated` (chỉ `shared/api/` và file endpoint/mapper trong module)?
- Ai được import `httpClient` trực tiếp (endpoint, `pending-api`)?
- Component có được `import type` model từ endpoint không?
- `MODULE_PUBLIC` mở endpoint thế nào?
- Có cần một "Endpoint list" chung như [ADR 0005 của Storefront](../../../../../../fe-ecommerce-nike-style/docs/adr/0005-one-endpoint-list-request-functions-in-routes.md), hay `ContractClient` gõ theo `paths` đã đủ?

Bổ sung từ [ticket 01](01-core-classification.md):

- `Permission` về `modules/auth/lib/types/` (khi đó `roles` import `auth` qua public entry), hay chỗ khác?
- `session` ở lõi (đề xuất), hay ở `auth` kèm một interface nhỏ trong lõi?
- Giữ luật "module không import `client`, `session`, `errorPolicy`" bằng pattern mới, hay bỏ?
- `Paginated` ở `@shared/types` giữ nguyên hay gộp vào `shared/api/`?

Từ [ticket 02](02-shared-endpoint-owners.md): ESLint có chặn được "module khác chỉ `import type` từ endpoint của module sở hữu, không gọi hàm" không (vd `no-restricted-imports` với `allowTypeImports`, hay `@typescript-eslint/no-restricted-imports`)?

Từ [ticket 03](03-module-api-shape.md): người dùng muốn theo mẫu Storefront, nên câu "có cần Endpoint list chung" xét theo [ADR 0005 của Storefront](../../../../../../fe-ecommerce-nike-style/docs/adr/0005-one-endpoint-list-request-functions-in-routes.md). Ở Storefront, list này tồn tại vì có MSW và API mock cũ; CMS không có hai thứ đó, và ContractClient đã gõ path theo `paths`.

