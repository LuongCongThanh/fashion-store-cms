# Kiểm kê tĩnh CMS trước migration

Ngày lập: 26/11/2026 tại `aa5fa92`. **Refresh (issue 01): 30/11/2026** tại `dev` = `origin/dev` = `39bef9b` (đã fetch, không ahead/behind, worktree sạch).

Tổng số file dưới `src`: **295**, gồm **43** file `.spec.ts`. Bao gồm generated, JSON, CSS và assets; không phải toàn bộ là production code. Refresh 30/11: `git log 4f44bb7..39bef9b -- src` rỗng và danh sách file `src` trùng khít bảng dưới (so `diff` từng dòng), nên bảng file vẫn đúng.

## Baseline (issue 01, 30/11/2026)

Chạy tại `39bef9b` trên nhánh `docs/inventory-baseline`, không đổi source, bằng npm script của repo. Mốc chính chạy bằng **Node v22.23.5** (`mise exec node@22`, khớp `.nvmrc` và CI). Lần chạy đầu bằng Node v24.22.2 (PATH mặc định) cho cùng kết quả, trừ ghi chú E2E.

| Lệnh                     | Kết quả  | Ghi chú                                                                                                                                                       |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`           | đạt      | 0 lỗi, 0 warning                                                                                                                                              |
| `npm run typecheck`      | đạt      |                                                                                                                                                               |
| `npm run test`           | đạt      | 44 test file, 243 test (gồm `eslint.config.spec.ts` ở root)                                                                                                   |
| `npm run build`          | đạt      | Cảnh báo có sẵn: chunk > 500 kB sau minify                                                                                                                    |
| `npm run knip`           | đạt      | Không có export/file/dependency thừa; 2 configuration hint (`lint-staged` trong `ignoreDependencies`, `.css` không theo import)                               |
| `npm run format:check`   | đạt      |                                                                                                                                                               |
| `npm run docs:check`     | đạt      |                                                                                                                                                               |
| `npx playwright test`    | đạt, có 1 test **flaky chưa rõ nguyên nhân** | Node 22, `--retries=0`: 3 lần liên tiếp, mỗi lần 6/6 đạt. Node 24: lần đầu 5/6, lỗi `UiAudit.spec.ts:47` "Product images and Variant table fit 1280px in light" (ảnh `Linen 0` chưa kịp hiện); chạy lại `UiAudit.spec.ts --repeat-each=3` đạt 12/12. Job `e2e` trên CI của PR #90 đạt. Chưa xác định lỗi do timing hay do Node 24; slice nào gặp lại thì điều tra, không mặc định bỏ qua. E2E dùng `e2e/MockApi.ts`, không cần Backend |

Kết quả trên chỉ là mốc so sánh cho các slice sau. Job CI chỉ được nêu cho PR #90, không suy ra CI của nhánh khác.

## Theo nghiệp vụ

| Module hiện tại | Số file gồm test | Đích owner               |
| --------------- | ---------------: | ------------------------ |
| accounts        |               14 | `src/modules/accounts`   |
| auth            |               19 | `src/modules/auth`       |
| categories      |               17 | `src/modules/categories` |
| colors          |               11 | `src/modules/colors`     |
| customers       |               14 | `src/modules/customers`  |
| dashboard       |               10 | `src/modules/dashboard`  |
| inventory       |               14 | `src/modules/inventory`  |
| orders          |               19 | `src/modules/orders`     |
| products        |               30 | `src/modules/products`   |
| roles           |               16 | `src/modules/roles`      |
| settings        |                7 | `src/modules/settings`   |
| sizes           |               11 | `src/modules/sizes`      |
| vouchers        |               13 | `src/modules/vouchers`   |

## Public symbols thực tế (issue 01, 30/11/2026)

Cách lấy: dùng TypeScript compiler API (`ts.resolveModuleName` theo `tsconfig.app.json`, duyệt AST của `.ts` và `<script>` trong `.vue`) để resolve mọi `import`, `export … from`, `import()` và `vi.mock()` trong `src/` và `e2e/`, rồi giữ các import trỏ vào file của feature khác. Resolver bắt được cả import tương đối, nên không phụ thuộc vào alias. Không có `export *` nào. Kết quả trùng khít với lần quét regex theo alias `@features/<x>/…` trước đó. `knip` không báo export thừa, nên mọi export còn lại đều có consumer. Đây là đầu vào cho public entry ở issue 02.

| Module     | Symbol (file hiện tại)                           | Consumer ngoài module                                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| auth       | `useAuth` (`UseAuth.ts`)                         | `app/router/Guards.ts`, `Guards.spec.ts` (`vi.mock`), `app/views/Layout.spec.ts`, `layouts/Navigation.ts`, `layouts/components/UserMenu.vue`, `test/RenderFeature.ts`; feature accounts, categories, colors, customers, dashboard, inventory, products, roles, settings, sizes, vouchers (21 file) |
| auth       | `CurrentUser` (`types/Auth.types.ts`)            | `test/Render.ts`, `test/factories/User.factory.ts`                                                                                                                                                                                                                                           |
| categories | `useCategoriesQuery` (`UseCategories.ts`)        | products: `UseProductCreate.ts`, `UseProductEditor.ts`, `ProductListView.vue`                                                                                                                                                                                                                |
| categories | `Category` (`types/Category.types.ts`)           | products: `ProductFilters.vue`, `ProductInfoForm.vue`, `ProductTable.vue`                                                                                                                                                                                                                    |
| colors     | `useColorsQuery`, `Color`                        | products: `UseProductVariants.ts`, `ProductVariants.vue`                                                                                                                                                                                                                                     |
| sizes      | `useSizesQuery`, `Size`                          | products: `UseProductVariants.ts`, `ProductVariants.vue`                                                                                                                                                                                                                                     |
| roles      | `useRolesQuery`, `Role`                          | accounts: `UseInternalAccountEditor.ts`, `InternalAccountRoles.vue`                                                                                                                                                                                                                          |
| orders     | `useOrdersQuery`, `Order`                        | customers: `CustomerDetailView.vue`, `CustomerOrderTable.vue`                                                                                                                                                                                                                                |
| mọi module | `<x>Routes` (`<X>.routes.ts`, 13 module)         | chỉ `app/router/Routes.ts`                                                                                                                                                                                                                                                                   |

Không có import động hoặc `vi.mock` chéo module nào khác. Không có cycle giữa các feature: hướng phụ thuộc là products → categories/colors/sizes, accounts → roles, customers → orders, mọi module → auth.

Symbol công khai của `shared/lib/api` (sẽ thành `integrations/backend`, issue 03) theo số lần import:

| File                      | Symbol được import ngoài file                                                     | Số file consumer |
| ------------------------- | --------------------------------------------------------------------------------- | ---------------: |
| `client/HttpClient.ts`    | `useHttpClient` (17), `createHttpClient`, `HttpClient`, `HTTP_CLIENT_KEY`         |               19 |
| `errors/ApiError.ts`      | `isApiError` (15), `ApiError` (7)                                                 |               24 |
| `errors/ErrorCode.ts`     | `ErrorCode`, `codeFromStatus`                                                     |                6 |
| `errors/ErrorPolicy.ts`   | `messageKeyOf`, `isSilent`, `routeMutationError`, `isRetryable`                   |                5 |
| `Permission.ts`           | `Permission`, `RequiredPermission`                                                |                8 |
| `Api.generated.ts`        | `components`, `paths` (type)                                                      |               23 |
| `session/Session.ts`      | `SessionSnapshot`, `createSession`, `useSession`, `Session`, `SESSION_KEY`, `AuthTokens` |          7 |

## Dependency chéo module quan sát từ alias (khảo sát 26/11, đã thay bằng bảng trên)

Trích dẫn tĩnh các chuỗi alias `@features/...` trong source (có thể gồm test/comment); không phải AST/import graph đầy đủ. Giữ để tra số dòng; danh sách public symbol dùng bảng ở mục trên.

### accounts → auth

- `src/features/accounts/composables/UseInternalAccountEditor.ts:11` → `UseAuth`
- `src/features/accounts/views/InternalAccountListView.vue:7` → `UseAuth`

### accounts → roles

- `src/features/accounts/components/InternalAccountRoles.vue:6` → `types/Role.types`
- `src/features/accounts/composables/UseInternalAccountEditor.ts:12` → `UseRoles`

### app → accounts

- `src/app/router/Routes.ts:3` → `InternalAccounts.routes`

### app → auth

- `src/app/router/Guards.spec.ts:14` → `UseAuth`
- `src/app/router/Guards.ts:3` → `UseAuth`
- `src/app/router/Routes.ts:4` → `Auth.routes`
- `src/app/views/Layout.spec.ts:8` → `UseAuth`

### app → categories

- `src/app/router/Routes.ts:5` → `Categories.routes`

### app → colors

- `src/app/router/Routes.ts:6` → `Colors.routes`

### app → customers

- `src/app/router/Routes.ts:7` → `Customers.routes`

### app → dashboard

- `src/app/router/Routes.ts:9` → `Dashboard.routes`

### app → inventory

- `src/app/router/Routes.ts:10` → `Inventory.routes`

### app → orders

- `src/app/router/Routes.ts:11` → `Orders.routes`

### app → products

- `src/app/router/Routes.ts:12` → `Products.routes`

### app → roles

- `src/app/router/Routes.ts:13` → `Roles.routes`

### app → settings

- `src/app/router/Routes.ts:14` → `Settings.routes`

### app → sizes

- `src/app/router/Routes.ts:15` → `Sizes.routes`

### app → vouchers

- `src/app/router/Routes.ts:16` → `Vouchers.routes`

### categories → auth

- `src/features/categories/composables/UseCategoryEditor.ts:5` → `UseAuth`
- `src/features/categories/views/CategoryListView.vue:2` → `UseAuth`

### colors → auth

- `src/features/colors/composables/UseColorEditor.ts:5` → `UseAuth`
- `src/features/colors/views/ColorListView.vue:4` → `UseAuth`

### customers → auth

- `src/features/customers/views/CustomerDetailView.vue:6` → `UseAuth`

### customers → orders

- `src/features/customers/components/CustomerOrderTable.vue:10` → `types/Order.types`
- `src/features/customers/views/CustomerDetailView.vue:12` → `UseOrders`

### dashboard → auth

- `src/features/dashboard/views/DashboardView.spec.ts:5` → `UseAuth`
- `src/features/dashboard/views/DashboardView.vue:4` → `UseAuth`

### inventory → auth

- `src/features/inventory/views/InventoryListView.vue:5` → `UseAuth`

### layouts → auth

- `src/layouts/Navigation.ts:7` → `UseAuth`
- `src/layouts/components/UserMenu.vue:8` → `UseAuth`

### products → auth

- `src/features/products/composables/UseProductCreate.ts:5` → `UseAuth`
- `src/features/products/composables/UseProductEditor.ts:5` → `UseAuth`
- `src/features/products/composables/UseProductSalePrices.ts:5` → `UseAuth`
- `src/features/products/views/ProductListView.vue:4` → `UseAuth`

### products → categories

- `src/features/products/components/ProductFilters.vue:11` → `types/Category.types`
- `src/features/products/components/ProductInfoForm.vue:14` → `types/Category.types`
- `src/features/products/components/ProductTable.vue:11` → `types/Category.types`
- `src/features/products/composables/UseProductCreate.ts:6` → `UseCategories`
- `src/features/products/composables/UseProductEditor.ts:6` → `UseCategories`
- `src/features/products/views/ProductListView.vue:5` → `UseCategories`

### products → colors

- `src/features/products/components/ProductVariants.vue:13` → `types/Color.types`
- `src/features/products/composables/UseProductVariants.ts:5` → `UseColors`

### products → sizes

- `src/features/products/components/ProductVariants.vue:16` → `types/Size.types`
- `src/features/products/composables/UseProductVariants.ts:8` → `UseSizes`

### roles → auth

- `src/features/roles/composables/UseRoleEditor.ts:5` → `UseAuth`
- `src/features/roles/views/RoleListView.vue:4` → `UseAuth`

### settings → auth

- `src/features/settings/composables/UseStoreSettingsEditor.ts:4` → `UseAuth`

### sizes → auth

- `src/features/sizes/composables/UseSizeEditor.ts:5` → `UseAuth`
- `src/features/sizes/views/SizeListView.vue:4` → `UseAuth`

### test → auth

- `src/test/Render.ts:15` → `types/Auth.types`
- `src/test/RenderFeature.ts:7` → `UseAuth`
- `src/test/factories/User.factory.ts:3` → `types/Auth.types`

### vouchers → auth

- `src/features/vouchers/composables/UseVoucherEditor.ts:5` → `UseAuth`
- `src/features/vouchers/views/VoucherListView.vue:4` → `UseAuth`

## Mapping cấu hình cần sửa cùng slice

| Owner                     | Đường dẫn/config phải rà                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Naming và module boundary | `eslint.config.ts`, `eslint.config.spec.ts`, `tsconfig.app.json`, import-sort internalPattern               |
| Generated output          | `scripts/GenApi.ts`, `.github/workflows/ci.yml` openapi-contract, `vitest.config.ts` coverage, ignore rules |
| Testing                   | `vitest.config.ts` setupFiles/PWA stub, `@test`, source test imports và ESLint production/test exemptions   |
| UI config/style           | `vite.config.ts` import Ui.config, `.prettierrc.json` tailwindStylesheet, `src/assets/styles/main.css`      |
| i18n                      | `src/shared/lib/i18n/I18n.ts`, `src/locales/*.json`, mọi consumer locale và header Accept-Language          |
| PWA/theme                 | vite PWA config, registration stub, logo path, theme storage key/script `index.html`                        |
| Tooling/E2E               | `knip.json`, `playwright.config.ts`, root e2e imports/mock routes, CI/hook commands                         |

Snapshot aa5fa92 chưa có `.github/workflows/contract-bump.yml`. Khi chuẩn bị PR đã chuyển task branch lên origin/dev tại 4f44bb7: workflow này và `scripts/contract-bump.sh` đã có. Script còn hard-code generated output ở phần PR body và git add; issue 03 phải cập nhật các references này cùng generator/CI. Đối chiếu `git diff aa5fa92 origin/dev` ngày 26/11/2026: `src/` không đổi (vẫn 295 file), nên danh sách file bên dưới còn đúng tại 4f44bb7. Ngoài `src/`, các thay đổi ảnh hưởng mapping config:

- `vite.config.ts`: thêm `server.port: 3001` và `strictPort: true`. Khi chuyển UI config sang `app/config` phải giữ hai giá trị này.
- `docs/conventions/README.md`: thêm mục contract-bump (`contract-bump.yml`, `scripts/contract-bump.sh`, nhãn `breaking-contract`). Mục này phải đổi đường dẫn generated cùng issue 03.
- `docs/conventions/README.md` mô tả upload ảnh dùng `MediaUpload.ts` + `fetch` presigned PUT, nhưng source dùng XHR presigned POST trong `ProductImages.api.ts:postToStorage`. Issue 07 sửa lại doc theo source.

Không đổi Contract Version khi chỉ di chuyển source.

### Refresh config 30/11/2026 (`4f44bb7..39bef9b`)

Ngoài `src/` chỉ đổi docs, skill/guidance và: `package.json` thêm `docs:check`, `scripts/CheckDocs.ts` mới, `.github/workflows/ci.yml` chạy `docs:check` ở job lint. Hệ quả cho mapping:

- **Link docs → source.** `docs:check` kiểm mọi link Markdown, kể cả `docs/archive/`. Hiện có 93 link tới file trong `src/` ngoài archive (15 file docs) và 17 link trong archive. Slice nào move file thì sửa link trỏ tới file đó trong cùng thay đổi, nếu không `docs:check` (CI) đỏ.
- **ESLint đọc thư mục.** `eslint.config.ts:18` lấy danh sách feature bằng `readdirSync('./src/features')` và glob `src/features/${feature}/…`, `src/shared/lib/api/**`. Issue 02 phải cho rule chạy song song cho `src/modules/*` khi cũ/mới cùng tồn tại.
- **Đường dẫn generated hard-code** ở 4 nơi: `scripts/GenApi.ts:9` (`OUTPUT`), `.github/workflows/ci.yml:59` (`git diff --exit-code`), `scripts/contract-bump.sh:108,148`, `vitest.config.ts:24` (coverage exclude). Issue 03 sửa cả 4.
- **Alias** ở `tsconfig.app.json` (7 alias: `@app`, `@assets`, `@features`, `@layouts`, `@locales`, `@shared`, `@test`); Vite đọc qua `vite-tsconfig-paths`. Issue 02 chốt alias mới.
- **Stub PWA** hard-code ở `vitest.config.ts:12` (`./src/test/PwaRegisterStub.ts`). Issue 04 sửa khi chuyển `test/` sang `testing/`.
- **Contract Version đã pin** vẫn `openapi-v0.7.0` (`.env.development`, `.env.example`); tag mới nhất ở `be-demo` cũng là `openapi-v0.7.0`.

## Mapping source → đích (issue 01, 30/11/2026)

Mapping từng file theo [cây đã duyệt](../../../initiatives/structure-migration/overview.md), ADR 0001/0003 và các quyết định người dùng chốt ngày 30/11/2026:

1. **Module không chia workflow:** view ở gốc module, cạnh `x.routes.ts`; `components/`, `composables/`, `queries/`, `schemas/`, `types/` chỉ tạo khi có file. Cùng quy tắc với một thư mục workflow như `product-list/`.
2. **Tạo Sản phẩm** thuộc `product-editor/` (`useProductEditor` dùng `useProductCreate`, `ProductInfoForm` dùng chung).
3. **File dùng chung trong products** ở cấp gốc module: `components/ProductStatusBadge.vue`, `types/product.types.ts`, `schemas/product.schema.ts`.
4. **`Permission.ts` tách đôi:** `Permission` (contract) vào `integrations/backend`; `PendingPermission`, `RequiredPermission` (chính sách chặn màn hình chưa có API) vào `modules/auth`.
5. **Còn lại chỉ đổi tên và chuyển vùng, không tách file.** Tách file do slice quyết định khi làm. Riêng `*.api.ts` tách theo ADR 0003: endpoint và mapper vào `integrations/backend`, query/mutation Vue Query vào module.

Quy tắc tên (ADR 0001): `.vue` giữ PascalCase; `Use*.ts` → `use*.ts`; module TS và file có hậu tố vai trò hạ chữ đầu (`Format.ts` → `format.ts`, `ProductList.schema.ts` → `productList.schema.ts`); test giữ tên source rồi thêm `.spec.ts` (spec của component Vue giữ PascalCase). Endpoint gom theo tài nguyên Backend (`staff`, `productOptions`…); tên file endpoint/query cụ thể và hình thức public entry chốt ở slice/issue 02. Cột Slice là **issue sở hữu file**: issue đó đổi tên, chuyển hoặc tách file, và sửa import của nó. "giữ nguyên" nghĩa là đường dẫn không đổi, nhưng slice vẫn có thể phải sửa import bên trong; `—` là file không issue nào cần động tới. Có 254 file đổi đường dẫn hoặc tách, 41 file giữ nguyên đường dẫn.

Ghi chú cho slice:

- Endpoint gom theo tài nguyên Backend, không theo file source. Endpoint gán/bỏ quyền trong `InternalAccounts.api.ts` thuộc `roles.api.ts`. Widget `products` của dashboard dùng lại endpoint danh sách sản phẩm của slice 07, để mỗi operation chỉ có một định nghĩa typed.
- `ProductEditor.api.ts` và `SalePrices.api.ts` đang import `Product.schema`/`SalePrice.types` của module, nên khi tách endpoint sang integration (vốn không được import module) slice 07 phải đổi hướng dependency đó.

| Source | Đích | Slice |
| --- | --- | --- |
| `src/App.vue` | giữ nguyên | — |
| `src/app/Runtime.spec.ts` | `src/app/runtime.spec.ts` | 05 |
| `src/app/Runtime.ts` | `src/app/runtime.ts` | 05 |
| `src/app/config/Env.config.spec.ts` | `src/app/config/env.config.spec.ts` | 05 |
| `src/app/config/Env.config.ts` | `src/app/config/env.config.ts` | 05 |
| `src/app/config/Ui.config.ts` | `src/app/config/ui.config.ts` | 05 |
| `src/app/providers/ErrorHandling.spec.ts` | `src/app/providers/errorHandling.spec.ts` | 05 |
| `src/app/providers/ErrorHandling.ts` | `src/app/providers/errorHandling.ts` | 05 |
| `src/app/router/Guards.spec.ts` | `src/app/router/guards.spec.ts` | 05 |
| `src/app/router/Guards.ts` | `src/app/router/guards.ts` | 05 |
| `src/app/router/RouteMeta.d.ts` | `src/app/router/routeMeta.d.ts` | 05 |
| `src/app/router/Router.ts` | `src/app/router/router.ts` | 05 |
| `src/app/router/Routes.ts` | `src/app/router/routes.ts` | 05 |
| `src/app/views/CmsRouting.spec.ts` | `src/app/views/cmsRouting.spec.ts` | 05 |
| `src/app/views/ForbiddenView.vue` | giữ nguyên | 05 |
| `src/app/views/Layout.spec.ts` | `src/app/views/layout.spec.ts` | 05 |
| `src/app/views/NotFoundView.vue` | giữ nguyên | 05 |
| `src/assets/images/Logo.svg` | giữ nguyên | — |
| `src/assets/styles/main.css` | `src/styles/main.css` | 04 |
| `src/env.d.ts` | giữ nguyên | — |
| `src/features/accounts/InternalAccounts.routes.ts` | `src/modules/accounts/internalAccounts.routes.ts` | 09 |
| `src/features/accounts/api/InternalAccount.mapper.ts` | `src/integrations/backend/mappers/internalAccount.mapper.ts` | 09 |
| `src/features/accounts/api/InternalAccounts.api.ts` | Endpoint `/admin/staff…` → integrations/backend/endpoints/staff.api.ts; endpoint gán/bỏ quyền `PUT`/`DELETE /admin/internal-accounts/{accountId}/roles/{roleId}` (roles controller) → integrations/backend/endpoints/roles.api.ts; query/mutation → src/modules/accounts/queries/ | 09 |
| `src/features/accounts/components/InternalAccountForm.vue` | `src/modules/accounts/components/InternalAccountForm.vue` | 09 |
| `src/features/accounts/components/InternalAccountRoles.vue` | `src/modules/accounts/components/InternalAccountRoles.vue` | 09 |
| `src/features/accounts/components/InternalAccountTable.vue` | `src/modules/accounts/components/InternalAccountTable.vue` | 09 |
| `src/features/accounts/composables/UseInternalAccountCreate.ts` | `src/modules/accounts/composables/useInternalAccountCreate.ts` | 09 |
| `src/features/accounts/composables/UseInternalAccountEditor.ts` | `src/modules/accounts/composables/useInternalAccountEditor.ts` | 09 |
| `src/features/accounts/schemas/InternalAccount.schema.ts` | `src/modules/accounts/schemas/internalAccount.schema.ts` | 09 |
| `src/features/accounts/types/InternalAccount.types.ts` | `src/modules/accounts/types/internalAccount.types.ts` | 09 |
| `src/features/accounts/views/InternalAccountCreateView.vue` | `src/modules/accounts/InternalAccountCreateView.vue` | 09 |
| `src/features/accounts/views/InternalAccountEditView.vue` | `src/modules/accounts/InternalAccountEditView.vue` | 09 |
| `src/features/accounts/views/InternalAccountListView.spec.ts` | `src/modules/accounts/InternalAccountListView.spec.ts` | 09 |
| `src/features/accounts/views/InternalAccountListView.vue` | `src/modules/accounts/InternalAccountListView.vue` | 09 |
| `src/features/auth/Auth.routes.ts` | `src/modules/auth/auth.routes.ts` | 05 |
| `src/features/auth/SafeRedirect.spec.ts` | `src/modules/auth/safeRedirect.spec.ts` | 05 |
| `src/features/auth/SafeRedirect.ts` | `src/modules/auth/safeRedirect.ts` | 05 |
| `src/features/auth/UseAuth.spec.ts` | `src/modules/auth/composables/useAuth.spec.ts` | 05 |
| `src/features/auth/UseAuth.ts` | `src/modules/auth/composables/useAuth.ts` | 05 |
| `src/features/auth/api/Auth.api.ts` | Endpoint (`createAuthApi`, `AuthApi`) → integrations/backend/endpoints/auth.api.ts; `useAuthApi` (chỉ nối endpoint với HTTP client) → src/modules/auth/composables/; `useAuthMutations` → src/modules/auth/queries/ | 05 (typed ở 06) |
| `src/features/auth/api/Auth.mapper.spec.ts` | `src/integrations/backend/mappers/auth.mapper.spec.ts` | 05 |
| `src/features/auth/api/Auth.mapper.ts` | `src/integrations/backend/mappers/auth.mapper.ts` | 05 |
| `src/features/auth/components/LoginForm.vue` | `src/modules/auth/components/LoginForm.vue` | 05 |
| `src/features/auth/schemas/Login.schema.spec.ts` | `src/modules/auth/schemas/login.schema.spec.ts` | 05 |
| `src/features/auth/schemas/Login.schema.ts` | `src/modules/auth/schemas/login.schema.ts` | 05 |
| `src/features/auth/stores/Auth.store.ts` | `src/modules/auth/stores/auth.store.ts` | 05 |
| `src/features/auth/types/Auth.types.ts` | `src/modules/auth/types/auth.types.ts` | 05 |
| `src/features/auth/views/ForgotPasswordView.spec.ts` | `src/modules/auth/ForgotPasswordView.spec.ts` | 05 |
| `src/features/auth/views/ForgotPasswordView.vue` | `src/modules/auth/ForgotPasswordView.vue` | 05 |
| `src/features/auth/views/LoginView.spec.ts` | `src/modules/auth/LoginView.spec.ts` | 05 |
| `src/features/auth/views/LoginView.vue` | `src/modules/auth/LoginView.vue` | 05 |
| `src/features/auth/views/ResetPasswordView.spec.ts` | `src/modules/auth/ResetPasswordView.spec.ts` | 05 |
| `src/features/auth/views/ResetPasswordView.vue` | `src/modules/auth/ResetPasswordView.vue` | 05 |
| `src/features/categories/Categories.routes.ts` | `src/modules/categories/categories.routes.ts` | 08 |
| `src/features/categories/UseCategories.ts` | Public entry của module (hình thức chốt ở issue 02); symbol vào src/modules/categories/queries/ | 08 |
| `src/features/categories/api/Categories.api.ts` | Endpoint → integrations/backend/endpoints/categories.api.ts; query/mutation → src/modules/categories/queries/ | 08 |
| `src/features/categories/api/Category.mapper.ts` | `src/integrations/backend/mappers/category.mapper.ts` | 08 |
| `src/features/categories/api/CategoryEditor.api.ts` | Endpoint → integrations/backend/endpoints/categories.api.ts; query/mutation → src/modules/categories/queries/ | 08 |
| `src/features/categories/components/CategoryForm.vue` | `src/modules/categories/components/CategoryForm.vue` | 08 |
| `src/features/categories/components/CategoryTree.vue` | `src/modules/categories/components/CategoryTree.vue` | 08 |
| `src/features/categories/components/CategoryTreeToolbar.vue` | `src/modules/categories/components/CategoryTreeToolbar.vue` | 08 |
| `src/features/categories/composables/UseCategoryEditor.ts` | `src/modules/categories/composables/useCategoryEditor.ts` | 08 |
| `src/features/categories/schemas/Category.schema.ts` | `src/modules/categories/schemas/category.schema.ts` | 08 |
| `src/features/categories/schemas/CategoryTree.ts` | `src/modules/categories/schemas/categoryTree.ts` | 08 |
| `src/features/categories/types/Category.types.ts` | `src/modules/categories/types/category.types.ts` | 08 |
| `src/features/categories/views/CategoryCreateView.vue` | `src/modules/categories/CategoryCreateView.vue` | 08 |
| `src/features/categories/views/CategoryEditView.spec.ts` | `src/modules/categories/CategoryEditView.spec.ts` | 08 |
| `src/features/categories/views/CategoryEditView.vue` | `src/modules/categories/CategoryEditView.vue` | 08 |
| `src/features/categories/views/CategoryListView.spec.ts` | `src/modules/categories/CategoryListView.spec.ts` | 08 |
| `src/features/categories/views/CategoryListView.vue` | `src/modules/categories/CategoryListView.vue` | 08 |
| `src/features/colors/Colors.routes.ts` | `src/modules/colors/colors.routes.ts` | 08 |
| `src/features/colors/UseColors.ts` | Public entry của module (hình thức chốt ở issue 02); symbol vào src/modules/colors/queries/ | 08 |
| `src/features/colors/api/Color.mapper.ts` | `src/integrations/backend/mappers/color.mapper.ts` | 08 |
| `src/features/colors/api/Colors.api.ts` | Endpoint → integrations/backend/endpoints/productOptions.api.ts; query/mutation → src/modules/colors/queries/ | 08 |
| `src/features/colors/components/ColorForm.vue` | `src/modules/colors/components/ColorForm.vue` | 08 |
| `src/features/colors/components/ColorTable.vue` | `src/modules/colors/components/ColorTable.vue` | 08 |
| `src/features/colors/composables/UseColorEditor.ts` | `src/modules/colors/composables/useColorEditor.ts` | 08 |
| `src/features/colors/schemas/Color.schema.ts` | `src/modules/colors/schemas/color.schema.ts` | 08 |
| `src/features/colors/types/Color.types.ts` | `src/modules/colors/types/color.types.ts` | 08 |
| `src/features/colors/views/ColorEditView.vue` | `src/modules/colors/ColorEditView.vue` | 08 |
| `src/features/colors/views/ColorListView.vue` | `src/modules/colors/ColorListView.vue` | 08 |
| `src/features/customers/Customers.routes.ts` | `src/modules/customers/customers.routes.ts` | 13 |
| `src/features/customers/api/Customers.api.ts` | Endpoint → integrations/backend/endpoints/customers.api.ts; query/mutation → src/modules/customers/queries/ | 13 |
| `src/features/customers/components/CustomerActivity.vue` | `src/modules/customers/components/CustomerActivity.vue` | 13 |
| `src/features/customers/components/CustomerAddressList.vue` | `src/modules/customers/components/CustomerAddressList.vue` | 13 |
| `src/features/customers/components/CustomerFilters.vue` | `src/modules/customers/components/CustomerFilters.vue` | 13 |
| `src/features/customers/components/CustomerOrderTable.vue` | `src/modules/customers/components/CustomerOrderTable.vue` | 13 |
| `src/features/customers/components/CustomerProfile.vue` | `src/modules/customers/components/CustomerProfile.vue` | 13 |
| `src/features/customers/components/CustomerTable.vue` | `src/modules/customers/components/CustomerTable.vue` | 13 |
| `src/features/customers/schemas/CustomerList.schema.ts` | `src/modules/customers/schemas/customerList.schema.ts` | 13 |
| `src/features/customers/types/Customer.types.ts` | `src/modules/customers/types/customer.types.ts` | 13 |
| `src/features/customers/views/CustomerDetailView.spec.ts` | `src/modules/customers/CustomerDetailView.spec.ts` | 13 |
| `src/features/customers/views/CustomerDetailView.vue` | `src/modules/customers/CustomerDetailView.vue` | 13 |
| `src/features/customers/views/CustomerListView.spec.ts` | `src/modules/customers/CustomerListView.spec.ts` | 13 |
| `src/features/customers/views/CustomerListView.vue` | `src/modules/customers/CustomerListView.vue` | 13 |
| `src/features/dashboard/Dashboard.routes.ts` | `src/modules/dashboard/dashboard.routes.ts` | 14 |
| `src/features/dashboard/api/Dashboard.api.ts` | Endpoint `GET /dashboard/{key}` → integrations/backend/endpoints/dashboard.api.ts; widget `products` dùng lại endpoint danh sách sản phẩm ở integrations/backend/endpoints/products.api.ts (slice 07), không tạo bản sao; query → src/modules/dashboard/queries/ | 14 |
| `src/features/dashboard/components/DashboardList.vue` | `src/modules/dashboard/components/DashboardList.vue` | 14 |
| `src/features/dashboard/components/OrderChart.vue` | `src/modules/dashboard/components/OrderChart.vue` | 14 |
| `src/features/dashboard/components/RevenueChart.vue` | `src/modules/dashboard/components/RevenueChart.vue` | 14 |
| `src/features/dashboard/components/StatCard.spec.ts` | `src/modules/dashboard/components/StatCard.spec.ts` | 14 |
| `src/features/dashboard/components/StatCard.vue` | `src/modules/dashboard/components/StatCard.vue` | 14 |
| `src/features/dashboard/types/Dashboard.types.ts` | `src/modules/dashboard/types/dashboard.types.ts` | 14 |
| `src/features/dashboard/views/DashboardView.spec.ts` | `src/modules/dashboard/DashboardView.spec.ts` | 14 |
| `src/features/dashboard/views/DashboardView.vue` | `src/modules/dashboard/DashboardView.vue` | 14 |
| `src/features/inventory/Inventory.routes.ts` | `src/modules/inventory/inventory.routes.ts` | 12 |
| `src/features/inventory/api/Inventory.api.ts` | Endpoint → integrations/backend/endpoints/inventory.api.ts; query/mutation → src/modules/inventory/queries/ | 12 |
| `src/features/inventory/components/InventoryFilters.vue` | `src/modules/inventory/components/InventoryFilters.vue` | 12 |
| `src/features/inventory/components/InventoryMovementFilters.vue` | `src/modules/inventory/components/InventoryMovementFilters.vue` | 12 |
| `src/features/inventory/components/InventoryMovementTable.vue` | `src/modules/inventory/components/InventoryMovementTable.vue` | 12 |
| `src/features/inventory/components/InventoryTable.vue` | `src/modules/inventory/components/InventoryTable.vue` | 12 |
| `src/features/inventory/components/StockAdjustDialog.vue` | `src/modules/inventory/components/StockAdjustDialog.vue` | 12 |
| `src/features/inventory/components/StockStatusBadge.vue` | `src/modules/inventory/components/StockStatusBadge.vue` | 12 |
| `src/features/inventory/schemas/Inventory.schema.ts` | `src/modules/inventory/schemas/inventory.schema.ts` | 12 |
| `src/features/inventory/types/Inventory.types.ts` | `src/modules/inventory/types/inventory.types.ts` | 12 |
| `src/features/inventory/views/InventoryListView.spec.ts` | `src/modules/inventory/InventoryListView.spec.ts` | 12 |
| `src/features/inventory/views/InventoryListView.vue` | `src/modules/inventory/InventoryListView.vue` | 12 |
| `src/features/inventory/views/InventoryMovementListView.spec.ts` | `src/modules/inventory/InventoryMovementListView.spec.ts` | 12 |
| `src/features/inventory/views/InventoryMovementListView.vue` | `src/modules/inventory/InventoryMovementListView.vue` | 12 |
| `src/features/orders/Orders.routes.ts` | `src/modules/orders/orders.routes.ts` | 11 |
| `src/features/orders/UseOrders.ts` | Public entry của module (hình thức chốt ở issue 02); symbol vào src/modules/orders/queries/ | 11 |
| `src/features/orders/api/Orders.api.ts` | Endpoint → integrations/backend/endpoints/orders.api.ts; query/mutation → src/modules/orders/queries/ | 11 |
| `src/features/orders/components/OrderCustomerInfo.vue` | `src/modules/orders/components/OrderCustomerInfo.vue` | 11 |
| `src/features/orders/components/OrderFilters.vue` | `src/modules/orders/components/OrderFilters.vue` | 11 |
| `src/features/orders/components/OrderItems.vue` | `src/modules/orders/components/OrderItems.vue` | 11 |
| `src/features/orders/components/OrderPaymentInfo.vue` | `src/modules/orders/components/OrderPaymentInfo.vue` | 11 |
| `src/features/orders/components/OrderShippingInfo.vue` | `src/modules/orders/components/OrderShippingInfo.vue` | 11 |
| `src/features/orders/components/OrderStatusBadge.vue` | `src/modules/orders/components/OrderStatusBadge.vue` | 11 |
| `src/features/orders/components/OrderSummary.vue` | `src/modules/orders/components/OrderSummary.vue` | 11 |
| `src/features/orders/components/OrderTable.vue` | `src/modules/orders/components/OrderTable.vue` | 11 |
| `src/features/orders/components/OrderTimeline.vue` | `src/modules/orders/components/OrderTimeline.vue` | 11 |
| `src/features/orders/components/PaymentStatusBadge.vue` | `src/modules/orders/components/PaymentStatusBadge.vue` | 11 |
| `src/features/orders/schemas/OrderList.schema.ts` | `src/modules/orders/schemas/orderList.schema.ts` | 11 |
| `src/features/orders/types/Order.types.ts` | `src/modules/orders/types/order.types.ts` | 11 |
| `src/features/orders/views/OrderDetailView.spec.ts` | `src/modules/orders/OrderDetailView.spec.ts` | 11 |
| `src/features/orders/views/OrderDetailView.vue` | `src/modules/orders/OrderDetailView.vue` | 11 |
| `src/features/orders/views/OrderListView.spec.ts` | `src/modules/orders/OrderListView.spec.ts` | 11 |
| `src/features/orders/views/OrderListView.vue` | `src/modules/orders/OrderListView.vue` | 11 |
| `src/features/products/Products.routes.ts` | `src/modules/products/products.routes.ts` | 07 |
| `src/features/products/api/Product.mapper.ts` | `src/integrations/backend/mappers/product.mapper.ts` | 07 |
| `src/features/products/api/ProductEditor.api.ts` | Endpoint → integrations/backend/endpoints/products.api.ts; `productDetailKey`, `useProductQuery` → modules/products/queries/; mutation sản phẩm → product-editor/queries/; mutation biến thể → variants/queries/ | 07 |
| `src/features/products/api/ProductImages.api.ts` | Endpoint → integrations/backend/endpoints/products.api.ts; mutation ảnh → images/queries/; `postToStorage`, `StorageUploadError` → adapter storage (external, slice chốt vị trí) | 07 |
| `src/features/products/api/Products.api.ts` | Endpoint → integrations/backend/endpoints/products.api.ts; `useProductsQuery` → modules/products/product-list/queries/ | 07 |
| `src/features/products/api/SalePrices.api.ts` | Endpoint → integrations/backend/endpoints/salePrices.api.ts; query/mutation → sale-prices/queries/ | 07 |
| `src/features/products/components/ImageUploader.vue` | `src/modules/products/images/components/ImageUploader.vue` | 07 |
| `src/features/products/components/ProductFilters.vue` | `src/modules/products/product-list/components/ProductFilters.vue` | 07 |
| `src/features/products/components/ProductImages.vue` | `src/modules/products/images/components/ProductImages.vue` | 07 |
| `src/features/products/components/ProductInfoForm.vue` | `src/modules/products/product-editor/components/ProductInfoForm.vue` | 07 |
| `src/features/products/components/ProductSalePrices.vue` | `src/modules/products/sale-prices/components/ProductSalePrices.vue` | 07 |
| `src/features/products/components/ProductStatusBadge.vue` | `src/modules/products/components/ProductStatusBadge.vue` | 07 |
| `src/features/products/components/ProductTable.vue` | `src/modules/products/product-list/components/ProductTable.vue` | 07 |
| `src/features/products/components/ProductVariants.vue` | `src/modules/products/variants/components/ProductVariants.vue` | 07 |
| `src/features/products/composables/UseProductCreate.ts` | `src/modules/products/product-editor/composables/useProductCreate.ts` | 07 |
| `src/features/products/composables/UseProductEditor.ts` | `src/modules/products/product-editor/composables/useProductEditor.ts` | 07 |
| `src/features/products/composables/UseProductImages.ts` | `src/modules/products/images/composables/useProductImages.ts` | 07 |
| `src/features/products/composables/UseProductSalePrices.ts` | `src/modules/products/sale-prices/composables/useProductSalePrices.ts` | 07 |
| `src/features/products/composables/UseProductVariants.ts` | `src/modules/products/variants/composables/useProductVariants.ts` | 07 |
| `src/features/products/schemas/Product.schema.ts` | `src/modules/products/schemas/product.schema.ts` | 07 |
| `src/features/products/schemas/ProductList.schema.ts` | `src/modules/products/product-list/schemas/productList.schema.ts` | 07 |
| `src/features/products/schemas/SalePrice.schema.ts` | `src/modules/products/sale-prices/schemas/salePrice.schema.ts` | 07 |
| `src/features/products/types/Product.types.ts` | `src/modules/products/types/product.types.ts` | 07 |
| `src/features/products/types/SalePrice.types.ts` | `src/modules/products/sale-prices/types/salePrice.types.ts` | 07 |
| `src/features/products/types/SalePriceView.types.ts` | `src/modules/products/sale-prices/types/salePriceView.types.ts` | 07 |
| `src/features/products/views/ProductCreateView.vue` | `src/modules/products/product-editor/ProductCreateView.vue` | 07 |
| `src/features/products/views/ProductEditView.spec.ts` | `src/modules/products/product-editor/ProductEditView.spec.ts` | 07 |
| `src/features/products/views/ProductEditView.vue` | `src/modules/products/product-editor/ProductEditView.vue` | 07 |
| `src/features/products/views/ProductListView.spec.ts` | `src/modules/products/product-list/ProductListView.spec.ts` | 07 |
| `src/features/products/views/ProductListView.vue` | `src/modules/products/product-list/ProductListView.vue` | 07 |
| `src/features/roles/Roles.routes.ts` | `src/modules/roles/roles.routes.ts` | 09 |
| `src/features/roles/UseRoles.ts` | Public entry của module (hình thức chốt ở issue 02); symbol vào src/modules/roles/queries/ | 09 |
| `src/features/roles/api/Role.mapper.ts` | `src/integrations/backend/mappers/role.mapper.ts` | 09 |
| `src/features/roles/api/Roles.api.ts` | Endpoint → integrations/backend/endpoints/roles.api.ts; query/mutation → src/modules/roles/queries/ | 09 |
| `src/features/roles/components/PermissionMatrix.vue` | `src/modules/roles/components/PermissionMatrix.vue` | 09 |
| `src/features/roles/components/RoleForm.vue` | `src/modules/roles/components/RoleForm.vue` | 09 |
| `src/features/roles/components/RoleTable.vue` | `src/modules/roles/components/RoleTable.vue` | 09 |
| `src/features/roles/composables/UseRoleEditor.ts` | `src/modules/roles/composables/useRoleEditor.ts` | 09 |
| `src/features/roles/schemas/Role.schema.ts` | `src/modules/roles/schemas/role.schema.ts` | 09 |
| `src/features/roles/types/Role.types.ts` | `src/modules/roles/types/role.types.ts` | 09 |
| `src/features/roles/views/RoleCreateView.spec.ts` | `src/modules/roles/RoleCreateView.spec.ts` | 09 |
| `src/features/roles/views/RoleCreateView.vue` | `src/modules/roles/RoleCreateView.vue` | 09 |
| `src/features/roles/views/RoleEditView.spec.ts` | `src/modules/roles/RoleEditView.spec.ts` | 09 |
| `src/features/roles/views/RoleEditView.vue` | `src/modules/roles/RoleEditView.vue` | 09 |
| `src/features/roles/views/RoleListView.spec.ts` | `src/modules/roles/RoleListView.spec.ts` | 09 |
| `src/features/roles/views/RoleListView.vue` | `src/modules/roles/RoleListView.vue` | 09 |
| `src/features/settings/Settings.routes.ts` | `src/modules/settings/settings.routes.ts` | 14 |
| `src/features/settings/api/Settings.api.ts` | Endpoint → integrations/backend/endpoints/settings.api.ts; query/mutation → src/modules/settings/queries/ | 14 |
| `src/features/settings/components/StoreSettingsForm.vue` | `src/modules/settings/components/StoreSettingsForm.vue` | 14 |
| `src/features/settings/composables/UseStoreSettingsEditor.ts` | `src/modules/settings/composables/useStoreSettingsEditor.ts` | 14 |
| `src/features/settings/schemas/Settings.schema.ts` | `src/modules/settings/schemas/settings.schema.ts` | 14 |
| `src/features/settings/views/StoreSettingsView.spec.ts` | `src/modules/settings/StoreSettingsView.spec.ts` | 14 |
| `src/features/settings/views/StoreSettingsView.vue` | `src/modules/settings/StoreSettingsView.vue` | 14 |
| `src/features/sizes/Sizes.routes.ts` | `src/modules/sizes/sizes.routes.ts` | 08 |
| `src/features/sizes/UseSizes.ts` | Public entry của module (hình thức chốt ở issue 02); symbol vào src/modules/sizes/queries/ | 08 |
| `src/features/sizes/api/Size.mapper.ts` | `src/integrations/backend/mappers/size.mapper.ts` | 08 |
| `src/features/sizes/api/Sizes.api.ts` | Endpoint → integrations/backend/endpoints/productOptions.api.ts; query/mutation → src/modules/sizes/queries/ | 08 |
| `src/features/sizes/components/SizeForm.vue` | `src/modules/sizes/components/SizeForm.vue` | 08 |
| `src/features/sizes/components/SizeTable.vue` | `src/modules/sizes/components/SizeTable.vue` | 08 |
| `src/features/sizes/composables/UseSizeEditor.ts` | `src/modules/sizes/composables/useSizeEditor.ts` | 08 |
| `src/features/sizes/schemas/Size.schema.ts` | `src/modules/sizes/schemas/size.schema.ts` | 08 |
| `src/features/sizes/types/Size.types.ts` | `src/modules/sizes/types/size.types.ts` | 08 |
| `src/features/sizes/views/SizeEditView.vue` | `src/modules/sizes/SizeEditView.vue` | 08 |
| `src/features/sizes/views/SizeListView.vue` | `src/modules/sizes/SizeListView.vue` | 08 |
| `src/features/vouchers/Vouchers.routes.ts` | `src/modules/vouchers/vouchers.routes.ts` | 10 |
| `src/features/vouchers/api/Voucher.mapper.ts` | `src/integrations/backend/mappers/voucher.mapper.ts` | 10 |
| `src/features/vouchers/api/Vouchers.api.ts` | Endpoint → integrations/backend/endpoints/vouchers.api.ts; query/mutation → src/modules/vouchers/queries/ | 10 |
| `src/features/vouchers/components/VoucherFilters.vue` | `src/modules/vouchers/components/VoucherFilters.vue` | 10 |
| `src/features/vouchers/components/VoucherForm.vue` | `src/modules/vouchers/components/VoucherForm.vue` | 10 |
| `src/features/vouchers/components/VoucherStatusBadge.vue` | `src/modules/vouchers/components/VoucherStatusBadge.vue` | 10 |
| `src/features/vouchers/components/VoucherTable.vue` | `src/modules/vouchers/components/VoucherTable.vue` | 10 |
| `src/features/vouchers/composables/UseVoucherEditor.ts` | `src/modules/vouchers/composables/useVoucherEditor.ts` | 10 |
| `src/features/vouchers/schemas/Voucher.schema.ts` | `src/modules/vouchers/schemas/voucher.schema.ts` | 10 |
| `src/features/vouchers/types/Voucher.types.ts` | `src/modules/vouchers/types/voucher.types.ts` | 10 |
| `src/features/vouchers/views/VoucherCreateView.vue` | `src/modules/vouchers/VoucherCreateView.vue` | 10 |
| `src/features/vouchers/views/VoucherEditView.vue` | `src/modules/vouchers/VoucherEditView.vue` | 10 |
| `src/features/vouchers/views/VoucherListView.vue` | `src/modules/vouchers/VoucherListView.vue` | 10 |
| `src/layouts/AuthLayout.vue` | giữ nguyên | 05 |
| `src/layouts/DashboardLayout.vue` | giữ nguyên | 05 |
| `src/layouts/Navigation.spec.ts` | `src/layouts/navigation.spec.ts` | 05 |
| `src/layouts/Navigation.ts` | `src/layouts/navigation.ts` | 05 |
| `src/layouts/components/AppBreadcrumb.vue` | giữ nguyên | 05 |
| `src/layouts/components/AppHeader.vue` | giữ nguyên | 05 |
| `src/layouts/components/AppShell.vue` | giữ nguyên | 05 |
| `src/layouts/components/AppSidebar.vue` | giữ nguyên | 05 |
| `src/layouts/components/LanguageSwitcher.vue` | giữ nguyên | 05 |
| `src/layouts/components/SidebarNav.vue` | giữ nguyên | 05 |
| `src/layouts/components/ThemeSwitcher.vue` | giữ nguyên | 05 |
| `src/layouts/components/UserMenu.vue` | giữ nguyên | 05 |
| `src/locales/en.json` | `src/i18n/locales/en.json` | 04 |
| `src/locales/vi.json` | `src/i18n/locales/vi.json` | 04 |
| `src/main.ts` | giữ nguyên | 05 |
| `src/shared/components/confirm/ConfirmDialog.vue` | giữ nguyên | 04 |
| `src/shared/components/confirm/UseConfirm.spec.ts` | `src/shared/components/confirm/useConfirm.spec.ts` | 04 |
| `src/shared/components/confirm/UseConfirm.ts` | `src/shared/components/confirm/useConfirm.ts` | 04 |
| `src/shared/components/feedback/EmptyState.vue` | giữ nguyên | 04 |
| `src/shared/components/feedback/ErrorState.spec.ts` | giữ nguyên | 04 |
| `src/shared/components/feedback/ErrorState.vue` | giữ nguyên | 04 |
| `src/shared/components/feedback/LoadingState.vue` | giữ nguyên | 04 |
| `src/shared/components/feedback/OfflineBanner.spec.ts` | giữ nguyên | 04 |
| `src/shared/components/feedback/OfflineBanner.vue` | giữ nguyên | 04 |
| `src/shared/components/feedback/StatusBadge.vue` | giữ nguyên | 04 |
| `src/shared/components/form/FormActions.vue` | giữ nguyên | 04 |
| `src/shared/components/form/FormSection.vue` | giữ nguyên | 04 |
| `src/shared/components/list/ActiveFilterTags.vue` | giữ nguyên | 04 |
| `src/shared/components/list/FilterBar.vue` | giữ nguyên | 04 |
| `src/shared/components/list/FilterDateRange.vue` | giữ nguyên | 04 |
| `src/shared/components/list/FilterSelect.vue` | giữ nguyên | 04 |
| `src/shared/components/list/ListSearch.vue` | giữ nguyên | 04 |
| `src/shared/components/page/PageContainer.vue` | giữ nguyên | 04 |
| `src/shared/components/page/PageHeader.vue` | giữ nguyên | 04 |
| `src/shared/components/page/PageTabs.vue` | giữ nguyên | 04 |
| `src/shared/components/table/DataTable.vue` | giữ nguyên | 04 |
| `src/shared/components/table/DataTablePagination.spec.ts` | giữ nguyên | 04 |
| `src/shared/components/table/DataTablePagination.vue` | giữ nguyên | 04 |
| `src/shared/components/table/DataTableToolbar.vue` | giữ nguyên | 04 |
| `src/shared/components/table/RowActions.vue` | giữ nguyên | 04 |
| `src/shared/components/table/SortHeader.ts` | `src/shared/components/table/sortHeader.ts` | 04 |
| `src/shared/components/table/TableFoundationView.spec.ts` | giữ nguyên | 04 |
| `src/shared/components/table/TableLink.vue` | giữ nguyên | 04 |
| `src/shared/composables/UseHydrateForm.ts` | `src/shared/composables/useHydrateForm.ts` | 04 |
| `src/shared/composables/UseListState.spec.ts` | `src/shared/composables/useListState.spec.ts` | 04 |
| `src/shared/composables/UseListState.ts` | `src/shared/composables/useListState.ts` | 04 |
| `src/shared/composables/UseNotify.spec.ts` | `src/shared/composables/useNotify.spec.ts` | 04 |
| `src/shared/composables/UseNotify.ts` | `src/shared/composables/useNotify.ts` | 04 |
| `src/shared/composables/UsePwa.ts` | `src/pwa/usePwa.ts` | 04 |
| `src/shared/composables/UseTheme.ts` | `src/shared/composables/useTheme.ts` | 04 |
| `src/shared/composables/UseUnsavedGuard.ts` | `src/shared/composables/useUnsavedGuard.ts` | 04 |
| `src/shared/lib/api/Api.generated.ts` | `src/integrations/backend/generated/api.generated.ts` (chốt 30/11/2026, issue 03) | 03 |
| `src/shared/lib/api/Permission.ts` | Tách: `Permission` → src/integrations/backend/permission.ts; `PendingPermission`, `RequiredPermission` → src/modules/auth/types/permission.types.ts | 03 + 05 |
| `src/shared/lib/api/client/HttpClient.spec.ts` | `src/integrations/backend/client/httpClient.spec.ts` | 03 |
| `src/shared/lib/api/client/HttpClient.ts` | `src/integrations/backend/client/httpClient.ts` | 03 |
| `src/shared/lib/api/errors/ApiError.ts` | `src/integrations/backend/errors/apiError.ts` | 03 |
| `src/shared/lib/api/errors/ErrorCode.ts` | `src/integrations/backend/errors/errorCode.ts` | 03 |
| `src/shared/lib/api/errors/ErrorPolicy.spec.ts` | `src/integrations/backend/errors/errorPolicy.spec.ts` | 03 |
| `src/shared/lib/api/errors/ErrorPolicy.ts` | `src/integrations/backend/errors/errorPolicy.ts` | 03 |
| `src/shared/lib/form/ApplyApiErrorToForm.ts` | `src/shared/form/applyApiErrorToForm.ts` | 04 |
| `src/shared/lib/format/DateTimeLocal.ts` | `src/shared/formatting/dateTimeLocal.ts` | 04 |
| `src/shared/lib/format/Format.spec.ts` | `src/shared/formatting/format.spec.ts` | 04 |
| `src/shared/lib/format/Format.ts` | `src/shared/formatting/format.ts` | 04 |
| `src/shared/lib/i18n/I18n.spec.ts` | `src/i18n/i18n.spec.ts` | 04 |
| `src/shared/lib/i18n/I18n.ts` | `src/i18n/i18n.ts` | 04 |
| `src/shared/lib/query/QueryClient.ts` | `src/app/providers/queryClient.ts` | 05 |
| `src/shared/lib/query/VueQuery.d.ts` | `src/app/providers/vueQuery.d.ts` | 05 |
| `src/shared/lib/session/Session.spec.ts` | `src/integrations/backend/session/session.spec.ts` | 05 |
| `src/shared/lib/session/Session.store.ts` | `src/integrations/backend/session/session.store.ts` | 05 |
| `src/shared/lib/session/Session.ts` | `src/integrations/backend/session/session.ts` | 05 |
| `src/shared/types/Pagination.types.ts` | `src/shared/types/pagination.types.ts` | 04 |
| `src/test/Intl.ts` | `src/testing/intl.ts` | 04 |
| `src/test/NumberField.ts` | `src/testing/numberField.ts` | 04 |
| `src/test/PwaRegisterStub.ts` | `src/testing/pwaRegisterStub.ts` | 04 |
| `src/test/Render.ts` | `src/testing/render.ts` | 04 |
| `src/test/RenderFeature.ts` | `src/testing/renderFeature.ts` | 04 |
| `src/test/Select.ts` | `src/testing/select.ts` | 04 |
| `src/test/Setup.ts` | `src/testing/setup.ts` | 04 |
| `src/test/factories/Category.factory.ts` | `src/testing/factories/category.factory.ts` | 04 |
| `src/test/factories/User.factory.ts` | `src/testing/factories/user.factory.ts` | 04 |

## Còn phải xác minh trước source migration

Trạng thái sau refresh ngày 30/11/2026:

- **Đã xong:** baseline lint/typecheck/test/build/knip/format/docs/E2E (mục Baseline); public symbol thực tế (mục Public symbols); xác nhận checklist API và evidence gating ([checklist](api-contract-checklist.md#xác-nhận-issue-01-30112026)); refresh checkout và config.
- **Mapping đích cấp file:** đã điền cho cả 295 file (mục Mapping source → đích), theo các quyết định ngày 30/11/2026.
- **Thuộc slice sau:** proof typed HTTP giữ status 200/201/204, body/query/path params, cancellation, errors và refresh (issue 06).
