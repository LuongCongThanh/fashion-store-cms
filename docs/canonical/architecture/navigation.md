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
    Layout --> List[Danh sách hoặc cây Category]
    List --> Detail[Chi tiết]
    List --> Form[Create / Edit: quyền theo route]
    Detail --> Form
    Form --> Dirty{Chưa lưu?}
    Dirty -->|Có, rời trang hoặc đổi record| Confirm[Xác nhận bỏ thay đổi]
    Dirty -->|Đã lưu| List
    URL -->|Không khớp route| NotFound[404]
```

## Routes

Đối chiếu route Product và Category ngày 17/12/2026. Route dưới DashboardLayout kế thừa `requiresAuth`; bảng ghi permission khai báo tại route (không đồng nghĩa mọi feature đã nối API). Nguồn là các route module được ghép ở `routes.ts`.

AuthLayout chứa `/login`, `/forgot-password` (`guestOnly`) và `/set-password` (không guestOnly, để người đang đăng nhập vẫn dùng link email; Backend dùng chung link này cho Lời mời và đặt lại mật khẩu). Auth routes không cần permission. `/403` thuộc DashboardLayout; 404 đứng ngoài layout. Không có route `/settings/localization` hoặc `/design-system` trong danh sách được ghép hiện tại.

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
| `/customers`                  | `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW`   | [CustomerListView](../../../src/modules/customers/customers.routes.ts)                |
| `/customers/:id`              | `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW`   | [CustomerDetailView](../../../src/modules/customers/customers.routes.ts)              |
| `/`                           | `—`                                      | [DashboardView](../../../src/modules/dashboard/dashboard.routes.ts)                   |
| `/inventory`                  | `inventory:read`                         | [InventoryListView](../../../src/modules/inventory/inventory.routes.ts)               |
| `/inventory/movements`        | `inventory:read`                         | [InventoryMovementListView](../../../src/modules/inventory/inventory.routes.ts)       |
| `/orders`                     | `order:read`                             | [OrderListView](../../../src/modules/orders/orders.routes.ts)                         |
| `/orders/:id`                 | `order:read`                             | [OrderDetailView](../../../src/modules/orders/orders.routes.ts)                       |
| `/products`                   | `CATALOG_PRODUCT_VIEW`                   | [ProductListView](../../../src/modules/products/products.routes.ts)                   |
| `/products/new`               | `CATALOG_PRODUCT_MANAGE`                 | [ProductCreateView](../../../src/modules/products/products.routes.ts)                 |
| `/products/:id/edit`          | `CATALOG_PRODUCT_VIEW`                   | [ProductEditView](../../../src/modules/products/products.routes.ts)                   |
| `/profile`                    | `—`                                      | [ProfileView](../../../src/modules/auth/auth.routes.ts)                               |
| `/settings`                   | `settings:read`                          | [Redirect /settings/store](../../../src/modules/settings/settings.routes.ts)          |
| `/settings/store`             | `settings:write`                         | [StoreSettingsView](../../../src/modules/settings/settings.routes.ts)                 |
| `/sizes`                      | `CATALOG_PRODUCT_OPTION_VIEW`            | [SizeListView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/sizes/new`                  | `CATALOG_PRODUCT_OPTION_MANAGE`          | [SizeEditView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/sizes/:id/edit`             | `CATALOG_PRODUCT_OPTION_MANAGE`          | [SizeEditView](../../../src/modules/sizes/sizes.routes.ts)                            |
| `/vouchers`                   | `PRICING_VOUCHER_VIEW`                   | [VoucherListView](../../../src/modules/vouchers/vouchers.routes.ts)                   |
| `/vouchers/new`               | `PRICING_VOUCHER_MANAGE`                 | [VoucherCreateView](../../../src/modules/vouchers/vouchers.routes.ts)                 |
| `/vouchers/:id/edit`          | `PRICING_VOUCHER_VIEW`                   | [VoucherEditView](../../../src/modules/vouchers/vouchers.routes.ts)                   |
| `/products/:id`               | Kiểm tại route đích                      | Redirect `/products/:id/edit`                                                       |

Editor products, internal accounts và vouchers mở bằng quyền VIEW; thao tác thay đổi cần quyền MANAGE. Vì vậy không suy quyền write chỉ từ hậu tố `/edit`. `/settings` redirect sang `/settings/store`; guard kiểm quyền của route đích.

Guard gọi `ensureUser()` trước khi kiểm quyền; guestOnly thử restore Session trước khi quyết định về trang chủ. Sidebar/title/command suy từ navigation và `can()`. Backend phải kiểm authorization độc lập. Một số route chưa nối contract vẫn giữ quyền tạm như `order:read`, `inventory:read`, `customer:read`, `settings:write`; xem [permission.types.ts](../../../src/modules/auth/lib/types/permission.types.ts) và [trạng thái tích hợp theo module](../conventions/module-structure.md).

## URL và Session

- Danh sách dùng `useListState` cho filter/sort/page có trong schema. Zod kiểm tra từng trường. Khi đổi bộ lọc, danh sách về trang đầu. Back/Forward khôi phục trạng thái từ URL.
- [Product](../../../src/modules/products/ProductEditView.vue) giữ tab đang mở trên URL: `?tab=info|variants|images|sale`. Đổi tab thì `router.replace` ghi `?tab=` (tab `info` bỏ tham số), nên Back không đi qua từng tab. Điều hướng trong app đổi `?tab=` thì tab đổi theo. Tab `sale` chỉ hiện khi có `PRICING_SALE_PRICE_VIEW`; thiếu quyền, hoặc giá trị lạ, mở tab `info`.
- [CategoryListView](../../../src/modules/categories/CategoryListView.vue) giữ cây khi mở route con `new` hoặc `:id/edit` trong panel bên phải. Đóng panel quay về `/categories`. Từ khoá tìm kiếm và các nhánh đã thu gọn nằm trong [CategoryTree](../../../src/modules/categories/lib/components/CategoryTree.vue), nên tải lại trang sẽ mất trạng thái này.
- Chi tiết Khách hàng không có tab: thông tin và lần khoá gần nhất ở cột phụ; bảng đơn chỉ hiện khi có `OPERATIONS_ORDER_VIEW`, phân trang đơn ở URL (`page`, `pageSize`) và query giới hạn theo `customerId`. Nút Khoá/Mở khoá cần `ADMINISTRATION_CUSTOMER_ACCOUNT_MANAGE`.
- Đổi locale/theme không đổi URL. Locale CMS chỉ điều khiển ngôn ngữ giao diện.
- Đăng nhập về safe redirect hoặc `/`; logout phát sự kiện Session và App runtime điều hướng `/login`.
- Session xoá cache khi logout; không có StoreScope hoặc đổi Store. Query key không chứa Store ID.

## Trạng thái tích hợp

Xem [tổng quan kiến trúc](README.md) để phân biệt module dùng ContractClient và module còn dùng `pending-api`. [API contracts của prototype](../../supporting/archive/cms-initial-build/api-contracts.md) chỉ là lịch sử, không phải contract hiện hành. Development/production dùng Backend; HTTP adapter giả chỉ là test seam. CI hiện có Playwright E2E theo [workflow](../../../.github/workflows/ci.yml); báo cáo “hoãn E2E” cũ không mô tả CI hiện tại.
