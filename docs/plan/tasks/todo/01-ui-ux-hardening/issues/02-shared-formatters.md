# 02 — Formatter tiền / số / ngày dùng chung

Status: ready-for-agent
Blocked by: —

Work Item: `P0-FND-CMS-UI02` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

Formatter dùng chung nằm ở `src/shared/formatting/format.ts` (cms#06/04c đã chuyển từ `shared/lib/format/`; `dateTimeLocal.ts` cùng thư mục). File đã có `formatMoney`, `formatNumber`, `formatDateTime` và `useFormat()`; đối chiếu và bổ sung cho đủ:

- `formatMoney(value)` → `1.890.000 ₫` (vi) / `₫1,890,000` (en), theo locale hiện tại.
- `formatNumber`.
- `formatDateTime` (`Intl.DateTimeFormat`).
- `useFormat()` giữ trong `format.ts` (thư mục `formatting/` là tầng đáy, không import `shared/components` hay `shared/composables`).

Thay toàn bộ `toLocaleString()` trần và số thô ở: `StatCard`, `OrderSummary`, `ProductDetailView`, `RecentOrders`, `TopProducts`, `LowStockList`, `OrderTimeline` (thêm `<time datetime>`), cột giá của `ProductTable` (căn phải). Sửa plural "1 results" trong `DataTablePagination`.

Nguồn: break-ui #1, #4, #5, #6, #10.

Test: `src/shared/formatting/format.spec.ts` theo bảng vi/en, 0, số âm, null; view spec kiểm chuỗi đã format.

## Comments

### 01/12/2026 — sửa đường dẫn sau cms#06/04c

`shared/lib/format/` đã thành `src/shared/formatting/` (PR #101) và các hàm formatter đã tồn tại; nội dung issue đổi từ "tạo" sang "đối chiếu và bổ sung". Tên component trong danh sách thay thế chưa đổi theo migration; kiểm lại đường dẫn của chúng trên source mới nhất khi làm (các màn hình nằm trong slice 06 tương ứng).
