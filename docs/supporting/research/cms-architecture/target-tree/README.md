# Cây đích của `src/` theo ADR 0004

> Research bổ trợ [ADR 0004](../../../../canonical/adr/0004-module-lib-layout.md). Vẽ vị trí đích của từng file trong `src/` sau migration, tính từ source tại commit d37fdaf. Đây là đề xuất để review trước khi chuyển source; issue thực hiện kiểm lại trên source mới nhất.

## Cây cấp 1

```text
src/
├── app/            không đổi
├── assets/         không đổi
├── i18n/           không đổi
├── integrations/   không đổi
├── layouts/        không đổi
├── modules/        13 module, mỗi module một lib/
├── pwa/            không đổi
├── shared/         không đổi (cấu trúc issue 04c, không có lib/)
├── styles/         không đổi
├── testing/        không đổi
├── App.vue
├── env.d.ts
└── main.ts
```

`features/` không còn sau issue 11–14; issue 15 xoá thư mục và alias `@features`.

## Theo phần

| Phần | File | Issue |
| --- | --- | --- |
| `accounts`, `auth`, `categories`, `colors`, `roles`, `sizes`, `vouchers` | [modules-migrated.md](modules-migrated.md) | [16](../../../plan/tasks/done/06-cms-architecture-design/issues/16-module-lib-layout.md) |
| `products` | [modules-products.md](modules-products.md) | [16](../../../plan/tasks/done/06-cms-architecture-design/issues/16-module-lib-layout.md) |
| `customers`, `dashboard`, `inventory`, `orders`, `settings` (từ `features/`) | [modules-features.md](modules-features.md) | [11](../../../plan/tasks/done/06-cms-architecture-design/issues/11-orders.md)–[14](../../../plan/tasks/done/06-cms-architecture-design/issues/14-settings-dashboard.md) |
| `app`, `assets`, `i18n`, `integrations`, `layouts`, `pwa`, `shared`, `styles`, `testing` | [platform.md](platform.md) | không đổi |

## Kết quả phân loại

- `lib/components/common/` có 9 component: `CategoryForm`, `OrderStatusBadge`, `PaymentStatusBadge`, `PermissionMatrix`, `ProductInfoForm`, `ProductStatusBadge`, `RoleForm`, `VoucherForm`, `VoucherStatusBadge`. Các component còn lại chỉ một màn hình dùng.
- Đổi tên: `accounts.routes.ts`, `useInternalAccountsQuery.ts`, `useVouchersQuery.ts`, `useColorMutations.ts`, `useSizeMutations.ts`; `useSalePrices.ts` tách thành `useSalePricesQuery.ts` và `useSalePriceMutations.ts`. File của `features/` đổi sang camelCase theo ADR 0001.
- File gọi endpoint chưa có trong API Contract nằm ở `lib/<module>.pending-api.ts`, route giữ `PendingPermission`.
- Xoá `features/orders/UseOrders.ts` (barrel); `customers` import thẳng `orders/lib/orders.pending-api.ts` và `orders/lib/types/order.types.ts` qua allowlist.
