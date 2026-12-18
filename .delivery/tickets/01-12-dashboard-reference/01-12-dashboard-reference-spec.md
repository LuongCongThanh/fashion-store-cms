# 01-12-dashboard-reference: Dashboard theo archetype — Spec

|  |  |
| --- | --- |
| Ticket | [01-12-dashboard-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/12-dashboard-reference.md) |
| Linked docs | spec.md thư mục 01 / mockup-decision.md (Dashboard A + câu tóm tắt B) / DESIGN.md d285e12 / prototype A (`aa525cd^`) |
| API contract | openapi v0.14.1: chỉ có `GET /admin/products` (`status`, `meta.total`); không có Order, tồn kho, Customer, báo cáo |
| External status | Backend: endpoint hàng đợi, báo cáo doanh thu, list Order/tồn kho admin chưa có |

## 1. What the ticket does

`DashboardView` thành reference cho archetype Dashboard: header kèm một câu tóm tắt, hàng "Cần xử lý", KPI hero + chart, ba KPI phụ, đơn gần đây + sắp hết hàng; mỗi widget có loading, empty, error. Quản lý Store biết ngay việc cần làm. Backend sở hữu số liệu; CMS chỉ đếm từ list API khi chưa có endpoint riêng và ghi Gap.

Ngoài phạm vi: đổi API Contract; endpoint hàng đợi/báo cáo (chỉ ghi Gap); bộ chọn khoảng thời gian; lời chào/ngày ở header (prototype A, không có trong DESIGN.md); E2E với Backend thật cho widget chưa có endpoint.

Dữ liệu thật hôm nay chỉ có Sản phẩm. Widget Order, tồn kho, Customer, doanh thu vẫn sau `PendingPermission` (ẩn với tài khoản thật), test bằng route-mock như 09.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Áp Dashboard A + câu tóm tắt | local | — | Header + 1 câu tóm tắt; bố cục: hàng đợi → `lg:grid-cols-3` (hero 2 cột, KPI phụ 1 cột) → đơn gần đây 2 cột + sắp hết hàng 1 cột | DashboardView | prototype A |
| AC02 | Hàng đợi "Cần xử lý" (badge `soft`) | local | Endpoint hàng đợi (Gap) | Ô link: nhãn, badge `soft` `tabular-nums`, `›`; mở list đã lọc; đếm từ list API | DashboardQueue | prototype A |
| AC03 | KPI hero + chart (điểm cao nhất `primary`, còn lại `accented`, tóm tắt bằng chữ) | display | Báo cáo doanh thu | KPI hero `text-4xl`; chart cột, cột cao nhất `bg-primary`, còn lại `bg-accented`, `figcaption` nêu điểm cao nhất | DashboardView, BarChart | MiniBars |
| AC04 | KPI phụ: delta đi qua badge, không dùng chữ màu trạng thái | display | Trả delta | `text-2xl`; delta là `UBadge subtle` kèm ▲/▼, ẩn khi API không trả delta | StatCard | — |
| AC05 | Đơn gần đây + sắp hết hàng; tồn `0` hiện nhãn "Hết" (badge), không hiện số `0` | display | List Order, tồn kho | Bảng compact đơn gần đây (mã, khách, trạng thái, tổng); danh sách tồn: `0` → badge "Hết", còn lại "Còn N" | RecentOrders, LowStockList | prototype A |
| AC06 | Mỗi widget có loading, empty và error | local | — | Skeleton, `EmptyState`, `ErrorState` có thử lại; widget lỗi không kéo widget khác | mọi widget | — |
| AC07 | Test: DashboardView spec cho widget theo quyền, hàng đợi điều hướng tới list đã lọc | local | — | Spec view + component; E2E route-mock 1280/375 | DashboardView.spec.ts, e2e | — |

To code: AC01–AC07. External: số liệu của AC02–AC05 (Gap).

