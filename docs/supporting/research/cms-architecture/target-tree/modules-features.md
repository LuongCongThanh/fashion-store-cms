# Cây đích: 5 module còn ở features/

> **Ảnh chụp research lịch sử (nhãn được rà soát 04/12/2026), không phải inventory hay policy hiện hành.** Đây là cây đề xuất cho [issue 11](../../../plan/tasks/done/06-cms-architecture-design/issues/11-orders.md)–[14](../../../plan/tasks/done/06-cms-architecture-design/issues/14-settings-dashboard.md), trước khi các issue kiểm lại và thực hiện migration; không mô tả `features/` hiện tại. Xem [ADR 0004](../../../../canonical/adr/0004-module-lib-layout.md), [ADR 0005](../../../../canonical/adr/0005-backend-code-in-owning-module.md), [kiến trúc CMS](../../../../canonical/architecture/README.md) và [conventions](../../../../canonical/conventions/README.md). [Mục lục research](README.md).

Cách đọc:

- File trong `lib/` đều chuyển từ thư mục cùng tên ở gốc module; chỉ ghi `← <đường dẫn cũ>` khi tên file hoặc nhánh khác (workflow cũ, đổi tên, `api/`); view trong `views/` lên gốc module. Đường dẫn cũ tính từ gốc module.
- `lib/components/common/`: component mà từ 2 màn hình trở lên dùng được tới, kể cả gián tiếp, tính theo import thật.
- `(public)`: có trong allowlist `MODULE_PUBLIC` của [`eslint.config.ts`](../../../../../eslint.config.ts), đường dẫn mới trong `lib/`.
- Spec (`*.spec.ts`) đi cùng file nó kiểm.

Riêng phần này:

- `<module>.pending-api.ts`: gọi endpoint chưa có trong API Contract (`blocked-no-contract` trong [checklist operation](../../../plan/tasks/done/06-cms-architecture-design/api-contract-checklist.md)); route giữ `PendingPermission`. Không tạo `lib/queries/` hay endpoint cho tới khi Backend công bố Contract. `dashboard.pending-api.ts` còn gọi danh sách sản phẩm qua endpoint `products.api.ts` đã có.
- Xoá `orders/UseOrders.ts`: `customers` dùng `useOrdersQuery` và `Order` qua hai file `(public)` của `orders`.

```text
src/modules/
├── customers/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── CustomerActivity.vue
│   │   │   ├── CustomerAddressList.vue
│   │   │   ├── CustomerFilters.vue
│   │   │   ├── CustomerOrderTable.vue
│   │   │   ├── CustomerProfile.vue
│   │   │   └── CustomerTable.vue
│   │   ├── schemas/
│   │   │   └── customerList.schema.ts  ← schemas/CustomerList.schema.ts
│   │   ├── types/
│   │   │   └── customer.types.ts  ← types/Customer.types.ts
│   │   └── customers.pending-api.ts  (chặn bằng PendingPermission) ← api/Customers.api.ts
│   ├── CustomerDetailView.spec.ts
│   ├── CustomerDetailView.vue
│   ├── CustomerListView.spec.ts
│   ├── CustomerListView.vue
│   └── customers.routes.ts  ← Customers.routes.ts
├── dashboard/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── DashboardList.vue
│   │   │   ├── OrderChart.vue
│   │   │   ├── RevenueChart.vue
│   │   │   ├── StatCard.spec.ts
│   │   │   └── StatCard.vue
│   │   ├── types/
│   │   │   └── dashboard.types.ts  ← types/Dashboard.types.ts
│   │   └── dashboard.pending-api.ts  (chặn bằng PendingPermission) ← api/Dashboard.api.ts
│   ├── dashboard.routes.ts  ← Dashboard.routes.ts
│   ├── DashboardView.spec.ts
│   └── DashboardView.vue
├── inventory/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── InventoryFilters.vue
│   │   │   ├── InventoryMovementFilters.vue
│   │   │   ├── InventoryMovementTable.vue
│   │   │   ├── InventoryTable.vue
│   │   │   ├── StockAdjustDialog.vue
│   │   │   └── StockStatusBadge.vue
│   │   ├── schemas/
│   │   │   └── inventory.schema.ts  ← schemas/Inventory.schema.ts
│   │   ├── types/
│   │   │   └── inventory.types.ts  ← types/Inventory.types.ts
│   │   └── inventory.pending-api.ts  (chặn bằng PendingPermission) ← api/Inventory.api.ts
│   ├── inventory.routes.ts  ← Inventory.routes.ts
│   ├── InventoryListView.spec.ts
│   ├── InventoryListView.vue
│   ├── InventoryMovementListView.spec.ts
│   └── InventoryMovementListView.vue
├── orders/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── OrderStatusBadge.vue
│   │   │   │   └── PaymentStatusBadge.vue
│   │   │   ├── OrderCustomerInfo.vue
│   │   │   ├── OrderFilters.vue
│   │   │   ├── OrderItems.vue
│   │   │   ├── OrderPaymentInfo.vue
│   │   │   ├── OrderShippingInfo.vue
│   │   │   ├── OrderSummary.vue
│   │   │   ├── OrderTable.vue
│   │   │   └── OrderTimeline.vue
│   │   ├── schemas/
│   │   │   └── orderList.schema.ts  ← schemas/OrderList.schema.ts
│   │   ├── types/
│   │   │   └── order.types.ts  (public) ← types/Order.types.ts
│   │   └── orders.pending-api.ts  (public) (chặn bằng PendingPermission) ← api/Orders.api.ts
│   ├── OrderDetailView.spec.ts
│   ├── OrderDetailView.vue
│   ├── OrderListView.spec.ts
│   ├── OrderListView.vue
│   └── orders.routes.ts  ← Orders.routes.ts
└── settings/
    ├── lib/
    │   ├── components/
    │   │   └── StoreSettingsForm.vue
    │   ├── composables/
    │   │   └── useStoreSettingsEditor.ts  ← composables/UseStoreSettingsEditor.ts
    │   ├── schemas/
    │   │   └── settings.schema.ts  ← schemas/Settings.schema.ts
    │   └── settings.pending-api.ts  (chặn bằng PendingPermission) ← api/Settings.api.ts
    ├── settings.routes.ts  ← Settings.routes.ts
    ├── StoreSettingsView.spec.ts
    └── StoreSettingsView.vue
```
