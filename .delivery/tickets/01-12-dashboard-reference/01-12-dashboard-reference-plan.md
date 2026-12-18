# 01-12-dashboard-reference: Plan

Spec: [01-12-dashboard-reference-spec.md](01-12-dashboard-reference-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC07 | `DashboardView.vue`, `DashboardQueue.vue`, `useDashboardQueue.ts`, `DashboardWidget.vue`, `PageHeader.vue`, `useProductCountQuery.ts` | `DashboardView.spec.ts`, `DashboardQueue.spec.ts` | TC-DASH-001, TC-DASH-002 | — |
| S2 | AC03, AC04, AC05, AC06 | `BarChart.vue`, `StatCard.vue`, `RecentOrders.vue`, `LowStockList.vue`, `useDashboardLists.ts`, `dashboard.pending-api.ts` | `BarChart.spec.ts`, `StatCard.spec.ts`, `RecentOrders.spec.ts`, `LowStockList.spec.ts`, `DashboardView.spec.ts` | TC-DASH-003, TC-DASH-004 | S1 |

## 1. Changes per AC

Thư mục gốc module: `src/modules/dashboard/` (viết tắt `dash/`).

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `dash/DashboardView.vue`; `dash/lib/components/DashboardWidget.vue` (mới); `src/shared/components/page/PageHeader.vue` | Header + câu tóm tắt (slot `description`); hàng đợi → `lg:grid-cols-3` (hero `lg:col-span-2`, KPI phụ cột) → đơn gần đây `lg:col-span-2` + tồn. Card `rounded-lg`. Bỏ `top-products`, `order-chart` (Q4) | `dashboard.summary` (số nhiều), `dashboard.summaryNone` | khối không còn widget có quyền thì ẩn |
| AC02 | `dash/lib/components/DashboardQueue.vue` (mới); `dash/lib/composables/useDashboardQueue.ts` (mới); `dash/lib/types/dashboard.types.ts`; `src/modules/products/lib/queries/useProductCountQuery.ts`; `src/modules/inventory/lib/api/inventory.pending-api.ts`; `eslint.config.ts` | 4 ô `RouterLink`: PLACED, PACKING (`useOrdersQuery` `pageSize: 1`), `low-stock` (`useInventoryQuery`, thêm `enabled`), DRAFT (`useProductCountQuery(status?)`). Badge `soft` `tabular-nums`, `›`, hover/focus viền `primary`. `MODULE_PUBLIC` thêm `inventory.pending-api`, `inventory.types` | `dashboard.queue.{title,placed,packing,lowStock,draft}` | ô loading: skeleton badge; lỗi: `–` + `ErrorState` nhỏ có thử lại |
| AC03 | `dash/lib/components/BarChart.vue` (mới); xoá `RevenueChart.vue`, `OrderChart.vue`; `package.json`, `package-lock.json` | Bọc `UChart type=bar` (@nuxt/ui): hai category xếp chồng `peak`/`rest`, màu `primary`/`bg-accented`, legend tắt, `format` money; `figcaption` "Cao nhất {label}: {value}". KPI hero `StatCard size=hero`. Thêm `@tanstack/charts` (peer của UChart), bỏ `echarts`, `vue-echarts` (Q3); so bundle trước/sau ở verify | `dashboard.chartPeak`, `dashboard.revenue7d` | chart rỗng → `EmptyState` |
| AC04 | `dash/lib/components/StatCard.vue`; `dash/lib/api/dashboard.pending-api.ts`; `dashboard.types.ts` | Prop `delta?`: `UBadge subtle` success ▲ / error ▼ + `%`, chữ `sr-only` "tăng/giảm"; không có delta → không badge. KPI phụ: Đơn hàng, Khách hàng, Sản phẩm (Q5) | `dashboard.delta.{up,down}` | qua `DashboardWidget` |
| AC05 | `dash/lib/components/RecentOrders.vue`, `LowStockList.vue`, `dash/lib/composables/useDashboardLists.ts` (mới); xoá `DashboardList.vue` | Đơn gần đây: bảng compact (mã mono link, khách `truncate`, slot `status` nhận `OrderStatusBadge` từ view, tổng căn phải `tabular-nums`) từ `useOrdersQuery({ pageSize: 5 })`; "Xem tất cả" → `/orders`. Tồn: `useInventoryQuery({ status: 'low-stock' })` + `out-of-stock`, `available 0` → badge error "Hết", còn lại warning "Còn N" | `dashboard.outOfStock`, `dashboard.stockLeft`, `dashboard.viewAll` | qua `DashboardWidget` |
| AC06 | `DashboardWidget.vue` | Card tiêu đề + slot; props `pending`, `error`, `empty`, `@retry`: skeleton / `ErrorState` / `EmptyState` / slot | — | cả ba |
| AC07 | `dash/DashboardView.spec.ts`; `e2e/Dashboard.spec.ts` (mới) | xem mục 2 | — | — |

Ticket: `docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/12-dashboard-reference.md` (Status, Comments, Kết quả).

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/shared/components/page/PageHeader.vue` | Câu tóm tắt `text-base` (DESIGN.md), prop `description` là `text-sm` | slot `description` tuỳ chọn; không truyền slot → như cũ | mọi view có `PageHeader` (Layout, list/detail/form) |
| `src/i18n/locales/{vi,en}.json` | chuỗi mới | thêm key, không đổi key cũ | toàn app |
| `docs/canonical/testing/traceability.md` | CMS-UI-05.a–.f (Q8) | thêm hàng | — |

Ngoài `sharedPaths` nhưng ngoài module: `eslint.config.ts` (public entry inventory), `useProductCountQuery` (tham số `status?`, mặc định như cũ), `inventory.pending-api.ts` (`enabled?`, mặc định true), `package.json`.

Review vòng 1 (phase 5):

- `eslint.config.ts`, `eslint.config.spec.ts`: entry `orders/lib/components/common/OrderStatusBadge.vue`, spec nhận `.vue`, ca dashboard → inventory, orders (S2, S5).
- `src/modules/products/lib/queries/useProductCountQuery.ts`: `useProductStatusCountQuery` (S1).
- `src/shared/formatting/format.ts`, `src/shared/formatting/format.spec.ts`: `formatPercent` (S3).
- `docs/canonical/conventions/ui-components.md`, `docs/canonical/conventions/module-structure.md`, `docs/canonical/conventions/module-boundaries.md`, `docs/canonical/architecture/README.md` (S4).

## 2. Tests per AC

Test design: `.delivery/01-12-dashboard-reference/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `DashboardView.spec.ts`: header có câu tóm tắt đếm tổng hàng đợi; số ít/nhiều; không quyền → chỉ `EmptyState` | TC-DASH-001: 1280 hero 2 cột, KPI phụ 1 cột; 375 một cột | — | — |
| AC02 | `DashboardQueue.spec.ts`: ô có nhãn, badge `soft` đếm `meta.total`, link `/orders?status=PLACED`…; ô thiếu quyền ẩn và không gọi API | TC-DASH-002: bấm ô "Đơn chờ xác nhận" → `/orders?status=PLACED` | — | — |
| AC03 | `BarChart.spec.ts`: chỉ giá trị cao nhất nằm ở category `peak` (màu primary), còn lại ở `rest` (accented); `figcaption` nêu điểm cao nhất đã format | TC-DASH-003: chart có figcaption | — | Blocked: chưa có endpoint báo cáo (gap G2) |
| AC04 | `StatCard.spec.ts`: delta dương → badge success ▲, âm → error ▼, không có → không badge; không chữ `text-success`/`text-error` | — | — | Blocked: chưa có endpoint báo cáo (gap G2) |
| AC05 | `LowStockList.spec.ts`: `available 0` → badge "Hết", không số 0; `RecentOrders.spec.ts`: mã link `/orders/{id}`, tổng money | TC-DASH-003: tồn 0 hiện "Hết" | — | Blocked: chưa có list Order/tồn kho admin (gap G3) |
| AC06 | `DashboardView.spec.ts`: widget lỗi hiện `ErrorState`, widget khác vẫn hiện, thử lại tải lại; rỗng → `EmptyState`; đang tải → skeleton | TC-DASH-004: một widget lỗi hiện lỗi + thử lại, widget khác vẫn hiện | — | — |
| AC07 | `DashboardView.spec.ts`: widget theo quyền (chỉ `CATALOG_PRODUCT_VIEW` → ô nháp + KPI Sản phẩm, không gọi `/orders`) | TC-DASH-002 | — | — |

A11y (manual): keyboard Tab qua ô hàng đợi có focus ring; chart có figcaption. Browser check: vi/en × sáng/tối × 375/1280, route-mock (Q9) + Backend local cho phần Sản phẩm.

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC02 | ô Sản phẩm nháp đếm thật | ≥ 1 Product DRAFT trên be-demo local | exists (seed) | chỉ đọc |
| AC03–AC05 | Order, tồn, doanh thu | — | external: chưa có endpoint | route-mock |

## 4. Shared-environment writes (approved at G1)

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| — | Không ghi gì | — | — | — |

## 5. External requests

Gap gửi Backend: [01-12-dashboard-reference-gap.md](01-12-dashboard-reference-gap.md) (hàng đợi, báo cáo doanh thu + delta, list Order/tồn kho admin).

## 6. Test → evidence map

`.delivery/01-12-dashboard-reference/evidence-map.json`: TC-DASH-001 → AC01, TC-DASH-002 → AC02, AC07, TC-DASH-003 → AC03, AC05; TC-DASH-004 → AC06; spec component phủ AC04.
