# Sơ đồ điều hướng CMS

Nguồn route: [`routes.ts`](../../../src/app/router/routes.ts). Guard: [`guards.ts`](../../../src/app/router/guards.ts). Sidebar, breadcrumb và title lấy từ [`navigation.ts`](../../../src/layouts/navigation.ts).

```mermaid
flowchart TD
    URL[URL] --> Auth{Đã đăng nhập?}
    Auth -->|Không, route cần Session| Login[Login + safe redirect]
    Auth -->|Có| Permission{Có permission của route?}
    Permission -->|Không| Forbidden[403]
    Permission -->|Có hoặc route không yêu cầu quyền| Layout[DashboardLayout]
    Layout --> Home[Dashboard: widget theo quyền]
    Layout --> List[List: URL filter/sort/page]
    List --> Detail[Detail / tabs theo URL]
    List --> Form[Create / Edit: quyền theo route]
    Detail --> Form
    Form --> Dirty{Chưa lưu?}
    Dirty -->|Có, rời trang hoặc đổi record| Confirm[Xác nhận bỏ thay đổi]
    Dirty -->|Đã lưu| List
    URL -->|Không khớp route| NotFound[404]
```

## Routes

Đối chiếu ngày 04/12/2026. Route dưới DashboardLayout kế thừa `requiresAuth`; bảng ghi permission khai báo tại route (không đồng nghĩa mọi feature đã nối API). Nguồn là các route module được ghép ở `routes.ts`.

AuthLayout chứa `/login`, `/forgot-password` (`guestOnly`) và `/reset-password` (không guestOnly, để người đang đăng nhập vẫn dùng link email). Auth routes không cần permission. `/403` thuộc DashboardLayout; 404 đứng ngoài layout. Không có route `/settings/localization` hoặc `/design-system` trong danh sách được ghép hiện tại.

