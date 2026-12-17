# 09 — Phase 4.3: Order detail làm reference cho archetype Detail

Status: in-progress
Blocked by: 02, 06

Áp archetype Detail lên `OrderDetailView`:

- Header gồm link quay lại, mã, badge và **một** nút hành động tiếp theo. Huỷ để trong menu, có xác nhận.
- Thanh tiến trình trạng thái (`aria-current=step`).
- `lg:grid-cols-[1fr_22rem]`: sản phẩm + tổng tiền / sidebar dính chứa khách, giao hàng, thanh toán, lịch sử.
- `OrderItems` dùng `tabular-nums`, căn phải, SKU mono.

Sau khi duyệt thì rollout sang Product detail và Customer detail.

Nguồn: hallmark #6.

Test: OrderDetailView spec cho đúng nút tiếp theo theo `nextOrderStatuses`, huỷ có xác nhận, bước hiện tại.

## Comments

### 2026-12-17 — giao qua delivery-ticket-cms

- `slice-gate --label review-r1 --trace --specs e2e/OrderDetail.spec.ts`: GATE GREEN (lint, typecheck, related tests 160/160 trong 40 file, e2e 4/4, i18n, `docs:check`, `agents:check`, `git-policy:test`, build, scope, ac-trace). Test của ticket: unit 16/16, e2e TC-ODR-001..004.
- Ở bước verify (trước vòng fix): `npm test` 537/537, `npx playwright test` 19/19, `format:check` pass.
- Browser check qua app route-mock (Backend thật không cấp `order:read`): đơn PACKING và CANCELLED × vi/en × sáng/tối × 375/1280 px; sau vòng fix kiểm lại đơn PACKING ở 375/1280.
- Traceability: thêm CMS-UI-04, PASS. CMS-ORD-01/02 giữ `Not assessed`: AC02 (nút tiếp theo, huỷ có xác nhận) bị chặn vì API Contract v0.14.1 chưa có endpoint Order cho admin; gap gửi Backend trong `.delivery/tickets/01-09-order-detail-reference/01-09-order-detail-reference-gap.md`.
