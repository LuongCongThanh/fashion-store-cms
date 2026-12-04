# Phân loại và chuyển customers

Type: task
Status: done
PR: #156
Blocked by: 11, 16

## Mục tiêu và owner

Customer list/detail/API/query/test hiện hữu.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Cây đích theo [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md): `modules/customers/` trong [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md). File `api/*.api.ts` gọi endpoint chưa có trong Contract chuyển thành `lib/<module>.pending-api.ts` (thêm hậu tố `.pending-api` vào `NEW_SUFFIX`); không tạo `lib/queries/` hay endpoint. `CustomerDetailView` và `CustomerOrderTable` import `orders` qua hai file public đó, không qua barrel.

Giữ permission/data lifecycle; không thêm anonymization/audit request giả khi thiếu API.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 13 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

Không lộ route/data do gate đổi; list/detail/error behavior tests/build pass; audit cần contract được ghi riêng.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — nới `Blocked by`

Người dùng đồng ý (01/12/2026): sau pilot 07, các issue 08–14 chạy song song theo track, mỗi PR vẫn được review riêng. Chỉ giữ phụ thuộc thật: 11 (customers dùng public entry của orders). Xem mục Delivery của [spec](../spec.md#delivery).

### 03/12/2026 — report

Người dùng yêu cầu làm tiếp cho xong feature sau issue 16 (03/12/2026).

- **Cấu trúc** (`git mv`, 14 file; `src/features` không còn file nào): `modules/customers/customers.routes.ts`, hai view ở gốc (+ spec), `lib/components/` 6 component, `lib/schemas/customerList.schema.ts`, `lib/types/customer.types.ts`, `lib/customers.pending-api.ts` (từ `api/Customers.api.ts`). Khớp [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md); không có `common/` (đồ thị import thật: mỗi component chỉ một màn hình).
- **Import orders:** `CustomerDetailView` dùng `@modules/orders/lib/orders.pending-api`, `CustomerOrderTable` dùng `@modules/orders/lib/types/order.types` (public entry, không qua barrel).
- **Lint:** `src/features/` không còn nên `FEATURES` trong `eslint.config.ts` đọc thư mục có kiểm `existsSync` (git không giữ thư mục rỗng). Bỏ 29 case và test hook `use*` của file nằm trong `src/features/` vì không còn file nào để rule đó áp dụng; module có case tương ứng. Thêm 2 case cho component `customers` (lấy type orders được, gọi `orders.pending-api` bị chặn). Alias `@features`, dòng ranh giới feature và config còn lại để issue 15 xoá.
- **Gate 1:** hai dòng Slice 13 vẫn `blocked-no-contract`; chỉ cập nhật call site và route trong [checklist operation](../api-contract-checklist.md). Route giữ `customer:read` (`PendingPermission`); không thêm anonymization hay audit giả.
- **Gate 2:** `architecture/README.md`, `navigation.md`, `conventions/module-structure.md`, `project-structure.md` (bảng thư mục `src/` thay `src/features` bằng `src/modules`, `src/integrations`).
- **Gate 3:** không có public entry riêng; lint chặn import từ ngoài vào `customers/lib/`.
- **Gate 4:** không áp dụng: customers chỉ có bộ lọc danh sách và trang chi tiết chỉ đọc.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (451 pass), `knip`, `build`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
