# 12 — Phase 5: Dashboard theo archetype

Status: in-progress
PR: #195 (một phần: AC03–AC05 chờ Backend)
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
- 2026-12-23: đối chiếu Contract `openapi-v0.22.0` mà CMS đang pin. Đã có list Order admin (`/api/v1/admin/orders`) và tồn kho (`/api/v1/admin/inventory`), nên phần đơn gần đây và sắp hết hàng hết chờ Backend. Vẫn chưa có báo cáo doanh thu hay delta (không có path `reports` hoặc `dashboard`). `dashboard.pending-api.ts` vẫn gọi các path cũ. Status giữ `in-progress`.

## Kết quả

Giao một phần qua PR #195. Đã làm:

- header kèm câu tóm tắt, ẩn khi còn ô đang đếm hoặc lỗi (AC01);
- hàng đợi "Cần xử lý" 4 ô, link tới list đã lọc (AC02). Chỉ ô "Bản nháp" đọc API thật; 3 ô đơn và tồn kho đọc `orders.pending-api.ts` và `inventory.pending-api.ts` với Quyền pending `order:read`, `inventory:read` (`useDashboardQueue.ts`), nên trên Backend thật chỉ ô "Bản nháp" có số;
- mỗi widget có loading, empty và error có thử lại (AC06);
- spec của view, của từng widget và E2E TC-DASH-001..004 (AC07).

Phía CMS cũng đã làm AC03–AC05:

- KPI hero kèm chart cột `UChart`, cột cao nhất tô `primary`, có `figcaption`;
- delta đi qua badge;
- đơn gần đây, và sắp hết hàng với tồn `0` hiện "Hết".

Còn mở: AC03–AC05 chờ Backend có báo cáo doanh thu, delta, list Order admin và tồn kho (gap G1–G3 trong `.delivery/tickets/01-12-dashboard-reference/`). Từ `openapi-v0.22.0` list Order admin và tồn kho đã có; hàng đợi (AC02) và danh sách (`useDashboardLists.ts`) chỉ còn chờ CMS chuyển sang API thật ở issue 03 và 04 của [07-mvp-api-integration](../../07-mvp-api-integration/spec.md). Doanh thu và delta vẫn chưa có trong Contract. Issue giữ `in-progress` tới khi các AC này chạy trên API thật.

Chưa kiểm:

- màn trên Backend thật (be-demo local tắt; số liệu đơn, tồn kho, doanh thu, khách hàng chỉ có route-mock);
- vai Quản lý shop trên trình duyệt.

Đã quyết (user, 2026-12-18): giữ entry `.vue` cho badge trạng thái trong `MODULE_PUBLIC`; ô tồn kho đếm cả SKU sắp hết và đã hết, mở list tồn kho xếp tồn thấp nhất lên đầu; KPI hero `text-3xl` dưới `sm`, ghi vào DESIGN.md.
