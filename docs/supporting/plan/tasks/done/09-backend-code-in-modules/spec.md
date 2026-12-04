# Chuyển code gọi Backend từ `src/integrations` về `shared/api` và module sở hữu

Status: done — ADR 0005 được duyệt ngày 03/12/2026; 5 issue xong 04/12/2026 (#163–#167).

## Nguồn quyết định

- [ADR 0005](../../../../../canonical/adr/0005-backend-code-in-owning-module.md) (thay phần vị trí code của [ADR 0003](../../../../../canonical/adr/0003-backend-api-boundary.md))
- [Map integrations-layout](../../../../archive/initiatives/integrations-layout/map.md) và 4 ticket đã giải:
  - [phân loại phần lõi](../../../../archive/initiatives/integrations-layout/issues/01-core-classification.md)
  - [module sở hữu](../../../../archive/initiatives/integrations-layout/issues/02-shared-endpoint-owners.md)
  - [hình dạng `lib/api/`](../../../../archive/initiatives/integrations-layout/issues/03-module-api-shape.md)
  - [ranh giới ESLint](../../../../archive/initiatives/integrations-layout/issues/04-boundaries-and-dto.md)

## Phạm vi

Chỉ di chuyển file, tách/gộp endpoint theo module sở hữu và viết lại luật ESLint. Không đổi UI, URL, payload API hay hành vi. Không mở tính năng mới, không nâng Contract Version. Làm trước [task 07](../../todo/07-mvp-api-integration/spec.md), để endpoint mới viết thẳng vào `lib/api/`.

## Delivery

Làm tuần tự: ESLint và alias của mỗi slice phải đúng cho cả phần đã chuyển lẫn phần chưa chuyển.

| # | Issue | Blocked by |
|---|---|---|
| 01 | [Lõi lên `shared/api`](issues/01-core-to-shared-api.md) | none |
| 02 | [Catalog: products, categories, colors, sizes](issues/02-catalog-endpoints.md) | 01 |
| 03 | [Tài khoản: auth, accounts, roles, vouchers](issues/03-account-endpoints.md) | 02 |
| 04 | [Module chưa có Contract: `pending-api` vào `lib/api/`](issues/04-pending-modules.md) | 03 |
| 05 | [Xoá `src/integrations` và đối chiếu cuối](issues/05-remove-integrations.md) | 04 |

## Gate chung cho issue

1. **Hành vi không đổi:** test cũ chỉ sửa đường dẫn/tên; spec của endpoint/mapper đi theo file. Không thêm test trừ khi gate dưới yêu cầu.
2. **Coverage API:** [checklist operation](../06-cms-architecture-design/api-contract-checklist.md) giữ 56 `typed`, 10 `blocked-no-contract`, 1 `external`; cập nhật cột owner/call site cho file đã chuyển.
3. **Luật và docs cùng PR:** `eslint.config.ts`, `eslint.config.spec.ts` (ca cho mọi luật mới), `MODULE_PUBLIC`, `MODULE_LIB_DIRS`, và docs nhắc đường dẫn đã chuyển (`docs/canonical/conventions/`, `docs/canonical/architecture/`, `GLOSSARY.md`).
4. **Lệnh:** `npm run lint`, `typecheck`, `test`, `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e`; `npm run gen:api` (hoặc bước kiểm generated của CI) không tạo diff.

## Tiêu chí kết thúc

Không còn `src/integrations`, alias `@integrations/*` hay luật ESLint nhắc tới nó. Mọi endpoint nằm ở `lib/api/` của module sở hữu theo ADR 0005, module khác chỉ `import type` hoặc dùng query public, có ca lint chứng minh. ADR 0003 ghi rõ phần bị ADR 0005 thay.
