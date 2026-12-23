# 09 — Phase 4.3: Order detail làm reference cho archetype Detail

Status: in-progress
PR: #191 (một phần: AC02 còn mở)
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

### 2026-12-18 — review PR #191 trước khi merge

- Rebase lên `dev` sau #190 và #192. Traceability theo bảng mới: CMS-UI-04 tách thành CMS-UI-04.a–.d, mỗi criterion một trạng thái và bằng chứng `path#test-name`. Bỏ câu "PASS đầu tiên" trong `strategy.md`.
- Sửa theo review: khối đầu màn dùng `div` thay `header` (ngoài `<main>` thì thành landmark banner); TC-ODR-003 đòi sidebar hiện đủ (`ratio: 1`); đổi tên test thanh tiến trình cho khớp assertion; comment về `TERMINAL` nói rõ trạng thái kết thúc mới phải thêm vào đó.
- Follow-up chưa làm, cần quyết định trước khi rollout sang Product và Customer detail:
  - Đơn COD bắt đầu từ `PLACED` vẫn hiện bước "Chờ thanh toán" là đã xong. Ẩn bước này với COD, hay chấp nhận.
  - Đơn đã huỷ hoặc hoàn hàng chỉ hiện alert, không thấy đơn đã tới bước nào trước khi huỷ.
  - `thead` của bảng sản phẩm không dính như `DESIGN.md` yêu cầu cho bảng nghiệp vụ: xem issue 17.

### 2026-12-23 — đối chiếu Contract

- Phía Backend không còn chặn AC02: Contract `openapi-v0.22.0` mà CMS đang pin đã có `/api/v1/admin/orders/{id}` kèm `allowedActions` (`StaffOrderAction[]`), cùng `confirm`, `start-packing` và `cancel`. Màn vẫn đọc qua `orders.pending-api.ts`; khi chuyển sang API thật (issue 03 của [07-mvp-api-integration](../../07-mvp-api-integration/issues/03-cod-orders.md)) mới làm được AC02. Status giữ `in-progress`.

## Kết quả

Giao một phần qua PR #191. Đã làm: header có link quay lại, mã, badge (AC01); thanh tiến trình trạng thái với `aria-current=step`, đơn huỷ hoặc hoàn hàng hiện alert (AC03); lưới `lg:grid-cols-[1fr_22rem]` với sidebar dính (AC04); bảng sản phẩm compact, SKU mono, số căn phải `tabular-nums` (AC05); spec OrderDetailView, OrderProgress, OrderItems và E2E TC-ODR-001..004 (AC06).

Còn mở: AC02 (một nút hành động tiếp theo, Huỷ trong menu có xác nhận) và phần test tương ứng, chờ Backend có endpoint Order cho admin và `allowedActions` (gap G1–G3 trong `.delivery/tickets/01-09-order-detail-reference/`). Issue giữ `in-progress` tới khi AC02 xong.

Chưa kiểm: vai Quản lý shop; màn trên Backend thật (Backend chưa cấp `order:read`); rollout sang Product và Customer detail chưa làm.
