# Chuyển các module đã làm sang mẫu `lib/`

Type: task
Status: needs-triage
Blocked by: 05c, 07, 08, 09, 10

## Mục tiêu và owner

Áp [ADR 0004](../../../../../adr/0004-module-lib-layout.md) cho các module đã chuyển theo ADR 0001: `accounts`, `auth`, `categories`, `colors`, `products`, `roles`, `sizes`, `vouchers`. Mỗi module có một `lib/`; gốc module chỉ còn `*View.vue`, `*View.spec.ts` và `<module>.routes.ts`.

Không hoàn tác sửa đổi ngoài scope. Không đổi UI, URL, payload API hay hành vi; đây là slice chỉ di chuyển file và đổi tên.

## Công việc

Vị trí đích của từng file: [7 module](../../../../../research/cms-architecture/target-tree/modules-migrated.md) và [products](../../../../../research/cms-architecture/target-tree/modules-products.md). Kiểm lại trên source mới nhất trước khi chuyển.

- `git mv` mọi file hỗ trợ vào `lib/`: `components/`, `composables/`, `queries/`, `schemas/`, `types/`, `services/`, `stores/` (`auth/stores/auth.store.ts` → `auth/lib/stores/auth.store.ts`). File lẻ (ví dụ `auth/safeRedirect.ts`) đặt thẳng ở `lib/`.
- Đổi tên route theo tên module: `accounts/internalAccounts.routes.ts` → `accounts/accounts.routes.ts`, cập nhật `app/router/routes.ts`.
- `products`: bỏ các thư mục workflow `product-editor/`, `product-list/`, `images/`, `variants/`, `sale-prices/`; `ProductCreateView.vue` và `ProductListView.vue` (kèm spec) lên gốc module.
- Component mà từ 2 màn hình trở lên dùng được tới (kể cả gián tiếp) vào `lib/components/common/`: `CategoryForm`, `PermissionMatrix`, `ProductInfoForm`, `ProductStatusBadge`, `RoleForm`, `VoucherForm`, `VoucherStatusBadge`; xác định lại bằng import thật, không đoán.
- Đổi tên file query theo vai trò:
  - `useVouchers.ts` → `useVouchersQuery.ts`;
  - `useInternalAccounts.ts` → `useInternalAccountsQuery.ts`;
  - `colors/queries/useSaveColorMutation.ts` → `useColorMutations.ts`;
  - `sizes/queries/useSaveSizeMutation.ts` → `useSizeMutations.ts`;
  - `products/sale-prices/queries/useSalePrices.ts` tách thành `useSalePricesQuery.ts` (`useSalePricesQuery`) và `useSalePriceMutations.ts` (4 mutation).
- Cập nhật lint boundary, glob naming, allowlist public entry (đường dẫn mới trong `lib/`), mock trong test, `*.routes.ts`.
- Cập nhật docs owner còn mô tả cây workflow: `docs/architecture/README.md`, `docs/conventions/feature-structure.md`, `docs/conventions/module-boundaries.md` (bỏ quy tắc workflow trong `MODULES`/`MODULE_TECH_DIRS`), `docs/conventions/project-structure.md` (ví dụ alias `product-editor/`), `docs/conventions/naming.md` (ví dụ thư mục `product-editor/`, `sale-prices/`), [guide](../guide.md) (cây Sản phẩm), `navigation.md` và các tài liệu khác còn mô tả cây cũ.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice). Gate 1 không thêm dòng mới vì không đổi operation; chỉ cập nhật đường dẫn call site trong [checklist operation](../api-contract-checklist.md).

## Tiêu chí hoàn tất

Mỗi module dưới đây có `lib/`, gốc chỉ còn `*View.vue`, `*View.spec.ts` và `<module>.routes.ts`:

- [ ] `accounts` (kèm `accounts.routes.ts`, `lib/queries/useInternalAccountsQuery.ts`)
- [ ] `auth` (kèm `lib/stores/auth.store.ts`, `lib/safeRedirect.ts`)
- [ ] `categories`
- [ ] `colors`
- [ ] `products` (không còn `product-editor/`, `product-list/`, `images/`, `variants/`, `sale-prices/`)
- [ ] `roles`
- [ ] `sizes`
- [ ] `vouchers` (kèm `lib/queries/useVouchersQuery.ts`)

Và:

- [ ] `rg -l "useVouchers\.ts|useInternalAccounts\.ts|internalAccounts\.routes|useSaveColorMutation|useSaveSizeMutation|queries/useSalePrices'" src` không còn kết quả.
- [ ] Lint chặn import vào `lib/` ngoài allowlist; test kiểm cả import được phép và bị cấm.
- [ ] Typecheck/lint/build, test, knip, docs:check và E2E affected pass; UI và URL giữ baseline.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [ADR 0004](../../../../../adr/0004-module-lib-layout.md)
- [Spec điều phối](../spec.md)
