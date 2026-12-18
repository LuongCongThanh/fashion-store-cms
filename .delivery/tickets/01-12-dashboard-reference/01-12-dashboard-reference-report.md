# 01-12-dashboard-reference: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-12-dashboard-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/12-dashboard-reference.md) — Dashboard theo archetype |
| Code | `feature/01-12-dashboard-reference` — commits: `git log --oneline --grep "01-12"` |
| Date | 2026-12-18 |
| Mode | full (slices S1, S2) |
| Results | unit 623/623 · e2e Dashboard 4/4, toàn bộ 33/33 (API mock) · real API: không chạy (be-demo local tắt, AC03–AC05 chờ Backend) |

## 1. Summary

AC01, AC02, AC06 và AC07 đạt bằng component test và E2E route-mock. Dashboard giờ theo archetype A theo thứ tự: câu tóm tắt, hàng đợi "Cần xử lý", KPI hero kèm chart 2 cột cạnh 3 KPI phụ, rồi đơn gần đây và sắp hết hàng. Mỗi widget có loading, empty và error riêng. AC03, AC04 và AC05 đạt về phía CMS nhưng đang ⏸: API Contract v0.14.1 chưa có báo cáo doanh thu, delta, list Order admin và tồn kho, nên số liệu đi qua pending API và mới chứng minh bằng mock (gap G2, G3). Chart dùng UChart của Nuxt UI (`@tanstack/charts`) thay cho ECharts; route Dashboard nhẹ đi khoảng 125 kB gzip.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Dashboard A + câu tóm tắt | `DashboardView.spec.ts:67`, `:78`, `:122`, TC-DASH-001 (`e2e/Dashboard.spec.ts:91`) | mock | ✅ | `.delivery/evidence/01-12-dashboard-reference/e2e/AC01/tc-dash-001/` |
| AC02 | Hàng đợi "Cần xử lý" | `DashboardQueue.spec.ts:24`, `:68`, `DashboardView.spec.ts:92`, `:101`, `:109`, `:153`, TC-DASH-002 (`e2e/Dashboard.spec.ts:112`) | mock; ô Sản phẩm nháp đọc `GET /admin/products?status=DRAFT` có trong Contract | ✅ (số đơn, tồn đi qua pending API, gap G1) | `.delivery/evidence/01-12-dashboard-reference/e2e/AC02, AC07/tc-dash-002/` |
| AC03 | KPI hero + chart cột | `BarChart.spec.ts:36`, `:52`, `:62`, `StatCard.spec.ts:8`, `DashboardView.spec.ts:266`, TC-DASH-003 (`e2e/Dashboard.spec.ts:122`) | mock | ⏸ blocked: CMS đạt, chưa có báo cáo doanh thu (G2) | `.delivery/evidence/01-12-dashboard-reference/e2e/AC03, AC05/tc-dash-003/` |
| AC04 | KPI phụ, delta qua badge | `StatCard.spec.ts:32`, `:40`, `:47`, `:53`, `:57`, `DashboardView.spec.ts:299`, `format.spec.ts` (phần trăm) | mock | ⏸ blocked: CMS đạt, Backend chưa trả delta (G2) | `.delivery/evidence/01-12-dashboard-reference/logs/` |
| AC05 | Đơn gần đây + sắp hết hàng, tồn `0` là "Hết" | `RecentOrders.spec.ts:34`, `:41`, `LowStockList.spec.ts:21`, `:29`, `:36`, `DashboardView.spec.ts:212`, `:230`, TC-DASH-003 | mock | ⏸ blocked: CMS đạt, chưa có list Order admin và tồn kho (G3) | `.delivery/evidence/01-12-dashboard-reference/e2e/AC03, AC05/tc-dash-003/` |
| AC06 | Loading, empty, error mỗi widget | `DashboardView.spec.ts:53`, `:140`, `:173`, `:242`, `:274`, `:287`, `:294`, TC-DASH-004 (`e2e/Dashboard.spec.ts:131`) | mock | ✅ | `.delivery/evidence/01-12-dashboard-reference/e2e/AC06/tc-dash-004/` |
| AC07 | Spec view theo quyền, hàng đợi điều hướng | `DashboardView.spec.ts:109`, `:153`, `:185`, TC-DASH-002 | mock | ✅ | `.delivery/evidence/01-12-dashboard-reference/e2e/AC02, AC07/tc-dash-002/` |

