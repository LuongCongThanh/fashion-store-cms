# Quy tắc đặt tên

> Policy hiện hành cho source chưa migrate; xem [ADR](../adr/0001-domain-workflows-and-vue-naming.md) cho phần đã chuyển.

## File và thư mục

> Source đã chuyển theo cấu trúc mới dùng quy tắc của ADR 0001 (bảng thay thế), không dùng mục này.

| Loại                              | Quy tắc                                                                                                                                                 | Ví dụ                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Thư mục                           | Một từ: viết thường · nhiều từ: PascalCase · không kebab-case; feature số nhiều (trừ danh từ không đếm được: `auth`, `dashboard`, `inventory`, `media`) | `features/products/`, `features/AuditLogs/`, `shared/components/`                                   |
| Thư mục chức năng trong feature   | cố định, số nhiều: `api/`, `components/`, `composables/`, `schemas/`, `stores/`, `types/`, `views/` (riêng `api/` giữ nguyên)                           |                                                                                                  |
| Component                         | PascalCase, ≥ 2 từ                                                                                                                                      | `ProductTable.vue`, `ProductStatusBadge.vue`                                                     |
| View (gắn route)                  | PascalCase + hậu tố `View`                                                                                                                              | `ProductListView.vue`                                                                            |
| Layout                            | PascalCase + hậu tố `Layout`                                                                                                                            | `DashboardLayout.vue`                                                                            |
| Composable                        | `Use` + PascalCase                                                                                                                                      | `UseColors.ts`, `UseListState.ts`                                                                  |
| Store                             | PascalCase + `.store.ts`                                                                                                                                | `Category.store.ts`                                                                                |
| API                               | PascalCase + `.api.ts`                                                                                                                                  | `Products.api.ts`                                                                                |
| Schema (Zod)                      | PascalCase + `.schema.ts`                                                                                                                               | `Product.schema.ts`                                                                              |
| Types                             | PascalCase + `.types.ts`                                                                                                                                | `Product.types.ts`                                                                               |
| Config                            | PascalCase + `.config.ts`                                                                                                                               | — (cây cũ không còn file config; cây đích xem mục dưới) |
| Module thường                     | PascalCase                                                                                                                                              | `Navigation.ts`, `Router.ts`                                                                     |
| Test                              | tên file nguồn + `.spec.ts`                                                                                                                             | `Guards.spec.ts`, `ProductTable.spec.ts`                                                         |
| Route của feature                 | `<Feature>` + `.routes.ts`                                                                                                                              | `Products.routes.ts`                                                                             |
| Mapper                            | `<Entity>` + `.mapper.ts`, trong `api/`, chỉ khi DTO lệch Model ([§T.3](../architecture/data-flow.md))                                                                  | `Product.mapper.ts`                                                                              |
| Khai báo kiểu                     | PascalCase + `.d.ts`                                                                                                                                    | `Router.d.ts`, `VueQuery.d.ts`                                                                   |
| File sinh tự động                 | PascalCase + `.generated.ts`                                                                                                                            | — (cây cũ không còn file sinh; cây đích xem mục dưới)                                                                               |
| Asset tĩnh (`assets/`, `public/`) | PascalCase (trừ `favicon.svg`, `robots.txt` do trình duyệt/bot yêu cầu)                                                                                 | `Logo.svg`, `EmptyBox.svg`                                                                       |
| Ngoài `src/` (`e2e/`, `scripts/`) | PascalCase                                                                                                                                              | `Smoke.spec.ts`, `GenApi.ts`                                                                     |
| File do tool quy định             | Giữ nguyên tên tool yêu cầu                                                                                                                             | `package.json`, `vite.config.ts`, `.github/ISSUE_TEMPLATE/bug_report.md`, `pwa-assets.config.ts` |

Hậu tố hợp lệ (cấu hình cho `check-file`): `.api`, `.mapper`, `.routes`, `.store`, `.schema`, `.types`, `.config`, `.factory`, `.generated`, `.spec`, `.d`.

