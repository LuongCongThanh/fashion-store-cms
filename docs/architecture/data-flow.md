# Luồng dữ liệu và trách nhiệm code

## Các tầng trong một module

```text
            ┌──────────────────── modules/<module> ─────────────────────┐
 Route ──►  <Entity>ListView.vue   container: lấy data, điều phối, KHÔNG markup phức tạp
              │  props ▼  ▲ emits
            lib/components/        presentational: chỉ props in / emits out, KHÔNG gọi API
              │
            [lib/composables/]     logic màn hình: form, filter, quyền — tuỳ chọn
              │
            lib/queries/           server state: Vue Query composable, query key, invalidate
            [lib/<module>.pending-api.ts]  endpoint chưa có trong API Contract (gating)
            └──┼───────────────────────────────────────────────────────┘
               ▼
            integrations/backend/endpoints  (+ mappers/)  ──►  shared/api/client  ──►  BE
```

| Tầng                               | Được làm                                                                                                                                       | Không được làm                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| View ở gốc module (container)      | Gọi composable của `lib/queries/` và `lib/composables/`; truyền **model** xuống component qua props; xử lý emits; [Loading/Empty/Error](../conventions/api-errors.md) | Gọi `useHttpClient()`; map DTO; chứa logic validate                          |
| `lib/components/` (presentational) | Render theo props, emit sự kiện, state UI cục bộ (mở/đóng, hover); `import type` model từ endpoint                                              | Import `lib/queries/`, `lib/stores/`, `lib/composables/`; gọi router; biết DTO |
| `lib/composables/`                 | Ghép schema + mutation + `applyApiErrorToForm`; tính toán dẫn xuất                                                                             | Render; giữ bản sao dữ liệu server                                           |
| `lib/queries/`                     | Query key, `useXxxQuery` / `useXxxMutations`, invalidate; gọi endpoint của `integrations/backend`                                              | Toast thành công, điều hướng, UI; gọi `httpClient` trực tiếp                 |
| `lib/<module>.pending-api.ts`      | Gọi endpoint chưa có trong API Contract qua `httpClient`; route giữ `PendingPermission`                                                        | Dùng Generated API; được component import                                    |
| `integrations/backend/endpoints/`  | Request typed theo API Contract (ContractClient), export model trả về                                                                          | Biết module, UI                                                              |
| `integrations/backend/mappers/`    | `toModel(dto)`, `toPayload(input)` — thuần, có test                                                                                            | Gọi HTTP, phụ thuộc Vue                                                      |
| `lib/types/`, `lib/schemas/`       | Type nội bộ nhiều consumer; Zod cho **input** form và list params                                                                              | Re-export DTO; kiểu server trả về                                            |

## Ba loại dữ liệu, ba chỗ ở

| Loại                    | Ở đâu                                    | Ví dụ                                          | Quy tắc                                                                        |
| ----------------------- | ---------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------ |
| Server state            | Vue Query cache (qua `lib/queries/`)     | danh sách sản phẩm, đơn hàng                   | **Không** copy vào Pinia/`ref`; đọc qua query, đổi qua mutation + invalidate   |
| Client state dùng chung | Pinia trong `lib/stores/` của module     | thông tin tài khoản/quyền                      | Chỉ module sở hữu đọc/ghi; module khác qua public entry                        |
| UI / form state         | `ref` trong component hoặc composable    | bản nháp form, dialog mở, filter (đồng bộ URL) | Form làm việc trên **bản nháp** (`XxxInput` từ schema), submit mới `toPayload` |

## DTO không đi ra khỏi `integrations/backend`

- Kiểu `components['schemas'][...]` từ `api.generated.ts` **chỉ** được import trong `shared/api/**` và `integrations/backend/**` ([ADR 0003](../adr/0003-backend-api-boundary.md), [ADR 0005](../adr/0005-backend-code-in-owning-module.md); ESLint [§E](../conventions/module-boundaries.md), `noGenerated`). Module dùng type mà endpoint export.
- Khi DTO trùng Model: **không tạo mapper**; endpoint export model là kiểu lấy từ Contract, BE đổi field là typecheck báo lỗi ngay ở endpoint.
- Khi lệch (đổi tên, `Date`, tiền chuỗi → `number`…): tạo `integrations/backend/mappers/<entity>.mapper.ts` + test; BE đổi tiếp chỉ sửa mapper, view/component không đổi.

## Đọc implementation thực tế

Không dùng lại DTO hoặc endpoint giả của scaffold. Các ví dụ đã có owner trong source:

