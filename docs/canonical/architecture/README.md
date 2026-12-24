# Kiến trúc CMS

> **Tài liệu chính thống**: phải tuân theo khi code.

[Quy ước](../conventions/README.md) hướng dẫn triển khai. [Điều hướng](navigation.md) liệt kê route và permission. Phần module và Session được đối chiếu với source ngày 17/12/2026.

## Tổng quan kiến trúc CMS

### Technology Stack

Stack và phiên bản thực tế nằm ở [package.json](../../../package.json), lockfile và cấu hình tương ứng; không dùng bảng dependency dự kiến để cài lại dự án. Các lựa chọn còn giá trị:

- Vue 3 + Vite + TypeScript; CMS là ứng dụng vận hành, không cần SEO/SSR.
- Nuxt UI + Tailwind dùng chung token; [DESIGN.md](../../../DESIGN.md) sở hữu thiết kế. Không thêm bộ UI song song.
- Vue Query giữ server state; Pinia giữ state chia sẻ có lifecycle riêng. Không sao chép response thành cache thứ hai.
- Axios giữ transport/refresh seam và `axios-mock-adapter` dùng trong test; giữ cách mock hiện tại trừ khi có yêu cầu cụ thể để đổi.
- `UChart` của Nuxt UI (`@tanstack/charts`) phục vụ biểu đồ; Tiptap phục vụ rich text. Chỉ thêm thư viện khi có consumer thực tế.
- Form hiện dùng vee-validate + Zod 4 `safeParse`, không cài adapter `@vee-validate/zod` dành cho Zod 3. Xem [form](#form-validation).
- Format ngày/tiền/số qua `Intl` và helper của repo; không thêm dayjs chỉ để format.

Các phương án scaffold và lý do của chúng được giữ ở [scaffold plan](../../supporting/archive/cms-initial-build/README.md).

### Recommended Project Structure

Source: `app/runtime.ts` dựng runtime; `app/router` ghép route; `layouts` dựng shell; `modules` sở hữu nghiệp vụ; `shared/api` là lõi gọi Backend (HTTP client, session, lỗi API, Generated API); endpoint và mapper nằm ở `lib/api/` của module sở hữu ([ADR 0005](../adr/0005-backend-code-in-owning-module.md)); `shared` chứa kỹ thuật/UI dùng chung; `i18n`, `testing`, `styles`, `pwa` là hạ tầng. Naming, alias và boundary được định nghĩa ở [cấu trúc và alias](../conventions/project-structure.md), [naming](../conventions/naming.md), [ranh giới module](../conventions/module-boundaries.md) và [khung module](../conventions/module-structure.md), thực thi bởi [ESLint](../../../eslint.config.ts). Quyết định ở [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md) (tên, vai trò), [ADR 0002](../adr/0002-state-runtime-and-session.md) (runtime), [ADR 0003](../adr/0003-backend-api-boundary.md) (ranh giới Backend), [ADR 0004](../adr/0004-module-lib-layout.md) (mỗi module một `lib/`), [ADR 0005](../adr/0005-backend-code-in-owning-module.md) (code gọi Backend ở module sở hữu) và [ADR 0006](../adr/0006-declarative-error-display.md) (hiển thị lỗi API). Lịch sử migration ở [spec 06](../../supporting/plan/tasks/done/06-cms-architecture-design/spec.md).

Có 12 module trong [`src/modules/`](../../../src/modules).

- Đã nối API Contract (endpoint typed qua ContractClient): `products` (`products.api.ts`, `salePrices.api.ts`), `categories`, `colors`, `sizes` (`categories.api.ts`, `colors.api.ts`, `sizes.api.ts`), `accounts` ([`accounts.api.ts`](../../../src/modules/accounts/lib/api/accounts.api.ts)), `vouchers` (`vouchers.api.ts`), `auth` (`auth.api.ts`, session), `customers` (`customers.api.ts`), riêng đơn theo Khách hàng của `orders` (`orders.api.ts`).
- Chưa có Contract, gọi qua `lib/api/<module>.pending-api.ts` và giữ `PendingPermission`: `orders`, `inventory`, `settings`, `dashboard` (widget `products` của dashboard dùng endpoint typed).
- Public entry (`MODULE_PUBLIC`): `auth` (`lib/composables/useAuth`, `lib/types/permission.types`; `lib/api/auth.api` chỉ cho `import type`, riêng `app/runtime.ts` được gọi `createAuthApi`), `categories`, `colors`, `sizes` (`lib/queries/use…Query`; endpoint `lib/api/<m>.api` chỉ cho `import type`), `products` (`lib/queries/useProductCountQuery`, cho `dashboard`), `orders` (`lib/api/orders.pending-api`, `lib/types/order.types`, cho `dashboard`; `lib/queries/useCustomerOrdersQuery`, `lib/api/orders.api` chỉ cho `import type`, cho `customers`; `lib/components/common/OrderStatusBadge.vue` cho view của `dashboard` và `customers`), `inventory` (`lib/api/inventory.pending-api`, `lib/types/inventory.types`, cho `dashboard`). Module khác không có public entry; chỉ router import `<module>.routes.ts`.

### API Layer

Endpoint và mapping nằm ở `lib/api/` của module sở hữu, lõi (client, session, lỗi API, Generated API) ở `shared/api/`; module chia query theo vai trò trong `lib/queries/` (`useXxxQuery.ts`, `useXxxMutations.ts`, `xxxKeys.ts`), không ép về một file duy nhất. View/composable điều phối; component dùng props/emits. Quy tắc chi tiết: [luồng dữ liệu](data-flow.md).

Query thuộc module theo [ADR 0003](../adr/0003-backend-api-boundary.md); vị trí endpoint theo [ADR 0005](../adr/0005-backend-code-in-owning-module.md). Public entry của module là allowlist `MODULE_PUBLIC` trong [ESLint](../../../eslint.config.ts), giải thích ở [ranh giới module](../conventions/module-boundaries.md#ranh-giới-module).

### Shared Modules

Shared không biết nghiệp vụ, chỉ tách khi có consumer dùng lại thật. Interface và consumer: [ranh giới module](../conventions/module-boundaries.md). Upload ảnh hiện thuộc products (xem [upload ảnh](#media-upload)); không còn feature `media` dùng chung.

### HTTP Client

HTTP client và refresh seam có một nguồn chuẩn tại [HTTP/Session](http-session.md) và [lỗi API](../conventions/api-errors.md), cùng [httpClient.ts](../../../src/shared/api/client/httpClient.ts). Client nhận Session/locale qua dependency do runtime nối; không singleton hoặc import ngược feature.

### API Contract — Swagger

[`npm run gen:api`](../../../scripts/GenApi.ts) đọc `OPENAPI_URL` và sinh [`src/shared/api/generated/api.generated.ts`](../../../src/shared/api/generated/api.generated.ts). Không sửa tay; không dùng path cũ `src/types/api.generated.ts` hoặc biến `API_SWAGGER_URL`.

Contract Version pin trong [cấu hình development](../../../.env.development). CI sinh lại và kiểm diff theo [workflow](../../../.github/workflows/ci.yml). CMS dùng [contract-bump workflow](../../../.github/workflows/contract-bump.yml) và [script](../../../scripts/contract-bump.sh) để theo dõi tag do Backend phát hành; quy tắc version thuộc [ADR 0002 của Backend](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/adr/0002-uri-versioned-api-contract.md). Generated types chỉ kiểm tĩnh, không kiểm JSON runtime; endpoint trong `lib/api/` kiểm kiểu caller qua ContractClient ([ADR 0003](../adr/0003-backend-api-boundary.md)).

### Architecture Principle

Ưu tiên trách nhiệm rõ, dependency có hướng và ít state trùng. Không thêm BaseCrudService, GenericRepository hoặc abstraction chỉ để đủ tầng. Chỉ tạo folder/file khi có nội dung và owner thực tế.

### Final Architecture

CMS dùng Vue/Vite và tích hợp với Backend qua API Contract. Nghĩa nghiệp vụ do Backend sở hữu trong [glossary Backend](https://github.com/LuongCongThanh/be-demo/blob/dev/GLOSSARY.md); tài liệu CMS chỉ mô tả kiến trúc và hành vi của CMS.

## Auth, permission và state

### Authentication

[`useAuth`](../../../src/modules/auth/lib/composables/useAuth.ts) điều phối đăng nhập, tài khoản/quyền, restore và logout. [`Session`](../../../src/shared/api/session/session.ts) giữ access token trong memory, refresh qua cookie do Backend sở hữu; không lưu token vào Web Storage. Runtime nối HTTP, Session (refresh qua endpoint auth), router và QueryClient. CMS không tự chặn theo loại tài khoản: HttpClient gửi `X-Client-Surface: backoffice` và Backend từ chối Tài khoản Khách hàng ngay ở `POST /auth/login` bằng lỗi đăng nhập chung (BR-AUTH-08).

Các request 401 đồng thời dùng chung một lần refresh. Khi xử lý các request này, refresh trả 401 dẫn tới Expired session. Lỗi mạng/5xx dẫn tới Connection loss và giữ phiên. Chi tiết: [HTTP/Session](http-session.md), [lỗi API](../conventions/api-errors.md); [quyết định auth](../../supporting/archive/auth-integration/decisions.md) giữ bối cảnh lịch sử. Cấu hình cookie/CSRF thực tế thuộc Backend, không được suy ra từ ví dụ CMS.

### RBAC

Internal account có Vai trò cố định (`ADMIN` hoặc `STAFF`). `useAuth().can()` kiểm tra `permissions` do `GET /me` trả về. Quyền gồm mã Generated API (`Permission` trong [`auth.api.ts`](../../../src/modules/auth/lib/api/auth.api.ts)) và quyền tạm cho feature chưa nối contract ([`permission.types.ts`](../../../src/modules/auth/lib/types/permission.types.ts)). Quyền tạm không tự được cấp.

Hệ thống chỉ có một Store; không có StoreScope, switchStore hoặc header `X-Store-Id`. Kiểm quyền phía CMS phục vụ UI; Backend sở hữu authorization. Không coi UI ẩn nút là bằng chứng Backend đã kiểm quyền.

### State Management

Owner state hiện hành ở [luồng dữ liệu](data-flow.md#ba-loại-dữ-liệu-ba-chỗ-ở), theo [ADR 0002](../adr/0002-state-runtime-and-session.md). Query key chứa input ảnh hưởng response, không chứa Store ID. Mutation invalidation thuộc query/API owner; UI state cục bộ không cần global store.

## Form và ảnh Sản phẩm

### Media Upload

Ảnh thuộc products. [`useProductImageMutations.ts`](../../../src/modules/products/lib/queries/useProductImageMutations.ts) gọi endpoint [`products.api.ts`](../../../src/modules/products/lib/api/products.api.ts) xin presign qua `/admin/products/:id/images/presign`, POST `fields` + file trực tiếp lên storage, rồi gắn `storageKey` bằng POST `/admin/products/:id/images`. Đây không còn là PUT + `/media/:id/complete` của scaffold.

Storage dùng XHR riêng ([`storageUpload.service.ts`](../../../src/modules/products/lib/services/storageUpload.service.ts)) để có byte progress và hủy, không gắn token/credentials của API. [`useProductImages.ts`](../../../src/modules/products/lib/composables/useProductImages.ts) sở hữu ảnh theo màu, validate JPEG/PNG/WebP và tối đa 5 MB, retry và điều phối mutation. Backend vẫn phải kiểm file. Media library/picker không tự trở thành tính năng đã triển khai.

### Form Validation

Form dùng vee-validate quản lý values/errors/dirty; Zod 4 `safeParse` kiểm input. Quyết định tương thích lịch sử: adapter `@vee-validate/zod@4.15.1` yêu cầu Zod 3 nên repo không cài; không thêm adapter/hạ Zod chỉ theo ví dụ cũ.

[`useHydrateForm`](../../../src/shared/composables/useHydrateForm.ts) chỉ hydrate khi pristine hoặc đổi route context/entity, không ghi đè dirty draft khi refetch. [`useUnsavedGuard`](../../../src/shared/composables/useUnsavedGuard.ts) xử lý rời route/đổi record. Lỗi field từ API qua helper theo [lỗi API](../conventions/api-errors.md) và [luồng dữ liệu](data-flow.md). Không đưa Store switching trở lại hydration.

HTML rich text cần được xử lý an toàn ở boundary render; việc package Tiptap tồn tại không chứng minh mọi HTML đã sanitize. Không coi DOMPurify là dependency đã cài khi package.json không khai báo.

## Môi trường, scripts và xác minh

### Testing

Test seam, render/runtime overrides và mock boundary ở [runtime kiểm thử](../testing/runtime.md). [`ci.yml`](../../../.github/workflows/ci.yml) hiện có lint/format, `docs:check`, kiểm tra commit message, typecheck, coverage, OpenAPI diff, build, Playwright E2E và knip report-only; [`ui-quality.yml`](../../../.github/workflows/ui-quality.yml) báo cáo ảnh chuẩn, axe và ngân sách JS mà không chặn merge. Báo cáo cũ “hoãn E2E” chỉ mô tả phiên đó, không mô tả CI hiện tại. Đọc script/test thực tế trước khi chọn gate.

### Environment

[`.env.example`](../../../.env.example) là nguồn mẫu: `VITE_API_BASE_URL=/api/v1` đi qua proxy; `OPENAPI_URL` chỉ dành cho generator. Chỉ biến `VITE_` được expose ra browser; không đặt secret Backend vào frontend env. Không sao chép tag hoặc địa chỉ môi trường từ tài liệu lịch sử.

### Development Commands

Dùng scripts của [package.json](../../../package.json): `npm run dev`, `build`, `preview`, `lint`, `format:check`, `typecheck`, `test`, `test:coverage`, `test:e2e`, `test:quality`, `docs:check`, `gen:api`, `knip`, `analyze`. Toolchain theo `.nvmrc` và lockfile; không scaffold lại repo đã có source.

## Trạng thái tài liệu và tích hợp

Route/permission hiện tại ở [navigation-flow](navigation.md). Cấu trúc source theo ADR 0001–0005 và [quy ước](../conventions/README.md). Bối cảnh (tài liệu bổ trợ): phân loại feature theo API ở [restructure plan](../../supporting/archive/initiatives/api-restructure/map.md), thiết kế migration đã làm xong ở [task 06](../../supporting/plan/tasks/done/06-cms-architecture-design/guide.md).

- `useListState` sở hữu URL state; Session xoá cache khi logout. Không có StoreScope hoặc Store ID trong query key.
- Backend và Generated API đã tồn tại; mức độ nối API phải kiểm từng feature. Không dùng hợp đồng tạm từ prototype thay Contract Version đã pin.
- Form/hydration và upload hiện hành được giải thích tại [Form và ảnh Sản phẩm](README.md), không dùng `/media` scaffold.
- [CI](../../../.github/workflows/ci.yml) hiện có E2E. Báo cáo hoãn E2E trong lịch sử chỉ mô tả lần thực hiện đó; HTTP mock không chứng minh tích hợp Backend.