Ngoại lệ (giữ tên do tool quy định): `main.ts`, `main.css`, `env.d.ts`, `locales/*.json`, mọi file config ở thư mục gốc (`vite.config.ts`, `eslint.config.ts`…), `scripts/`. File đồng bộ từ workspace (`scripts/git-policy.mjs`, `scripts/git-policy.test.mjs`, `scripts/check-pr-body.sh`, `commitlint.config.mjs`, `.husky/*`) giữ tên của bản gốc, vì ba repo dùng chung một bản (`docs/agents/git-flow.md`).

Lưu ý: ở cây cũ tên file `UseColors.ts` khác hoa/thường với hàm `useColors` là có chủ đích (D14). Khi đổi tên chỉ khác hoa/thường (VD file Vite sinh sẵn) phải dùng `git mv` — macOS/Windows không phân biệt hoa/thường nên git không nhận đổi tên.

## Cây đích trong giai đoạn migration

Thư mục ở cây đích (`app/`, `modules/`, `integrations/`, `i18n/`, `testing/`, `pwa/`, `styles/`; `app/router/` và `app/views/*.spec.ts` chờ issue 05d) đặt tên theo [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md) ngay; bảng trên chỉ áp cho cây cũ. `layouts/`, `shared/` (trừ các thư mục con đã chuyển), `assets/` giữ bảng trên cho tới slice đổi tên chúng (issue 05); slice đó chuyển thư mục vào `NEW_ROOTS` trong [`eslint.config.ts`](../../eslint.config.ts) cùng thay đổi.

| Loại                    | Quy tắc ở cây đích                                                                                             | Ví dụ                                                     |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Thư mục                 | kebab-case                                                                                                     | `product-editor/`, `sale-prices/`                         |
| Component, view, layout | PascalCase `.vue`                                                                                              | `ProductTable.vue`, `ProductEditView.vue`                 |
| Composable              | `use` + PascalCase; file trong `composables/` bắt buộc dạng này                                                | `useProductEditor.ts`                                     |
| Module TypeScript       | camelCase, hậu tố vai trò viết thường theo `NEW_SUFFIX` trong [`eslint.config.ts`](../../eslint.config.ts) (thêm `.service`, `.constants` so với cây cũ) | `httpClient.ts`, `product.schema.ts`, `products.routes.ts` |
| Test                    | Tên source + `.spec.ts` (test của component giữ PascalCase)                                                    | `useAuth.spec.ts`, `ProductListView.spec.ts`              |
| Test factory            | `testing/factories/<entity>.factory.ts`, camelCase | `user.factory.ts` |

## Trong code

| Loại                     | Quy tắc                                                                                                   | Ví dụ                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Biến, hàm                | camelCase                                                                                                 | `fetchProducts`, `isLoading`        |
| Boolean                  | tiền tố `is/has/can/should`                                                                               | `canEdit`                           |
| Hằng số module           | UPPER_SNAKE_CASE                                                                                          | `DEFAULT_PAGE_SIZE`                 |
| Type / interface         | PascalCase, không tiền tố `I`                                                                             | `Product`, `ProductListQuery`       |
| Enum-like                | `as const` object + union type, không dùng `enum`                                                         | `OrderStatus`                       |
| Composable export        | `useXxx`                                                                                                  | `export function useAuth()`         |
| Pinia store              | `useXxxStore`, id = tên feature                                                                           | `defineStore('auth', …)`            |
| Zod schema               | `xxxSchema`, type suy ra `XxxInput`                                                                       | `productSchema`                     |
| Component trong template | PascalCase                                                                                                | `<ProductTable />`                  |
| Props / emits            | camelCase cả script và template (`vue/attribute-hyphenation: never`, `vue/v-on-event-hyphenation: never`) | `:modelValue`, `@update:modelValue` |
| Route name               | `feature.action`                                                                                          | `products.list`, `products.edit`    |
| Route path               | chữ thường, nhiều từ nối `-` (URL, không phải tên file — giữ chuẩn web), số nhiều                         | `/products/:id/edit`, `/audit-logs` |
| i18n key                 | `feature.scope.key`, camelCase từng đoạn                                                                  | `products.form.titleCreate`         |
| Query key                | mảng bắt đầu bằng tên feature                                                                             | `['products', 'list', params]`      |
| Env                      | `VITE_` + UPPER_SNAKE                                                                                     | `VITE_API_BASE_URL`                 |

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../README.md).