Evidence index: `.delivery/evidence/01-12-dashboard-reference/INDEX.md`. Look first: `e2e/Dashboard.spec.ts`, rồi `src/modules/dashboard/DashboardView.spec.ts`.

AC03–AC05 chưa có PASS trên API thật: blocker `decision: continue`, request [gap](01-12-dashboard-reference-gap.md) G2, G3. Khi có endpoint chỉ đổi file pending API.

### Verification

- **Gate:** verify [summary](../../01-12-dashboard-reference/logs/gate/verify/summary.md) `GATE GREEN` trên cây cuối; S1, S2, final, review-r1, review-r2 đều GREEN. `format:check` sạch, `npm test` 623/623.
- **E2E toàn bộ:** lần 1 trượt `e2e/Auth.spec.ts:143`, chạy riêng 3/3 đạt; nghi Vite tối ưu lại dependency sau khi thêm `@tanstack/charts`. Ba lần sau, kể cả lần cuối sau review, đều 33/33.
- **test-real:** bỏ qua, vì be-demo local không phản hồi `health/ready`. Ô Sản phẩm nháp chưa đối chiếu với Backend thật.
- **Kiểm trình duyệt** (route-mock, vi/en × sáng/tối × 1280/375): không thẻ nào tràn; ở 375 chỉ bảng cuộn trong khung; Tab qua 4 ô có ring `primary` offset 2px; chart đọc từng cột bằng phím mũi tên và có `figcaption`. Đã sửa: nhãn ô bị cắt, trang tràn ở 375, badge xuống dòng, số hero tràn (mục 5 #2), focus ring link (`TableLink`). Sau review đã chụp lại. Lỗi console chỉ đến từ extension.
- **a11y probe trên HEAD:** không chạy riêng; lỗi audit trong phạm vi (hallmark #11/#12, taste #1/#4, break-ui #6) đã sửa.
- **TDD:** test component của S2 viết cùng lúc với component. Test hồi quy F1 đỏ trên logic cũ.
- **Bundle** (so với `origin/dev`): trước `DashboardView` 3,19 kB + ECharts 181,06 kB gzip; sau 59,02 kB gzip.
- **Traceability:** CMS-UI-05.a, .f `PASS`; .b–.e `PARTIAL` (pending API).

## 3. External requests

[Gap](01-12-dashboard-reference-gap.md), gửi Backend, trạng thái: waiting.

- G1: endpoint đếm hàng đợi (đơn chờ xác nhận, đang đóng gói, SKU sắp hết).
- G2: báo cáo doanh thu theo ngày và KPI kèm delta so với kỳ trước. Request của AC03, AC04: `.delivery/tickets/01-12-dashboard-reference/01-12-dashboard-reference-gap.md G2`.
- G3: list Order admin (kèm `sort=-createdAt`) và tồn kho. Request của AC05: `.delivery/tickets/01-12-dashboard-reference/01-12-dashboard-reference-gap.md G3`.

## 4. Code review

`parallel`: hai worker mới chạy song song, mỗi trục đọc diff riêng; báo cáo ở `logs/review-standards.md`, `logs/review-spec.md`. Mọi dòng trích đã được mở lại trước khi sửa. Vòng 1 sửa theo review; vòng 2 sửa lệch màu thấy khi chụp lại.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | hard | `useDashboardQueue.ts:34` | Composable tự tạo `useQuery` | `architecture/data-flow.md:25` | fixed: `useProductStatusCountQuery` |
| S2 | hard | `order.types.ts`, `RecentOrders.vue` | Map màu trạng thái rời khỏi badge | `DESIGN.md:55`, `module-structure.md:46` | fixed: map về badge; badge là entry `.vue`, view truyền qua slot |
| S3 | hard | `StatCard.vue:25` | Delta % tự định dạng | `DESIGN.md:145` | fixed: `formatPercent` dùng chung, có test |
| S4 | hard | 4 file docs | Docs chưa theo inventory entry và việc gỡ ECharts | `conventions/README.md:28` | fixed |
| S5 | hard | `eslint.config.spec.ts` | Thiếu ca ranh giới mới | `module-boundaries.md:60` | fixed: 6 ca dashboard → inventory, orders |
| S6 | judgement | `DashboardView.vue:101,122` | `!` trong template | `module-boundaries.md:31` | fixed: `?? 0` |
| S7 | judgement | `DashboardWidget.vue:19` | Tiêu đề card nhỏ hơn chuẩn | `DESIGN.md:86` | fixed: `text-base font-semibold` |
| S8 | judgement | `useDashboardQueue.ts` | Ô sắp hết hàng màu `error` | `DESIGN.md:70` | fixed: `warning`; vòng 2: ô đóng gói `primary` như badge |
| S9 | judgement | `e2e/Dashboard.spec.ts` | TC-DASH-002..004 lặp lại component test | `testing/strategy.md:21` | reported: plan qua G1 |
| S10 | smell | `RecentOrders.spec.ts:17` | Fixture ép kiểu | `testing/runtime.md:37` | fixed: `Order` đủ field |
| S11 | smell | `DashboardView.spec.ts`, `BarChart.spec.ts` | Assert class, props `UChart` | `testing/runtime.md:29` | reported |
| S12 | smell | `DashboardQueue.vue:37` | `aria-label` ghép chuỗi | `localization.md:12` | fixed: key `dashboard.queue.retry` |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| F1 | possibly wrong | `useDashboardQueue.ts` | Ô lỗi tính là 0, câu tóm tắt nói sai | AC01 | fixed + test `DashboardView.spec.ts:78` |
| F2 | possibly wrong | `useDashboardQueue.ts` | Ô sắp hết chỉ đếm `low-stock` | AC02 | reported: plan chọn `low-stock`; chốt ở G2 |
| F3 | possibly wrong | `StatCard.vue` | Hero `text-3xl` dưới `sm` | AC03 | reported: mục 5 #2 |
| F4 | missing | `useDashboardLists.ts` | Chưa test lỗi/thử lại của list | AC06 | fixed: `DashboardView.spec.ts:242` |
| F5 | missing | `DashboardView.vue` | Chưa test chart lỗi/rỗng | AC06 | fixed: `:266`, `:274` |
| F6 | missing | AC01 hàng 3 | Không assert `recent-orders` 2 cột | AC01 | fixed: `:122` |
| F7 | out of scope | `useDashboardLists.ts` | `sort=-createdAt` | AC05 | reported: ghi vào G3 |
| F8 | weak test | `DashboardQueue.spec.ts:77`, `BarChart.spec.ts:48` | Kiểm mock/prop | AC03, AC06 | reported |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01–AC07 | Như mục 2 | Có | Sau vòng 1 đã thêm F1, F4–F6; AC03–AC05 blocked Backend; F2 chờ chốt |

### 4.4 Scope

`check-scope` OK. File chung: `PageHeader.vue` (slot `description`, mặc định giữ nguyên), `traceability.md`; ngoài `sharedPaths`: `eslint.config.ts` + spec, `format.ts`, `useProductCountQuery.ts`, 4 docs chuẩn. Entry `.vue` của `MODULE_PUBLIC` là luật mới, chưa qua G1.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Số liệu đi qua pending API theo shape tự đặt; Backend có thể trả khác (G1–G3) | medium | Backend, CMS |
| 2 | KPI hero `text-3xl` dưới `sm`, DESIGN.md ghi `text-4xl`: `text-4xl` tràn thẻ 11px ở 375px. Ghi ngoại lệ vào DESIGN.md? | low | UI owner |
| 3 | Entry `.vue` mới của `MODULE_PUBLIC` (badge) | low | chốt ở G2 |
| 4 | Ô "SKU sắp hết hàng" chưa đếm SKU đã hết (F2) | low | chốt ở G2 |
| 5 | `e2e/Auth.spec.ts:143` trượt một lần khi Vite tối ưu lại dependency | low | CMS |
| 6 | `bin/dt.exe` 0.3.0 cũ hơn skill 0.4.0; dùng bản build local | low | người bảo trì skill |

## 6. Data left on shared environments

Không có. Không chạy API thật.

## 7. Re-run

```bash
npx vitest run src/modules/dashboard src/shared/formatting eslint.config.spec.ts
npx playwright test e2e/Dashboard.spec.ts --reporter=list,json   # PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/01-12-dashboard-reference/logs/e2e.json
npm test
npm run test:e2e
dt slice-gate --key 01-12-dashboard-reference --label verify --specs e2e/Dashboard.spec.ts --trace
dt collect-evidence --key 01-12-dashboard-reference --results .delivery/01-12-dashboard-reference/logs/e2e.json
```
