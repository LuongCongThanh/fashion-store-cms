# Baseline giao diện CMS (Phase 0)

Mốc cho performance budget và cho các issue hardening sau (01/03 trở đi). Đo ngày 02/12/2026 trên `dev`, `npm run analyze` (`vite build --mode analyze`, báo cáo chi tiết ở `dist/stats.html`), Node v24.22.2. Chưa thêm CI gate (issue 13).

## Kích thước chunk theo route

Mỗi route tải chunk dùng chung (bảng dưới) cộng chunk view của nó. Route trong layout dashboard tải thêm `DashboardLayout`; route đăng nhập tải `AuthLayout`.

| Chunk dùng chung | KB | KB gzip |
|---|---|---|
| `index` | 581.88 | 192.94 |
| `DashboardLayout` | 164.16 | 35.82 |
| `AuthLayout` | 2.11 | 1.08 |

| Route | Chunk view | KB | KB gzip |
|---|---|---|---|
| `login` | `LoginView` | 3.81 | 1.75 |
| `forgot-password` | `ForgotPasswordView` | 1.70 | 0.87 |
| `reset-password` | `ResetPasswordView` | 2.65 | 1.10 |
| `` (dashboard) | `DashboardView` | 7.66 | 3.05 |
| `products` | `ProductListView` | 4.38 | 1.82 |
| `products/new` | `ProductCreateView` | 0.74 | 0.43 |
| `products/:id/edit` | `ProductEditView` | 60.99 | 14.92 |
| `categories` | `CategoryListView` | 3.28 | 1.52 |
| `categories/new` | `CategoryCreateView` | 0.91 | 0.50 |
| `categories/:id/edit` | `CategoryEditView` | 1.50 | 0.78 |
| `sizes` | `SizeListView` | 1.76 | 0.88 |
| `sizes/new`, `sizes/:id/edit` | `SizeEditView` | 4.28 | 1.84 |
| `colors` | `ColorListView` | 1.96 | 0.96 |
| `colors/new`, `colors/:id/edit` | `ColorEditView` | 4.58 | 1.96 |
| `vouchers` | `VoucherListView` | 3.00 | 1.34 |
| `vouchers/new` | `VoucherCreateView` | 0.66 | 0.41 |
| `vouchers/:id/edit` | `VoucherEditView` | 1.65 | 0.86 |
| `internal-accounts` | `InternalAccountListView` | 2.04 | 1.01 |
| `internal-accounts/new` | `InternalAccountCreateView` | 3.13 | 1.34 |
| `internal-accounts/:id/edit` | `InternalAccountEditView` | 5.47 | 2.24 |
| `roles` | `RoleListView` | 2.03 | 1.03 |
| `roles/new` | `RoleCreateView` | 0.94 | 0.51 |
| `roles/:id/edit` | `RoleEditView` | 1.43 | 0.73 |
| `orders` (ẩn) | `OrderListView` | 4.76 | 2.00 |
| `orders/:id` (ẩn) | `OrderDetailView` | 3.80 | 1.39 |
| `customers` (ẩn) | `CustomerListView` | 2.96 | 1.33 |
| `customers/:id` (ẩn) | `CustomerDetailView` | 4.21 | 1.75 |
| `inventory` (ẩn) | `InventoryListView` | 5.12 | 2.14 |
| `inventory/movements` (ẩn) | `InventoryMovementListView` | 2.31 | 1.06 |
| `settings/store` (ẩn) | `StoreSettingsView` | 4.39 | 1.73 |
| `403` | `ForbiddenView` | 0.29 | 0.24 |
| 404 | `NotFoundView` | 0.29 | 0.24 |

Điểm cần theo dõi: `index` (581,88 KB, 192,94 KB gzip) gánh Vue, Nuxt UI, vue-query và vue-i18n; `ProductEditView` (60,99 KB) lớn nhất trong các view vì gom thông tin, ảnh, Biến thể và Giá khuyến mãi.

## Chỗ lệch DESIGN.md

Quét `src/**/*.vue` ngày 02/12/2026: control HTML tự viết, màu palette thô hoặc hex (`text-red-500`, `#fff`, `dark:bg-…`), `rounded-xl`, `space-y-5`, khối `<style>` và `style=` inline, số không `tabular-nums` hay không căn phải. Không tìm thấy màu palette thô, hex trong class, `dark:` thô, `rounded-xl` hay `space-y-5`.

| # | Chỗ lệch | File | Phân loại | Ghi chú |
|---|---|---|---|---|
| 1 | `<table>` tự viết thay cho bảng dùng chung | `orders/components/OrderItems.vue`, `products/components/ProductVariants.vue`, `products/components/ProductSalePrices.vue`, `roles/components/PermissionMatrix.vue` | shared-pattern gap | `DataTable` chỉ phục vụ list có phân trang; chưa có bảng gọn cho lưới con có sửa tại chỗ (Biến thể, Giá khuyến mãi, ma trận quyền). Issue 01/11 (size × color matrix) |
| 2 | Cột tiền và số không căn phải, không `tabular-nums` | `vouchers/components/VoucherTable.vue` (cột giảm giá, lượt dùng) | shared-pattern gap | `DataTable` chưa có meta cột số (căn phải + `tabular-nums`), nên từng bảng phải tự xử lý |
| 3 | Thụt lề cây bằng `style` inline | `categories/components/CategoryTree.vue` (`paddingLeft` theo độ sâu) | feature gap | Issue 01/11 (Category tree) |
| 4 | Animation cục bộ bằng `<style scoped>` | `auth/views/LoginView.vue` (keyframes `auth-enter`, có `prefers-reduced-motion`) | design-system gap | DESIGN.md chưa có token motion; nếu cần motion dùng chung thì đưa vào hệ thống |
| 5 | Màu swatch bằng `style` inline | `ProductImages.vue`, `ProductVariants.vue`, `ProductSalePrices.vue` (`backgroundColor` từ hex của Màu) | chấp nhận | Màu là dữ liệu (`color.hex`), không phải token giao diện |