Traceability: không có criterion Dashboard. Đề xuất CMS-UI-05.a–.f (Q8).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /admin/products?status=DRAFT&limit=1` | dùng thêm | `meta.total` = số nháp (ô hàng đợi thật duy nhất) | AC02 |
| `GET /orders?status=…&pageSize=1` (pending) | dùng thêm | `meta.total` = đếm hàng đợi Order | AC02 |
| `GET /orders?pageSize=5` (pending) | dùng thêm | đơn gần đây: `number`, khách, `status`, tổng | AC05 |
| `GET /inventory?status=low-stock\|out-of-stock` (pending) | dùng thêm | đếm + danh sách sắp hết hàng | AC02, AC05 |
| `GET /dashboard/{revenue,revenue-chart,orders,customers}` (pending) | thêm `delta?` | `{ value, delta? }`, `{ points }` | AC03, AC04 |

New errors to handle: none (lỗi widget đi qua `meta.errorContext`, ADR 0006).

## 4. Screens / modules

- **DashboardView**: chờ user → skeleton; không widget nào có quyền → `EmptyState`. Khối nào không còn widget có quyền thì ẩn cả khối.
- **Hàng đợi**: ô nào thiếu quyền thì ẩn; đếm 0 vẫn hiện. Câu tóm tắt lấy tổng các ô hiện.
- **Mỗi widget**: loading skeleton / error `ErrorState` + thử lại / empty `EmptyState` / dữ liệu.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC02 | Nguồn đếm hàng đợi | a) list API, `meta.total` b) `/dashboard/queue` giả định | a: issue cho "tạm đếm từ list API"; Gap cho endpoint | a: đếm từ list API (meta.total); Gap G1; AC03–AC05 blocked continue | user, 2026-12-18 | no |
| Q2 | AC02 | Ô nào trong hàng đợi | a) 4 ô prototype b) Đơn chờ xác nhận, Đơn đang đóng gói, SKU sắp hết, Sản phẩm nháp | b: bỏ hoàn tiền (chưa có luồng); thêm nháp (dữ liệu thật) | b: PLACED, PACKING, SKU sắp hết, Sản phẩm nháp | user, 2026-12-18 | no |
| Q3 | AC03 | Thư viện chart | a) CSS bar như MiniBars b) giữ ECharts c) `UChart` | a: đúng primary/accented, không dependency; bỏ `echarts`, `vue-echarts` (chỉ dashboard dùng) | c: UChart của @nuxt/ui, thêm peer @tanstack/charts; bỏ echarts, vue-echarts | user, 2026-12-18 | no |
| Q4 | AC01 | Widget `top-products`, `order-chart` không có trong archetype A | a) bỏ b) giữ dưới cùng | a: DESIGN.md mục Dashboard không có | a: bỏ top-products, order-chart | user, 2026-12-18 | no |
| Q5 | AC04 | Ba KPI phụ | a) Đơn hàng, Khách hàng, Sản phẩm b) như prototype (có giá trị TB/đơn) | a: Sản phẩm là số thật, Staff catalog vẫn thấy dashboard | a: Đơn hàng, Khách hàng, Sản phẩm | user, 2026-12-18 | no |
| Q6 | AC01 | Câu tóm tắt và `PageHeader` (shared) | a) slot `description` mới trong PageHeader, mặc định giữ nguyên b) markup riêng | a: DESIGN.md câu tóm tắt `text-base`; PageHeader đang `text-sm` | a: slot description trong PageHeader, mặc định giữ nguyên | user, 2026-12-18 | no |
| Q7 | AC05 | Nguồn đơn gần đây / tồn | a) query public của `orders`, `inventory` b) `/dashboard/*` | a: ADR 0005, đúng endpoint list tương lai | a: query public của orders, inventory; eslint MODULE_PUBLIC thêm inventory | user, 2026-12-18 | no |
| Q8 | AC01–AC06 | Criterion traceability | Thêm CMS-UI-05.a–.f `Not assessed`, P2 | Thêm (xem plan) | thêm CMS-UI-05.a–.f Not assessed, P2 | user, 2026-12-18 | no |
| Q9 | AC07 | E2E khi widget sau PendingPermission | a) mock `/me` có quyền pending trong spec b) bỏ E2E | a: như 09 Q6 | a: e2e mock /me có quyền pending trong spec | user, 2026-12-18 | no |

New glossary terms: none.
