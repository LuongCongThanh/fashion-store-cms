# Chuyển các module đã làm sang mẫu `lib/`

Type: task
Status: done
PR: #152
Blocked by: 05c, 07, 08, 09, 10

## Mục tiêu và owner

Áp [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md) cho các module đã chuyển theo ADR 0001: `accounts`, `auth`, `categories`, `colors`, `products`, `roles`, `sizes`, `vouchers`. Mỗi module có một `lib/`; gốc module chỉ còn `*View.vue`, `*View.spec.ts` và `<module>.routes.ts`.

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
- Cập nhật docs owner còn mô tả cây workflow: `docs/canonical/architecture/README.md`, `docs/canonical/conventions/module-structure.md`, `docs/canonical/conventions/module-boundaries.md` (bỏ quy tắc workflow trong `MODULES`/`MODULE_TECH_DIRS`), `docs/canonical/conventions/project-structure.md` (ví dụ alias `product-editor/`), `docs/canonical/conventions/naming.md` (ví dụ thư mục `product-editor/`, `sale-prices/`), [guide](../guide.md) (cây Sản phẩm), `navigation.md` và các tài liệu khác còn mô tả cây cũ.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice). Gate 1 không thêm dòng mới vì không đổi operation; chỉ cập nhật đường dẫn call site trong [checklist operation](../api-contract-checklist.md).

## Tiêu chí hoàn tất

Mỗi module dưới đây có `lib/`, gốc chỉ còn `*View.vue`, `*View.spec.ts` và `<module>.routes.ts`:

- [x] `accounts` (kèm `accounts.routes.ts`, `lib/queries/useInternalAccountsQuery.ts`)
- [x] `auth` (kèm `lib/stores/auth.store.ts`, `lib/safeRedirect.ts`)
- [x] `categories`
- [x] `colors`
- [x] `products` (không còn `product-editor/`, `product-list/`, `images/`, `variants/`, `sale-prices/`)
- [x] `roles`
- [x] `sizes`
- [x] `vouchers` (kèm `lib/queries/useVouchersQuery.ts`)

Và:

- [ ] `rg -l "useVouchers\.ts|useInternalAccounts\.ts|internalAccounts\.routes|useSaveColorMutation|useSaveSizeMutation|queries/useSalePrices'" src` không còn kết quả.
- [x] Lint chặn import vào `lib/` ngoài allowlist; test kiểm cả import được phép và bị cấm.
- [x] Typecheck/lint/build, test, knip, docs:check và E2E affected pass; UI và URL giữ baseline.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md)
- [Spec điều phối](../spec.md)

## Comments

### 03/12/2026 — report

- **Cấu trúc** (`git mv`, 83 file): 8 module có `lib/`; gốc module chỉ còn view, spec của view và `<module>.routes.ts`. `products` không còn 5 thư mục workflow; `ProductCreateView.vue`, `ProductListView.vue` (+ spec) lên gốc. Vị trí từng file khớp [cây đích](../../../../../research/cms-architecture/target-tree/modules-migrated.md) và [cây products](../../../../../research/cms-architecture/target-tree/modules-products.md).
- **`common/`** xác định lại bằng import thật (script đi đồ thị import từ từng `*View.vue`, kể cả gián tiếp): đúng 7 component như cây đích. `VoucherTable.vue` đổi `./VoucherStatusBadge.vue` sang alias vì hai file giờ khác thư mục.
- **Đổi tên:** `accounts.routes.ts` (export `internalAccountRoutes` giữ nguyên), `useInternalAccountsQuery.ts`, `useVouchersQuery.ts`, `useColorMutations.ts`, `useSizeMutations.ts`; `useSalePrices.ts` tách thành `useSalePricesQuery.ts` (`useSalePricesQuery`) và `useSalePriceMutations.ts` (4 mutation, `git mv` từ file cũ).
- **Lệch tiêu chí `rg`:** lệnh `rg` ở trên vẫn khớp `useSaveColorMutation`/`useSaveSizeMutation` vì đó là tên hook, không phải tên file. Người dùng đồng ý 03/12/2026: giữ tên hook theo mẫu `useSaveRoleMutation`, `useSaveCategoryMutation` của module khác; không còn file hay đường dẫn import cũ (`rg "useVouchers\.ts|useInternalAccounts\.ts|internalAccounts\.routes|queries/useSaveColorMutation|queries/useSaveSizeMutation|queries/useSalePrices'" src` rỗng).
- **Lint** (`eslint.config.ts`): `MODULES` thành danh sách module, bỏ workflow và rule `siblingWorkflowFor`; `MODULE_TECH_DIRS` thay bằng `MODULE_LIB_DIRS` (7 vai trò của ADR 0004); dòng presentational áp cho `src/modules/<m>/lib/components/**` (kể cả `common/`); `MODULE_PUBLIC` đổi sang đường dẫn trong `lib/` (orders theo ADR 0004: `lib/orders.pending-api`, `lib/types/order.types`); `NEW_SUFFIX` thêm `.pending-api`.
- **Test lint** (`eslint.config.spec.ts`): case workflow thay bằng case `lib/`: import tự do trong `lib/` của chính module; bị chặn khi module khác vào `lib/` ngoài allowlist (kể cả `lib/components/common/`, thư mục `lib`, `auth/lib/stores`) và khi dùng đường dẫn public cũ `auth/composables/useAuth`; được phép với allowlist mới. Test thư mục: gốc module chỉ có `lib/`, view, spec của view, `<module>.routes.ts`; `lib/` chỉ có thư mục vai trò, `common/` chỉ trong `lib/components/` và không lồng thêm. Thêm case tên `orders.pending-api.ts`.
- **Docs:** `architecture/README.md`, `data-flow.md`, `http-session.md`, `navigation.md`; `conventions/module-structure.md`, `module-boundaries.md`, `project-structure.md`, `naming.md`; [guide](../guide.md) (hai cây Sản phẩm); `testing/local-ui-check.md`; [checklist operation](../api-contract-checklist.md) (đường dẫn call site, gate 1). Tài liệu lịch sử (archive, research, issue đã xong) chỉ đổi đích link để `docs:check` không gãy, giữ nguyên nội dung. ADR 0004 ghi đã triển khai.
- **Gate:** 1 không thêm dòng (không đổi operation); 2 docs và lint ở trên, `GLOSSARY.md` đã có **Module lib**; 3 public entry đổi đường dẫn, lint và test chặn import private; 4 không áp dụng (không đổi form hay query).
- **Ngoài scope, chưa làm:** `roles/lib/queries/useRoleMutations.ts` và `categories/lib/queries/useCategoryMutations.ts` vẫn chứa cả query (`useRoleQuery`, `usePermissionGroupsQuery`, `useCategoryDetailQuery`) lẫn mutation; ADR 0004 yêu cầu tách hai file nhưng issue này không liệt kê. Người dùng đồng ý 03/12/2026 để issue 15 làm.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (466 pass), `knip`, `build`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
