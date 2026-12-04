# Phân loại và chuyển inventory theo contract hiện có

Type: task
Status: done
PR: #154
Blocked by: 07, 16

## Mục tiêu và owner

Inventory list/movements/adjustment/query/schema và permission gates.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Cây đích theo [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md): `modules/inventory/` trong [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md). File `api/*.api.ts` gọi endpoint chưa có trong Contract chuyển thành `lib/<module>.pending-api.ts` (thêm hậu tố `.pending-api` vào `NEW_SUFFIX`); không tạo `lib/queries/` hay endpoint.

Phân Stock/Reservation/AwaitingDispatch/StockCount theo contract; migrate source hiện hữu, không tự thêm Kiểm kê hoặc tính authoritative từ frontend.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 12 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

Pending gating giữ; typed operations chỉ API release; form/URL/error tests và build pass; gap business theo ticket riêng.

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

- **Cấu trúc** (`git mv`, 14 file; `src/features/inventory` không còn): `modules/inventory/inventory.routes.ts`, hai view ở gốc (+ spec), `lib/components/` 6 component, `lib/schemas/inventory.schema.ts`, `lib/types/inventory.types.ts`, `lib/inventory.pending-api.ts` (từ `api/Inventory.api.ts`). Khớp [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md).
- **`common/`:** không có; đồ thị import thật cho thấy mỗi component chỉ một màn hình dùng (`StockStatusBadge` chỉ qua `InventoryTable` của `InventoryListView`).
- **Gate 1:** ba dòng Slice 12 vẫn `blocked-no-contract` (Contract `openapi-v0.9.0` không có `/inventory`; `POST /admin/inventory/{variantId}/adjust` do cms#07/04 nối); chỉ cập nhật call site và route trong [checklist operation](../api-contract-checklist.md). Route giữ `inventory:read`/`inventory:write` (`PendingPermission`). Không tính Stock/Reservation từ frontend, không thêm Kiểm kê.
- **Gate 2:** `architecture/README.md`, `navigation.md`, `conventions/module-structure.md`.
- **Gate 3:** không có public entry (không module nào dùng inventory); lint chặn mọi import từ ngoài vào `inventory/lib/`.
- **Gate 4:** `InventoryListView.spec.ts` "keeps an unsaved stock adjustment when a background refresh returns changed stock" (mới): mở hộp điều chỉnh, nhập số lượng và lý do, danh sách refetch với tồn kho mới; bản nháp giữ nguyên.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (478 pass), `knip`, `build`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
