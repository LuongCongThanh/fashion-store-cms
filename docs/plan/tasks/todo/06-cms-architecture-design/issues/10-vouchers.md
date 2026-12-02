# Chuyển vouchers

Type: task
Status: done
Blocked by: 07

Work Item: `P0-VCH-CMS-10` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Đưa vào Phase 0 ngày 2026-12-01 vì API đã có trong `openapi-v0.7.1`.

## Mục tiêu và owner

Voucher list/editor, endpoint/query/schema/model/test.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Giữ mã/validation/edit restrictions/mapping và mutation invalidation; không trộn với sale-prices products.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 10 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

Typecheck/lint/build, test và flow affected pass; API payload và UI baseline giữ.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — nới `Blocked by`

Người dùng đồng ý (01/12/2026): sau pilot 07, các issue 08–14 chạy song song theo track, mỗi PR vẫn được review riêng. Chỉ giữ phụ thuộc thật: 07 (mẫu module). Xem mục Delivery của [spec](../spec.md#delivery).

### 02/12/2026 — report

Theo mẫu của pilot 07.

- **Cấu trúc** (`git mv`, đổi hoa thường qua tên tạm; `src/features/vouchers` không còn): `modules/vouchers/vouchers.routes.ts`, ba view ở gốc (+ `VoucherEditView.spec.ts` mới), `components/VoucherFilters.vue`, `VoucherForm.vue`, `VoucherStatusBadge.vue`, `VoucherTable.vue`, `composables/useVoucherEditor.ts`, `schemas/voucher.schema.ts`, `queries/useVouchers.ts`. Integration: `endpoints/vouchers.api.ts` (`createVouchersApi`, `useVouchersApi`, model `Voucher`, `VoucherType`/`VoucherStatus` từ contract, `VoucherListQuery`, kiểu body), `mappers/voucher.mapper.ts`.
- **Lệch inventory (cùng lý do 05c/07):** model ở endpoint, không có `modules/vouchers/types/`. Không module nào dùng vouchers nên không có public entry.
- **Coverage API (gate 1):** 5 dòng Slice 10 `typed`. `useSaveVoucherMutation` bỏ `as`: sửa khi có id, tạo khi body có `code` (thu hẹp kiểu bằng `'code' in body`); không có cả hai là lỗi lập trình, ném lỗi trước khi gửi. `endpoints/vouchers.api.spec.ts` (mới).
- **Giữ nguyên:** mã in hoa, validation, giới hạn sửa Voucher đã dùng (editor gửi body rút gọn), invalidation (xoá bỏ cache chi tiết rồi làm mới danh sách); không trộn với giá khuyến mãi của products.
- **Docs (gate 2):** `architecture/README.md`, `navigation.md`, `conventions/feature-structure.md`.
- **Public entry (gate 3):** không áp dụng (không consumer ngoài router).
- **Draft dirty (gate 4):** `VoucherEditView.spec.ts` "preserves unsaved edits when a background refresh returns changed server data" (giá trị giảm đang sửa giữ nguyên sau refetch).
- **Lệnh:** `npm run lint`, `typecheck`, `test` (58 file, 457 test), `build`, `knip`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
