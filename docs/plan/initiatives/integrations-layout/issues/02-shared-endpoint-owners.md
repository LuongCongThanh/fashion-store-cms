# Module sở hữu của endpoint nhiều module dùng

Type: grilling
Status: open
Blocked by:

## Question

Mỗi endpoint nhiều module dùng thuộc module nào, và module khác lấy gì qua public entry?

- `categories.api` (categories, products)
- `productOptions.api` (colors, sizes, products): giữ một file hay tách `colors.api`, `sizes.api`?
- `products.api` (products, dashboard)
- `roles.api` (accounts, roles; gồm gán Vai trò cho tài khoản)
- `staff.api`

Module nhận public entry có được phép là module "dưới" (không tạo vòng import giữa hai module) không?
