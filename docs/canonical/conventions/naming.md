# Quy tắc đặt tên

## Tên trong `src/`

Theo [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md); áp cho mọi thư mục trong `NEW_ROOTS` của [`eslint.config.ts`](../../../eslint.config.ts) (toàn bộ `src/` trừ `assets/`). Cách xếp file trong module: [ADR 0004](../adr/0004-module-lib-layout.md), [tổ chức một module](module-structure.md).

| Loại                    | Quy tắc                                                                                                       | Ví dụ                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Thư mục                 | kebab-case; module số nhiều (trừ danh từ không đếm được: `auth`, `dashboard`, `inventory`)                    | `modules/products/`, `lib/`, `components/common/`          |
| Component, view, layout | PascalCase `.vue`, ≥ 2 từ; view có hậu tố `View`, layout có hậu tố `Layout`                                   | `ProductTable.vue`, `ProductEditView.vue`, `AuthLayout.vue` |
| Composable              | `use` + PascalCase; file trong `composables/` bắt buộc dạng này                                               | `useProductEditor.ts`                                      |
| Query                   | `useXxxQuery.ts`, `useXxxMutations.ts`, `xxxKeys.ts` trong `lib/queries/`                                     | `useProductsQuery.ts`, `productKeys.ts`                    |
| Module TypeScript       | camelCase, hậu tố vai trò viết thường theo `NEW_SUFFIX` (`.api`, `.pending-api`, `.mapper`, `.routes`, `.store`, `.schema`, `.types`, `.config`, `.factory`, `.generated`, `.service`, `.constants`, `.d`) | `httpClient.ts`, `product.schema.ts`, `orders.pending-api.ts` |
| Route của module        | `<module>.routes.ts`, đúng tên thư mục module                                                                 | `products.routes.ts`, `accounts.routes.ts`                 |
| Test                    | Tên source + `.spec.ts` (test của component giữ PascalCase)                                                   | `useAuth.spec.ts`, `ProductListView.spec.ts`               |
| Test factory            | `testing/factories/<entity>.factory.ts`, camelCase                                                            | `user.factory.ts`                                          |

Ngoại lệ (giữ tên do tool quy định): `main.ts`, `env.d.ts`, `App.vue`, `locales/*.json`. Khi đổi tên chỉ khác hoa/thường phải dùng `git mv` (qua tên tạm nếu cần): macOS/Windows không phân biệt hoa/thường nên git không nhận đổi tên.

## Ngoài cây source

| Loại                                    | Quy tắc                                                                    | Ví dụ                                                                                            |
| --------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Asset tĩnh (`src/assets/`, `public/`)   | PascalCase (trừ `favicon.svg`, `robots.txt` do trình duyệt/bot yêu cầu)    | `Logo.svg`, `EmptyBox.svg`                                                                       |
| `e2e/`, `scripts/`                      | PascalCase, thư mục một từ thường hoặc PascalCase                          | `Smoke.spec.ts`, `GenApi.ts`                                                                     |
| File do tool quy định                   | Giữ nguyên tên tool yêu cầu                                                | `package.json`, `vite.config.ts`, `.github/ISSUE_TEMPLATE/bug_report.md`, `pwa-assets.config.ts` |

File đồng bộ từ workspace (`scripts/git-policy.mjs`, `scripts/git-policy.test.mjs`, `scripts/check-pr-body.sh`, `commitlint.config.mjs`, `.husky/*`) giữ tên của bản gốc, vì ba repo dùng chung một bản (`docs/agents/git-flow.md`).

## Trong code

| Loại                     | Quy tắc                                                                                                   | Ví dụ                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Biến, hàm                | camelCase                                                                                                 | `fetchProducts`, `isLoading`        |
| Boolean                  | tiền tố `is/has/can/should`                                                                               | `canEdit`                           |
| Hằng số module           | UPPER_SNAKE_CASE                                                                                          | `DEFAULT_PAGE_SIZE`                 |
| Type / interface         | PascalCase, không tiền tố `I`                                                                             | `Product`, `ProductListQuery`       |
| Enum-like                | `as const` object + union type, không dùng `enum`                                                         | `OrderStatus`                       |
| Composable export        | `useXxx`                                                                                                  | `export function useAuth()`         |
| Pinia store              | `useXxxStore`, id = tên module                                                                            | `defineStore('auth', …)`            |
| Zod schema               | `xxxSchema`, type suy ra `XxxInput`                                                                       | `productSchema`                     |
| Component trong template | PascalCase                                                                                                | `<ProductTable />`                  |
| Props / emits            | camelCase cả script và template (`vue/attribute-hyphenation: never`, `vue/v-on-event-hyphenation: never`) | `:modelValue`, `@update:modelValue` |
| Route name               | `module.action`                                                                                           | `products.list`, `products.edit`    |
| Route path               | chữ thường, nhiều từ nối `-` (URL, không phải tên file — giữ chuẩn web), số nhiều                         | `/products/:id/edit`, `/audit-logs` |
| i18n key                 | `module.scope.key`, camelCase từng đoạn                                                                   | `products.form.titleCreate`         |
| Query key                | mảng bắt đầu bằng tên module                                                                              | `['products', 'list', params]`      |
| Env                      | `VITE_` + UPPER_SNAKE                                                                                     | `VITE_API_BASE_URL`                 |

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../../README.md).
