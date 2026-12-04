# Phân loại và chuyển orders theo contract hiện có

Type: task
Status: done
PR: #153
Blocked by: 07, 16

## Mục tiêu và owner

Orders UI/api/query/types/permission gate/tests hiện có.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Cây đích theo [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md): `modules/orders/` trong [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md). File `api/*.api.ts` gọi endpoint chưa có trong Contract chuyển thành `lib/<module>.pending-api.ts` (thêm hậu tố `.pending-api` vào `NEW_SUFFIX`); không tạo `lib/queries/` hay endpoint. Xoá barrel `UseOrders.ts`; allowlist `orders/lib/orders.pending-api.ts` và `orders/lib/types/order.types.ts` cho `customers`.

Xác minh operation đã release; migrate source hiện hữu và giữ pending gating khi API chưa có. Business state/actions theo Backend; không dựng lại state machine hoặc refund flow mới.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 11 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

allowedActions theo contract nếu có; không guess DTO; pending không bị enable; old behavior/UI/URL, tests/build giữ; follow-up feature spec riêng.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — nới `Blocked by`

Người dùng đồng ý (01/12/2026): sau pilot 07, các issue 08–14 chạy song song theo track, mỗi PR vẫn được review riêng. Chỉ giữ phụ thuộc thật: 07 (mẫu module). Xem mục Delivery của [spec](../spec.md#delivery).

### 03/12/2026 — report

Người dùng yêu cầu làm tiếp cho xong feature sau issue 16 (03/12/2026).

- **Cấu trúc** (`git mv`, 18 file; `src/features/orders` không còn): `modules/orders/orders.routes.ts` (view import qua `@modules/orders/…`), hai view ở gốc (+ spec), `lib/components/` 8 component, `lib/components/common/OrderStatusBadge.vue`, `PaymentStatusBadge.vue`, `lib/schemas/orderList.schema.ts`, `lib/types/order.types.ts`, `lib/orders.pending-api.ts` (từ `api/Orders.api.ts`). Khớp [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md).
- **`common/`** kiểm bằng đồ thị import thật: hai badge tới được từ cả `OrderListView` (qua `OrderTable`) và `OrderDetailView`; 8 component còn lại chỉ một màn hình. `OrderTable.vue` đổi import tương đối tới hai badge sang alias.
- **Barrel `UseOrders.ts` xoá.** `customers` (còn ở `features/`) import thẳng `@modules/orders/lib/orders.pending-api` và `@modules/orders/lib/types/order.types`, hai public entry đã có trong `MODULE_PUBLIC` từ issue 16.
- **Lint:** thêm dòng `modules/<m>/lib/*.pending-api` (được dùng `client/httpClient` như endpoint cũ ở `features/*/api/`, vẫn cấm Generated API và `session/`); component cấm import `*.pending-api`. Case cũ dùng `features/orders` làm ví dụ chuyển sang `features/customers` (feature chuyển cuối); thêm 11 case cho `*.pending-api` và import từ `customers` vào `orders`.
- **Gate 1:** hai dòng Slice 11 vẫn `blocked-no-contract` (Contract `openapi-v0.9.0` không có `/orders`); chỉ cập nhật call site và route trong [checklist operation](../api-contract-checklist.md). Route giữ `order:read` (`PendingPermission`), không thêm DTO đoán.
- **Gate 2:** `architecture/README.md`, `navigation.md`, `conventions/module-structure.md`, `module-boundaries.md` (quy tắc `*.pending-api`), `project-structure.md`.
- **Gate 3:** public entry `lib/orders.pending-api`, `lib/types/order.types` ghi ở `architecture/README.md` và `module-structure.md`; lint chặn import khác vào `orders/lib/` (case `CustomerDetailView` → `lib/components/OrderTable.vue` bị chặn).
- **Gate 4:** không áp dụng: orders không có form sửa dữ liệu (chỉ bộ lọc danh sách và trang chi tiết chỉ đọc).
- **Lệnh:** `npm run lint`, `typecheck`, `test` (477 pass), `knip`, `build`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
