# 16-customers-view-and-lock: Plan

Spec: [16-customers-view-and-lock-spec.md](16-customers-view-and-lock-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC05 | Contract bump, `customers.api.ts`, `customer.mapper.ts`, `useCustomersQuery.ts`, list view + components, routes | `customers.api.spec.ts`, `customer.mapper.spec.ts`, `CustomerListView.spec.ts` | TC-CUS-001 | — |
| S2 | AC03, AC04, AC05, AC06 | `orders.api.ts`, `useCustomerOrdersQuery.ts`, detail view + components, `CustomerLockDialog.vue`, `customerLock.schema.ts` | `orders.api.spec.ts`, `CustomerDetailView.spec.ts`, `CustomerLockDialog.spec.ts`, `customerLock.schema.spec.ts` | TC-CUS-002, TC-CUS-003 | S1 |

## 1. Changes per AC

Paths dưới `src/modules/customers/` viết tắt `c/`; `src/modules/orders/` là `o/`; `src/modules/products/` là `p/`.

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `.env.development`, `.env.example`, `delivery.config.json`, `src/shared/api/generated/api.generated.ts`, `src/modules/products/lib/api/products.api.ts`, `src/modules/products/lib/api/product.mapper.ts`, `src/modules/products/lib/components/ProductPreview.vue`, `src/modules/products/lib/composables/useProductEditor.ts`, `src/modules/customers/lib/api/customers.api.ts` (new), `src/modules/customers/lib/api/customer.mapper.ts` (new), `src/modules/customers/lib/queries/useCustomersQuery.ts` (new); xoá `c/lib/api/customers.pending-api.ts`, `c/lib/types/customer.types.ts` | Pin `openapi-v0.22.0` + `gen:api`; nới `weightGrams`, `colorId` nullable ở model products (Q10); endpoint customers qua ContractClient | — | — |
| AC02 | `src/modules/customers/lib/schemas/customerList.schema.ts`, `src/modules/customers/CustomerListView.vue`, `src/modules/customers/lib/components/CustomerFilters.vue`, `src/modules/customers/lib/components/CustomerTable.vue`, `src/modules/customers/lib/components/CustomerStatusBadge.vue` (new) | URL `search`, `status`, `page`, `pageSize` → query `q`, `status`, `page`, `limit`; bỏ sort, cột chi tiêu (Q7) | `customers.status.*`, `customers.searchPlaceholder`, `customers.createdAt` | DataTable sẵn có |
| AC03 | `src/modules/customers/CustomerDetailView.vue`, `src/modules/customers/lib/components/CustomerProfile.vue`, `src/modules/customers/lib/components/CustomerOrderTable.vue`, `c/lib/components/CustomerLastDisablement.vue` (new, D2), `c/lib/schemas/customerOrderList.schema.ts` (new, D2), `src/modules/orders/lib/api/orders.api.ts` (new), `src/modules/orders/lib/queries/useCustomerOrdersQuery.ts` (new), `eslint.config.ts`; xoá `c/lib/components/CustomerAddressList.vue`, `c/lib/components/CustomerActivity.vue` | Detail theo archetype, không tab; đơn qua query public của `orders` (Q4); mã đơn là chữ (Q8) | `customers.signIn*`, `customers.lastDisablement*`, `customers.orders*`, `errorContext.orders.byCustomer` | ErrorState chi tiết; bảng đơn loading/empty/error riêng |
| AC04 | `src/modules/customers/lib/components/CustomerLockDialog.vue` (new), `src/modules/customers/lib/schemas/customerLock.schema.ts` (new), `src/modules/customers/lib/composables/useCustomerAccountActions.ts` (new, deviation D1) | Nút theo `status` (Q5); mutation khai báo lỗi (ADR 0006): `400` → field `reason`, `409` → toast + làm mới chi tiết | `customers.lock*`, `customers.unlock*`, `errorContext.customers.{lock,unlock}` | Nút `loading` |
| AC05 | `src/modules/customers/customers.routes.ts`, `e2e/MockApi.ts` | Route `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW`, nút `…_MANAGE`; MockApi cấp hai quyền cho ADMIN và STAFF (Q6) | — | — |
| AC06 | `e2e/Customers.spec.ts` (new) + spec files ở mục 2 | Test theo mục 2 | — | — |

Docs: `docs/canonical/testing/traceability.md`, `docs/canonical/architecture/navigation.md`, `docs/canonical/architecture/README.md`, `docs/canonical/conventions/module-structure.md`; từ review (D2): `DESIGN.md` (map màu Tài khoản), `docs/canonical/architecture/data-flow.md`, `docs/canonical/conventions/module-boundaries.md`, `docs/canonical/adr/0005-backend-code-in-owning-module.md`; locale `src/i18n/locales/vi.json`, `src/i18n/locales/en.json`.

**Blast radius nâng Contract** (v0.14.1 → v0.22.0): typecheck chỉ vỡ `p/lib/api/product.mapper.ts` (2 lỗi: `ImageResponseDto.colorId`, `ProductDetailResponseDto.weightGrams` nullable). Gỡ `/cart*` (CMS không dùng); đổi `admin/inventory/*` (CMS chưa gọi). Không màn hình nào đổi hành vi.

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `api.generated.ts` | Sinh từ Contract (Q2) | `gen:api`, không sửa tay | Mọi `lib/api/*.api.ts` |
| `e2e/MockApi.ts` | `/me` giả phải cấp quyền thật | Chỉ thêm 3 quyền mỗi Vai trò (2 quyền Khách hàng, `OPERATIONS_ORDER_VIEW`) | Mọi E2E |
| locale `vi/en.json` | Chuỗi mới | Chỉ thêm khoá `customers.*`, `errorContext.customers.*` | Toàn app |
| `traceability.md` | Contract Version, dòng của ticket | Không đổi dòng khác | — |
| `eslint.config.ts` | `customers` cần query public của `orders` | Thêm 1 public entry | `npm run lint` |

## 2. Tests per AC

Test design: `.delivery/16-customers-view-and-lock/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `customers.api.spec.ts`: list gửi `limit`, trả `pageSize`; disable gửi `{ reason }`; enable không body; `customer.mapper.spec.ts`: `fullName`/`phone` null | TC-CUS-001: danh sách từ `/admin/customers` | — | `GET /admin/customers` |
| AC02 | `CustomerListView.spec.ts`: query từ URL; gõ tìm đặt `q` về trang 1; chọn trạng thái gửi `status` | TC-CUS-001: tìm, lọc đổi URL và query | — | lọc `DISABLED` |
| AC03 | `customer.mapper.spec.ts`: bảng cách đăng nhập; `orders.api.spec.ts`: gửi `customerId`; `CustomerDetailView.spec.ts`: đủ field, lần khoá gần nhất, không địa chỉ/hoạt động/form sửa, thiếu quyền đơn thì không gọi | TC-CUS-002: chi tiết và đơn | — | `GET /admin/customers/{id}` |
| AC04 | `customerLock.schema.spec.ts`: lý do 0/khoảng trắng/1/500/501; `CustomerLockDialog.spec.ts`: lý do rỗng không gửi; `CustomerDetailView.spec.ts`: nút theo PENDING/ACTIVE/DISABLED/khác, khoá gửi lý do đã trim, `409` toast và tải lại | TC-CUS-003: khoá với lý do → Vô hiệu hoá | — | khoá rồi mở khoá |
| AC05 | `CustomerDetailView.spec.ts`: không `…_MANAGE` thì không nút | TC-CUS-002: STAFF mở danh sách, chi tiết | — | — |
| AC06 | `customerLock.schema.spec.ts`, `CustomerListView.spec.ts`, `CustomerDetailView.spec.ts` | TC-CUS-001, TC-CUS-002, TC-CUS-003 | — | — |

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC02–AC04 | Danh sách, chi tiết, khoá/mở khoá | Khách hàng Chờ kích hoạt | seed: `POST /auth/register` `t16-…@example.test` | browser check |
| AC04 | Đăng nhập storefront sau khi khoá | Khách hàng Hoạt động | external: cần Mailpit | chờ Mailpit (Q11) |

## 4. Shared-environment writes (approved at G1)

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| W1 | `POST /auth/register` | không đăng nhập | `t16-…@example.test` | có (ở lại DB local) |
| W2 | `POST /admin/customers/{id}/disable` | Admin bootstrap | Khách hàng W1 | không |
| W3 | `POST /admin/customers/{id}/enable` | Admin bootstrap | Khách hàng W1 | không |

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/16-customers-view-and-lock/evidence-map.json`: TC-CUS-001 → AC01, AC02; TC-CUS-002 → AC03, AC05; TC-CUS-003 → AC04, AC06.
