# Bỏ `src/integrations`: code Backend theo người dùng nó

Labels: wayfinder:map

## Destination

Một ADR mới của CMS (thay phần vị trí code của [ADR 0003](../../../adr/0003-backend-api-boundary.md)) được duyệt, cùng một task spec chia issue sẵn sàng triển khai, để không còn `src/integrations`: phần lõi gọi Backend ở `src/shared/api/`, endpoint và mapper ở module sở hữu. Việc chuyển code nằm ngoài map.

## Notes

- Người dùng duyệt ngày 03/12/2026:
  - đích là ADR + task spec;
  - hướng **module sở hữu**: mỗi endpoint thuộc một module ở `modules/<m>/lib/api/`, module khác dùng qua `MODULE_PUBLIC`; chỉ phần lõi lên `src/shared/api/`;
  - không chép nguyên [ADR 0004 của Storefront](../../../../../fe-ecommerce-nike-style/docs/adr/0004-backend-code-shared-or-module.md) vì [project-structure](../../../conventions/project-structure.md) cấm code nghiệp vụ trong `shared/`;
  - chốt và chuyển trước [task 07](../../tasks/todo/07-mvp-api-integration/spec.md) để endpoint mới viết thẳng vào chỗ cuối.
- Mỗi phiên đọc skill wayfinder, grilling, domain-modeling; đọc [ADR 0003](../../../adr/0003-backend-api-boundary.md), [ADR 0004](../../../adr/0004-module-lib-layout.md), [module-boundaries](../../../conventions/module-boundaries.md).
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

## Not yet specified

- Cách chia migration thành issue/PR (theo module hay theo tầng) và thứ tự với ESLint; chốt trong ticket viết spec sau khi biết hình dạng `lib/api/`.
- Tài liệu và quy trình bị ảnh hưởng: `api-contract-checklist` (cột owner), hướng dẫn nâng Contract Version, `knip`, `CheckDocs`. Ticket 01 đã liệt kê: `scripts/GenApi.ts`, `ci.yml`, `vitest.config.ts`, `.prettierignore`, alias `@integrations/*` phải đổi cùng PR chuyển file generated; docs `GLOSSARY.md`, `http-session.md`, `module-boundaries.md`, `project-structure.md`.

## Out of scope

- Thực hiện việc chuyển code (làm theo task spec sau khi map đạt đích).
- Thay đổi ở Storefront hay Backend.
- Viết 10 endpoint chưa có trong API Contract (task 07).
