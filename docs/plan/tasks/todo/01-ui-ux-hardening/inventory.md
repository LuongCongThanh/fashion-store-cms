# Inventory trang và component (đối chiếu catalog với code)

Đối chiếu catalog ban đầu (`docs/archive/cms-initial-build/catalog/`, đã xoá ngày 04/12/2026; xem git history) với source tại `553bccd` (`dev`, 02/12/2026). Trạng thái: `implemented` có route/view và chạy trên API thật; `partial` có màn hình nhưng thiếu phần catalog mô tả hoặc chưa có API (module ẩn, xem [checklist operation](../../done/06-cms-architecture-design/api-contract-checklist.md)); `missing` catalog có, code không có; `backlog` catalog ghi ngoài phạm vi hiện tại. Quy tắc hình ảnh không chép ở đây: xem [DESIGN.md](../../../../../DESIGN.md).

## Trang (catalog chương 4)

| Catalog | Route hiện có | Trạng thái | Ghi chú |
|---|---|---|---|
| 4.1 auth | `login`, `forgot-password`, `reset-password` | implemented | |
| 4.2 dashboard | `` (`DashboardView`) | partial | Chỉ widget `products` có API; widget đơn, khách, tồn kho chờ contract (`blocked-no-contract`) |
| 4.3 products: list, create, edit | `products`, `products/new`, `products/:id/edit` | implemented | |
| 4.3 products: `ProductDetailView` | `products/:id` chuyển hướng sang edit | missing | Không có trang chi tiết riêng; editor thay thế |
| 4.4 categories | `categories`, `categories/new`, `categories/:id/edit` | implemented | |
| 4.5 orders | `orders`, `orders/:id` | partial | Màn hình có, ẩn, chưa có API (cms#07/03, be-demo#53) |
| 4.6 customers | `customers`, `customers/:id` | partial | Ẩn, chưa có API (Phase 4) |
| 4.7 inventory | `inventory`, `inventory/movements` (`InventoryMovementListView`, catalog gọi `StockMovementListView`) | partial | Ẩn, chưa có API (cms#07/04) |
| 4.8 promotions | `vouchers`, `vouchers/new`, `vouchers/:id/edit` | implemented | Đổi tên thành Voucher theo GLOSSARY |
| 4.9 users | `internal-accounts`, `/new`, `/:id/edit` | implemented | Đổi tên thành Tài khoản nội bộ |
| 4.9 roles | `roles`, `roles/new`, `roles/:id/edit` | implemented | |
| 4.10 media | `ProductImages`, `ImageUploader` trong editor sản phẩm | partial | Ảnh theo màu trong editor; thư viện media là backlog |
| 4.11 settings: store | `settings` → `settings/store` | partial | Ẩn, chưa có API |
| 4.11 settings: localization | không có | missing | |
| (ngoài catalog) sizes, colors | `sizes`, `colors` (+ `/new`, `/:id/edit`) | implemented | Thêm sau catalog |
| Chương 5 backlog: content, payment/shipping/email settings, `AppNotifications`, `ActivityTimeline`, page builder, media library, translation manager, import/export | không có | backlog | Giữ backlog |

## Component (catalog chương 1 và 4)

| Component | Vị trí hiện có | Trạng thái |
|---|---|---|
| `AppBreadcrumb`, `LanguageSwitcher`, `ThemeSwitcher` | `src/layouts/components/` | implemented |
| `PageContainer`, `PageTabs` | `src/shared/components/page/` | implemented |
| `StatusBadge`, `LoadingState` | `src/shared/components/feedback/` | implemented |
| `FilterDateRange`, `ActiveFilterTags` | `src/shared/components/list/` | implemented |
| Bảng dùng chung | `src/shared/components/table/DataTable.vue` | implemented |
| `CategoryTree` | `src/features/categories/components/` | implemented |
| `CategorySelector` | không có component riêng; chọn danh mục bằng select option trong `ProductFilters`/`ProductInfoForm` | partial |
| `ProductTable`, `ProductFilters`, `ProductStatusBadge` | `src/features/products/components/` | implemented |
| `ProductForm` | `ProductInfoForm` (tên, mô tả, danh mục, slug) | partial (catalog chia section Basic/Pricing/SEO; Pricing ở Biến thể và Giá khuyến mãi) |
| `ProductVariantTable` | `ProductVariants` | implemented (đổi tên) |
| `ProductSeoFields` | không có (chỉ hiện slug) | missing |
| `OrderStatusBadge`, `OrderItems`, `OrderTimeline`, `OrderSummary` | `src/features/orders/components/` | partial (module ẩn) |
