# 12 — Phase 5: Dashboard theo archetype

Status: in-progress
Blocked by: 02, 06

Áp Dashboard A + câu tóm tắt:

- Hàng đợi "Cần xử lý" (badge `soft`).
- KPI hero + chart (điểm cao nhất tô `primary`, phần còn lại `accented`, có tóm tắt bằng chữ).
- KPI phụ: delta đi qua badge, không dùng chữ màu trạng thái.
- Đơn gần đây + sắp hết hàng. Tồn `0` hiện nhãn "Hết" (badge), không hiện số `0` (break-ui #6, phần còn lại sau ticket 02).
- Mỗi widget có loading, empty và error.

Cần backend endpoint hàng đợi, hoặc tạm đếm từ list API; ghi vào Gap.

Test: DashboardView spec cho widget theo quyền, hàng đợi điều hướng tới list đã lọc.

## Comments

- 2026-11-09: Ticket 02 (#44) đã thêm formatter nhưng chưa có nhãn "Hết" cho tồn 0; chuyển phần đó sang ticket này.
- 2026-11-09: KPI phụ: `UPageGrid` + `UPageCard` + `UBadge` (như `HomeStats.vue`). KPI hero: kiểm `UChart` (dependency + bundle so với baseline #01) trước khi dùng; nặng quá thì chọn chart nhẹ hơn. Không lấy bố cục trang home của template.
- 2026-12-18 (ship): Dashboard theo archetype A. Chart dùng `UChart` của Nuxt UI (`@tanstack/charts`), đã gỡ ECharts; route Dashboard nhẹ đi khoảng 125 kB gzip. Số liệu đơn, tồn kho, doanh thu, khách hàng đi qua pending API, chờ Backend (gap G1–G3); AC03–AC05 đạt phía CMS nhưng vẫn chờ endpoint.
  - Đã chạy: `npm run lint`, `npm run typecheck`, `npm test` (623/623), `npm run test:e2e` (33/33), `npm run format:check`, `npm run build`, `npm run docs:check`, `npm run agents:check`, `npm run git-policy:test`: đều đạt.
  - Kiểm trình duyệt (route-mock): vi/en × sáng/tối × 1280/375, Tab qua hàng đợi, chart đọc từng cột bằng bàn phím. Không chạy với API thật (be-demo local tắt).
  - Traceability: thêm CMS-UI-05.a, .f `PASS`; .b–.e `PARTIAL` (pending API).
  - Mở: public entry `.vue` cho `OrderStatusBadge` (luật ranh giới mới); ô "SKU sắp hết hàng" chưa đếm SKU đã hết; KPI hero `text-3xl` dưới `sm` (DESIGN.md ghi `text-4xl`).
