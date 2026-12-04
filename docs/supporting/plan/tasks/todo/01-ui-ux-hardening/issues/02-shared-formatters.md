# 02 — Formatter tiền / số / ngày dùng chung

Status: done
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

### 02/12/2026 — report

Đối chiếu trên `dev` mới nhất; phần lớn đã làm ở PR #44 (`feat(ui): add shared money, number and date formatters`):

| Mục | Trạng thái |
|---|---|
| `formatMoney`, `formatNumber`, `formatDateTime`, `useFormat()` trong `src/shared/formatting/format.ts` (tầng đáy, chỉ import `@i18n/i18n`) | có sẵn |
| `toLocaleString()` trần trong source (`git grep "toLocaleString\|toFixed"` ngoài spec) | không còn |
| `StatCard` | dùng `useFormat().value`; **thêm test** tiền `1.890.000 ₫` và số `1.284` |
| `OrderSummary` | `format.money`, `tabular-nums`; `OrderDetailView.spec.ts` kiểm `1.890.000 ₫` |
| `OrderTimeline` | `<time :datetime>` + `format.dateTime`; spec kiểm `datetime` |
| `DataTablePagination` | plural `common.results` (vi `{n} kết quả`, en `{n} result \| {n} results`), số qua `format.number`; spec kiểm 1 và 1.284 ở cả hai locale |
| `ProductTable` cột giá | không có cột giá: DTO danh sách Admin không trả giá; không có gì để căn phải |
| `ProductDetailView`, `RecentOrders`, `TopProducts`, `LowStockList` | không còn trong source (`git ls-files`); widget dashboard hiện có dùng `StatCard` |
| `format.spec.ts` | đã có bảng vi/en, 0, số âm, `null`/`undefined`, ngày sai định dạng |

Lệnh: `npm run lint`, `typecheck`, `test`, `format:check` đạt.
