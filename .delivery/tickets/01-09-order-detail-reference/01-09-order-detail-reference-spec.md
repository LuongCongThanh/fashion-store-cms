# 01-09-order-detail-reference: Order detail làm reference cho archetype Detail — Spec

|  |  |
| --- | --- |
| Ticket | [01-09-order-detail-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/09-order-detail-reference.md) |
| Linked docs | spec.md thư mục 01 / guide.md / mockup-decision.md / audit-hallmark.md #6 / DESIGN.md@origin/dev |
| API contract | openapi v0.14.1: không có endpoint admin cho Order (chỉ `/checkout/orders/COD`, enum `OrderStatus`) |
| External status | Backend: endpoint chuyển trạng thái, huỷ và `allowedActions` chưa có (Tier 1) |

## 1. What the ticket does

Màn chi tiết đơn (`OrderDetailView`) thành reference cho archetype Detail: header có link quay lại, mã, badge; thanh tiến trình trạng thái; lưới hai cột với sidebar dính; bảng sản phẩm căn số đúng. Nhân viên vận hành đọc đơn nhanh hơn. Backend quyết định hành động hợp lệ; CMS chỉ hiển thị.

Ngoài phạm vi: rollout sang Product detail, Customer detail (sau khi duyệt); bản in invoice; đổi business flow hay API Contract; E2E với Backend thật; màu brand, Figma, Storefront.

Nút hành động tiếp theo và Huỷ (AC02) bị chặn: contract chưa có endpoint, còn `nextOrderStatuses` mà issue nhắc đã bị xoá ở #76 (`83ca5cd`). Header chừa sẵn chỗ, ẩn khi Order không có `allowedActions` (Q1).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Header gồm link quay lại, mã, badge (chỗ cho **một** nút hành động tiếp theo) | local | — | `PageHeader` có link quay lại, mã đơn, badge trạng thái và thanh toán, slot hành động | OrderDetailView | — |
| AC02 | **Một** nút hành động tiếp theo; Huỷ để trong menu, có xác nhận | external | Endpoint chuyển trạng thái, huỷ, `allowedActions` | Chờ; chỗ đặt sẵn ẩn khi không có `allowedActions` | OrderDetailView header | — |
| AC03 | Thanh tiến trình trạng thái (`aria-current=step`) | local | — | 7 bước luồng chính; nhánh CANCELLED/RETURNED_TO_SENDER hiện alert | OrderDetailView | — |
| AC04 | `lg:grid-cols-[1fr_22rem]`: sản phẩm + tổng tiền / sidebar dính chứa khách, giao hàng, thanh toán, lịch sử | local | — | Lưới hai cột, sidebar `lg:sticky lg:top-4` | OrderDetailView | — |
| AC05 | `OrderItems` dùng `tabular-nums`, căn phải, SKU mono | local | — | SKU `font-mono`; số căn phải `tabular-nums`; `OrderSummary` thêm `tabular-nums` (hallmark #6) | OrderItems, OrderSummary | — |
| AC06 | Test: OrderDetailView spec cho nút tiếp theo, huỷ có xác nhận, bước hiện tại | local | — | Spec bước hiện tại, nhánh alert, slot hành động ẩn; phần nút/huỷ theo AC02 | OrderDetailView.spec.ts | — |

To code: AC01, AC03–AC06. External: AC02 (blocked, still verified khi Backend có endpoint).

Traceability: CMS-ORD-01 (nút chuyển trạng thái chỉ hiện cho bước hợp lệ), CMS-ORD-02 (huỷ có lý do, xác nhận, chặn bấm hai lần) cho AC02, giữ `Not assessed` + ghi BLOCKED theo dependency. AC01, AC03–AC05: chưa có criterion, đề xuất CMS-UI-04 (Q4).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /orders/{id}` (pending-api) | không đổi | dùng `status`, `paymentStatus`, `number`, `items`, `timeline` sẵn có | AC01, AC03–AC05 |
| Chuyển trạng thái / huỷ / `allowedActions` | chưa có trong contract | cần Backend Tier 1 | AC02 |

New errors to handle: none.

## 4. Screens / modules

- **OrderDetailView**: loading / error giữ như cũ. Header: link quay lại danh sách đơn, mã đơn, badge trạng thái + thanh toán, slot hành động (rỗng). Dưới header: thanh tiến trình, hoặc alert khi đơn đã huỷ / hoàn về người gửi. Lưới `lg:grid-cols-[1fr_22rem]`: trái sản phẩm + tổng tiền; phải sidebar dính khách, giao hàng, thanh toán, lịch sử. Dưới `lg` xếp một cột.
- **OrderItems / OrderSummary**: số căn phải `tabular-nums`, SKU mono, mã dài `break-all`.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC02 | Không có endpoint, `nextOrderStatuses` đã xoá | a) bố cục + chỗ đặt sẵn, blocker b) `allowedActions` giả định c) dừng | a: đúng C8, không đổi contract | a: bố cục + slot ẩn khi không có allowedActions; blocker continue | user, 2026-12-17 | no |
| Q2 | AC03 | Thứ tự bước, nhánh huỷ/hoàn | a) 7 bước, nhánh lỗi thành alert b) 6 bước c) bước cuối error | a | a: 7 bước PENDING_PAYMENT→COMPLETED; CANCELLED/RETURNED_TO_SENDER ẩn thanh, hiện alert | user, 2026-12-17 | no |
| Q3 | AC02 | Ô lý do huỷ (CMS-ORD-02) | hoãn cùng AC02 | Hoãn tới khi có endpoint huỷ | Hoãn cùng AC02 | default: user Q1 | no |
| Q4 | AC01, AC03–AC05 | Criterion traceability | Thêm CMS-UI-04 `Not assessed` | Thêm: "Màn Detail: tiến trình `aria-current=step`, số căn phải `tabular-nums`, SKU mono, sidebar dính" | Thêm CMS-UI-04 Not assessed, P2. Ở verify hàng lên PASS (Order detail) vì có test và bằng chứng chạy (INDEX.md), đúng quy ước traceability.md: PASS = có test và bằng chứng chạy | user, 2026-12-17 | no |
| Q5 | AC03 | Thanh tiến trình đặt ở đâu | a) component mới trong orders b) shared | a: trong `orders/lib/components`; rollout sau mới đưa ra shared | a: OrderProgress trong orders/lib/components | user, 2026-12-17 | no |
| Q6 | AC01, AC03–AC05 | Route đơn cần order:read (PendingPermission), E2E bị chặn | a) mock /me riêng trong spec b) sửa MockApi.ts c) bỏ e2e | a | a: e2e/OrderDetail.spec.ts mock /me kèm order:read; browser check bằng E2E | user, 2026-12-17 | no |

New glossary terms: none.
