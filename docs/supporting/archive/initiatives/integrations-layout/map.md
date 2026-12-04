# Bỏ `src/integrations`: code Backend theo người dùng nó

Labels: wayfinder:map
Status: closed — đạt đích ngày 03/12/2026.

## Destination

Một ADR mới của CMS (thay phần vị trí code của [ADR 0003](../../../../canonical/adr/0003-backend-api-boundary.md)) được duyệt, cùng một task spec chia issue sẵn sàng triển khai, để không còn `src/integrations`: phần lõi gọi Backend ở `src/shared/api/`, endpoint và mapper ở module sở hữu. Việc chuyển code nằm ngoài map.

## Notes

- Người dùng duyệt ngày 03/12/2026:
  - đích là ADR + task spec;
  - hướng **module sở hữu**: mỗi endpoint thuộc một module ở `modules/<m>/lib/api/`, module khác dùng qua `MODULE_PUBLIC`; chỉ phần lõi lên `src/shared/api/`;
  - không chép nguyên [ADR 0004 của Storefront](../../../../../../fe-ecommerce-nike-style/docs/canonical/adr/0004-backend-code-shared-or-module.md) vì [project-structure](../../../../canonical/conventions/project-structure.md) cấm code nghiệp vụ trong `shared/`;
  - chốt và chuyển trước [task 07](../../../plan/tasks/todo/07-mvp-api-integration/spec.md) để endpoint mới viết thẳng vào chỗ cuối.
- Mỗi phiên đọc skill wayfinder, grilling, domain-modeling; đọc [ADR 0003](../../../../canonical/adr/0003-backend-api-boundary.md), [ADR 0004](../../../../canonical/adr/0004-module-lib-layout.md), [module-boundaries](../../../../canonical/conventions/module-boundaries.md).
- Hiện trạng (03/12/2026, quét import tĩnh, không tính spec):
  - endpoint một module dùng:
    - `salePrices` → products
    - `staff` → accounts
    - `vouchers` → vouchers
    - `auth` → auth, app
  - endpoint nhiều module dùng:
    - `categories` → categories, products
    - `productOptions` → colors, sizes, products
    - `products` → products, dashboard
    - `roles` → accounts, roles
  - 8 mapper chỉ được endpoint của nó dùng;
  - `client/httpClient` → app và 5 `*.pending-api.ts`;
  - `errors/apiError` → app, shared, 8 module;
  - `errors/errorPolicy` → app, shared;
  - `session/session` → app, auth, testing;
  - `permission.ts` → auth, roles.
- Ticket chỉ có label wayfinder; đề xuất trong ticket không phải quyết định.

## Decisions so far

- [Phân loại phần lõi: session, permission, errors, generated](issues/01-core-classification.md): client, errors, session, generated là lõi, về `src/shared/api/`; `permission.ts` biết nghiệp vụ, đề xuất về `auth`.
- [Module sở hữu của endpoint nhiều module dùng](issues/02-shared-endpoint-owners.md): endpoint thuộc module có tài nguyên trong path; tách `productOptions` thành `colors`/`sizes`; gán Vai trò chuyển sang `accounts`; module khác chỉ dùng type hoặc query public.
- [Hình dạng `lib/api/` trong module](issues/03-module-api-shape.md): theo mẫu Storefront, `lib/api/` chứa endpoint, mapper (tách file) và `pending-api`; model vẫn export từ endpoint vì CMS không parse Zod.
- [Ranh giới ESLint và DTO sau khi bỏ `integrations`](issues/04-boundaries-and-dto.md): `generated` và `httpClient` chỉ trong `shared/api/` và `lib/api/`; endpoint module khác chỉ `import type`; `Permission` về `auth`, `session` ở lõi; không tạo Endpoint list.
- [Viết ADR và task spec cho việc chuyển code](issues/05-adr-and-task-spec.md): người dùng duyệt ADR 0005 và task 09 ngày 03/12/2026; map đạt đích và được lưu trữ.

## Not yet specified

- Không còn: cách chia issue, file ngoài `src/` và docs bị ảnh hưởng đã vào [task 09](../../../plan/tasks/done/09-backend-code-in-modules/spec.md) (ticket 05). Map đạt đích khi người dùng duyệt ADR 0005 và task 09.

## Out of scope

- Thực hiện việc chuyển code (làm theo task spec sau khi map đạt đích).
- Thay đổi ở Storefront hay Backend.
- Viết 10 endpoint chưa có trong API Contract (task 07).