| URL                           | Permission route                         | View / redirect                                                                     |
| ----------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------- |
| `/internal-accounts`          | `ADMINISTRATION_INTERNAL_ACCOUNT_VIEW`   | [InternalAccountListView](../../../src/modules/accounts/accounts.routes.ts)   |
| `/internal-accounts/new`      | `ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE` | [InternalAccountCreateView](../../../src/modules/accounts/accounts.routes.ts) |
| `/internal-accounts/:id/edit` | `ADMINISTRATION_INTERNAL_ACCOUNT_VIEW`   | [InternalAccountEditView](../../../src/modules/accounts/accounts.routes.ts)   |
| `/categories`                 | `CATALOG_CATEGORY_VIEW`                  | [CategoryListView](../../../src/modules/categories/categories.routes.ts)              |
| `/categories/new`             | `CATALOG_CATEGORY_MANAGE`                | [CategoryCreateView](../../../src/modules/categories/categories.routes.ts)            |
| `/categories/:id/edit`        | `CATALOG_CATEGORY_MANAGE`                | [CategoryEditView](../../../src/modules/categories/categories.routes.ts)              |
| `/colors`                     | `CATALOG_PRODUCT_OPTION_VIEW`            | [ColorListView](../../../src/modules/colors/colors.routes.ts)                         |
| `/colors/new`                 | `CATALOG_PRODUCT_OPTION_MANAGE`          | [ColorEditView](../../../src/modules/colors/colors.routes.ts)                         |
| `/colors/:id/edit`            | `CATALOG_PRODUCT_OPTION_MANAGE`          | [ColorEditView](../../../src/modules/colors/colors.routes.ts)                         |
| `/customers`                  | `customer:read`                          | [CustomerListView](../../../src/modules/customers/customers.routes.ts)                |
| `/customers/:id`              | `customer:read`                          | [CustomerDetailView](../../../src/modules/customers/customers.routes.ts)              |
| `/`                           | `—`                                      | [DashboardView](../../../src/modules/dashboard/dashboard.routes.ts)                   |
| `/inventory`                  | `inventory:read`                         | [InventoryListView](../../../src/modules/inventory/inventory.routes.ts)               |
| `/inventory/movements`        | `inventory:read`                         | [InventoryMovementListView](../../../src/modules/inventory/inventory.routes.ts)       |
| `/orders`                     | `order:read`                             | [OrderListView](../../../src/modules/orders/orders.routes.ts)                         |
| `/orders/:id`                 | `order:read`                             | [OrderDetailView](../../../src/modules/orders/orders.routes.ts)                       |
| `/products`                   | `CATALOG_PRODUCT_VIEW`                   | [ProductListView](../../../src/modules/products/products.routes.ts)                   |
| `/products/new`               | `CATALOG_PRODUCT_MANAGE`                 | [ProductCreateView](../../../src/modules/products/products.routes.ts)                 |
| `/products/:id/edit`          | `CATALOG_PRODUCT_VIEW`                   | [ProductEditView](../../../src/modules/products/products.routes.ts)                   |
| `/roles`                      | `ADMINISTRATION_ROLE_VIEW`               | [RoleListView](../../../src/modules/roles/roles.routes.ts)                            |
| `/roles/new`                  | `ADMINISTRATION_ROLE_MANAGE`             | [RoleCreateView](../../../src/modules/roles/roles.routes.ts)                          |
| `/roles/:id/edit`             | `ADMINISTRATION_ROLE_VIEW`               | [RoleEditView](../../../src/modules/roles/roles.routes.ts)                            |
| `/settings`                   | `settings:read`                          | [Redirect /settings/store](../../../src/modules/settings/settings.routes.ts)          |
| `/settings/store`             | `settings:write`                         | [StoreSettingsView](../../../src/modules/settings/settings.routes.ts)                 |
| `/sizes`                      | `CATALOG_PRODUCT_OPTION_VIEW`            | [SizeListView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/sizes/new`                  | `CATALOG_PRODUCT_OPTION_MANAGE`          | [SizeEditView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/sizes/:id/edit`             | `CATALOG_PRODUCT_OPTION_MANAGE`          | [SizeEditView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/vouchers`                   | `PRICING_VOUCHER_VIEW`                   | [VoucherListView](../../../src/modules/vouchers/vouchers.routes.ts)                   |
| `/vouchers/new`               | `PRICING_VOUCHER_MANAGE`                 | [VoucherCreateView](../../../src/modules/vouchers/vouchers.routes.ts)                 |
| `/vouchers/:id/edit`          | `PRICING_VOUCHER_VIEW`                   | [VoucherEditView](../../../src/modules/vouchers/vouchers.routes.ts)                   |
| `/products/:id`               | Kiểm tại route đích                      | Redirect `/products/:id/edit`                                                       |

Editor products, internal accounts, roles và vouchers mở bằng quyền VIEW; thao tác thay đổi cần quyền MANAGE. Vì vậy không suy quyền write chỉ từ hậu tố `/edit`. `/settings` redirect sang `/settings/store`; guard kiểm quyền của route đích.

Guard gọi `ensureUser()` trước khi kiểm quyền; guestOnly thử restore Session trước khi quyết định về trang chủ. Sidebar/title/command suy từ navigation và `can()`. Backend phải kiểm authorization độc lập. Một số route chưa nối contract vẫn giữ quyền tạm như `order:read`, `inventory:read`, `customer:read`, `settings:write`; xem [permission.types.ts](../../../src/modules/auth/lib/types/permission.types.ts) và [API readiness](../../supporting/archive/initiatives/api-restructure/map.md).

## URL và Session

- List filter/sort/page: `useListState`, Zod parse từng field, debounce search, reset page khi đổi filter. Back/forward khôi phục list.
- Customer tabs: `?tab=profile|addresses|orders|activity`; tab Orders cần `order:read`, phân trang cũng ở URL và query bị giới hạn theo customer ID.
- Đổi locale/theme không đổi URL. Locale CMS là ngôn ngữ giao diện, không tự tạo route cấu hình localization Storefront.
- Đăng nhập về safe redirect hoặc `/`; logout phát sự kiện Session và App runtime điều hướng `/login`.
- Session xoá cache khi logout; không có StoreScope hoặc đổi Store. Query key không chứa Store ID.

## Trạng thái tích hợp

Backend và Generated API đã có; mức độ tích hợp từng feature theo [restructure plan](../../supporting/archive/initiatives/api-restructure/map.md). [API contracts của prototype](../../supporting/archive/cms-initial-build/api-contracts.md) chỉ là lịch sử, không phải contract hiện hành. Development/production dùng Backend; HTTP adapter giả chỉ là test seam. CI hiện có Playwright E2E theo [workflow](../../../.github/workflows/ci.yml); báo cáo “hoãn E2E” cũ không mô tả CI hiện tại.
