# Module sở hữu của endpoint nhiều module dùng

Type: grilling
Status: resolved
Blocked by:

## Question

Mỗi endpoint nhiều module dùng thuộc module nào, và module khác lấy gì qua public entry?

- `categories.api` (categories, products)
- `productOptions.api` (colors, sizes, products): giữ một file hay tách `colors.api`, `sizes.api`?
- `products.api` (products, dashboard)
- `roles.api` (accounts, roles; gồm gán Vai trò cho tài khoản)
- `staff.api`

Module nhận public entry có được phép là module "dưới" (không tạo vòng import giữa hai module) không?

## Answer

Người dùng đồng ý cả 5 đề xuất ngày 03/12/2026, sau khi quét xem module khác thực sự import gì:

1. **`categories.api` thuộc `categories`.** `products` chỉ `import type { Category }` (`ProductFilters.vue`, `ProductTable.vue`, `ProductInfoForm.vue`) và lấy dữ liệu qua `useCategoriesQuery` (public entry sẵn có). Public entry của `categories` thêm file endpoint, chỉ dùng cho type.
2. **Tách `productOptions.api`** thành `colors.api.ts` (thuộc `colors`) và `sizes.api.ts` (thuộc `sizes`); mapper đi theo. `products` (`ProductVariants.vue`) chỉ `import type { Color }`, `{ Size }` qua public entry.
3. **`products.api` thuộc `products`.** `products` mở một query nhỏ (ví dụ `useProductCountQuery`) làm public entry cho `dashboard`. `dashboard.pending-api.ts` thôi gọi `useProductsApi()`.
4. **Gán Vai trò cho tài khoản thuộc `accounts`.** `PUT`/`DELETE /admin/internal-accounts/{accountId}/roles/{roleId}` chuyển khỏi `roles.api`, sang endpoint của `accounts` (gộp với `staff.api`, đổi tên `accounts.api.ts`). `accounts` đọc Vai trò qua `useRolesQuery` và `import type { Role }`. `roles` chỉ giữ CRUD Vai trò và `GET /admin/permissions`.
5. **Quy tắc:** endpoint thuộc module có tài nguyên trong path. Module khác chỉ dùng `import type` model hoặc query public, không gọi endpoint của module khác. Endpoint nhiều module cùng gọi thật (không chỉ type) xử lý trong ADR (ticket 05).