- [products.api.ts](../../src/integrations/backend/endpoints/products.api.ts): endpoint typed theo API Contract (ContractClient), model trả về.
- [Product mapper](../../src/integrations/backend/mappers/product.mapper.ts): chuyển dữ liệu theo API Contract đã pin.
- [useProductsQuery.ts](../../src/modules/products/lib/queries/useProductsQuery.ts) và [productKeys.ts](../../src/modules/products/lib/queries/productKeys.ts): query, key, cache của module.
- [ProductListView.vue](../../src/modules/products/ProductListView.vue): container nối query, list state và component.
- [httpClient.ts](../../src/shared/api/client/httpClient.ts): transport được runtime inject, không singleton.

Khi viết mới, lấy operation/type thực tế từ Generated API và dùng alias theo [import boundary](../conventions/module-boundaries.md); không sao chép import `../` trái rule của repo. Form làm việc trên draft, không sửa trực tiếp query result.

## Áp dụng SOLID

Áp dụng ở mức **module** (file, composable, adapter), không ép thành class/interface cho mọi thứ. Một seam chỉ tạo khi có ≥ 2 adapter thật (VD: HttpClient thật + adapter test).

| Nguyên lý                     | Áp dụng trong CMS                                                                                                                                                                                                                                                                                                     | Ở đâu                                                                                                          |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **S** — Single Responsibility | Mỗi tầng một lý do để đổi: hiển thị (component), điều phối (view), logic màn hình (composable), server state (api), hình dạng dữ liệu (mapper), vận chuyển HTTP (HttpClient). Tầng tuỳ chọn (composable, mapper) chỉ tạo khi có trách nhiệm thật                                                                      | [§T.1](#các-tầng-trong-một-module), [§O.3](../conventions/api-errors.md)                                                     |
| **O** — Open/Closed           | Mở rộng bằng **khai báo**, không sửa lõi: thêm route → tự vào sidebar/command palette/phím tắt qua `meta`; thêm mã lỗi → thêm key `errors.*`; thêm cột bảng → mảng `columns` truyền vào `DataTable`; thêm trạng thái → thêm dòng trong map màu                                                                        | [§S.1](app-capabilities.md), [§O.2](../conventions/api-errors.md), [§L.4](../conventions/ui-components.md), [DataTable](app-capabilities.md) |
| **L** — Liskov Substitution   | Mọi adapter tại một seam phải giữ đúng hợp đồng của interface: `HttpClient` test (adapter mock) vẫn ném `ApiError`, vẫn trả `data`; Session dựng với `initial` trong test vẫn phát `authFailure` khi refresh thất bại. Component bọc Nuxt UI (VD `DataTable`) nhận/emit đúng như component gốc, không đổi nghĩa props | [§M](http-session.md), [§I](../testing/runtime.md)                                                                        |
| **I** — Interface Segregation | Interface nhỏ theo nhu cầu caller: HttpClient chỉ thấy `Session` (token, refresh) — không thấy `login`, `user`; props component chỉ nhận Model cần hiển thị, không nhận cả object query                                                                                                                               | [§M](http-session.md), [§Q.3](../conventions/module-boundaries.md)                                                            |
| **D** — Dependency Inversion  | Tầng thấp không biết tầng cao: `HttpClient` phụ thuộc hàm (`getAccessToken`, `getLocale`…), không import feature; feature phụ thuộc interface `HttpClient`, không phụ thuộc axios; mọi thứ được nối ở **một** nơi — `createAppRuntime()` trong `app/runtime.ts` (composition root, D37)                               | [§A](../conventions/project-structure.md) (chiều phụ thuộc), [§M.2](http-session.md)                                          |

**Không làm (tránh over-engineering):**

- Không tạo `IProductRepository` + class `ProductRepository` — endpoint `products.api.ts` đã là seam; test đi qua HTTP ([§I](../testing/runtime.md)).
- Không DI container (inversify…) — `provide/inject` của Vue + composition root là đủ.
- Không base class cho component/store; tái sử dụng bằng composable và composition.
- Không tách interface khi chỉ có một adapter và không có test cần thay thế.
- Không tạo module chuyển tiếp: mapper identity, composable chỉ gọi lại mutation, file interceptor 3 dòng.

**Kiểm soát:** ESLint ([§E](../conventions/module-boundaries.md)) chặn `components/` import `api/`/`stores/`/`composables/` và chặn DTO ngoài `api/`; checklist PR thêm mục "Không có DTO ngoài `api/`, component không gọi API".

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../README.md).
