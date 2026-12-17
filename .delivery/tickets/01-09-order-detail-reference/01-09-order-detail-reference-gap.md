# Gap Order detail actions: spec vs design vs service

Màn chi tiết đơn (`/orders/:id`) của CMS. CMS đã làm phần mô tả ở cột **Built**; nhờ Backend trả lời cột **Confirm** (phương án **in đậm** là đề xuất của CMS).

Nguồn đã so (bản lưu khi làm ticket, 2026-12-17):

- Spec 01-09-order-detail-reference: Order detail làm reference cho archetype Detail
- Design: `DESIGN.md` archetype Detail, page header (một nút chính, hành động phá huỷ trong menu có xác nhận)
- Service: API Contract v0.14.1; chỉ có `POST /api/v1/checkout/orders/COD` và enum `OrderStatus`

| Gap | Spec | Design | Service | Built | Confirm |
| --- | --- | --- | --- | --- | --- |
| **G1. Chưa có API Order cho admin**<br>cần quyết định · Backend | AC02: "một nút hành động tiếp theo; Huỷ để trong menu, có xác nhận" | Header có một nút chính, Huỷ trong menu | Không có `GET/PATCH /admin/orders/{id}`, không có endpoint chuyển trạng thái hay huỷ | Đọc đơn qua `orders.pending-api.ts` (dữ liệu tạm); header chừa slot hành động, đang ẩn | Khi nào có endpoint admin cho Order?<br>a) **Tier 1, kèm `allowedActions`**<br>b) Sau Tier 1<br>Answer: |
| **G2. Hành động hợp lệ do ai quyết**<br>cần xác nhận · Backend | AC02 + CMS-ORD-01: "nút chuyển trạng thái chỉ hiện cho bước hợp lệ" | Một nút cho bước tiếp theo | Không có field | CMS không tự suy bước tiếp theo (C8) | Order detail trả `allowedActions: ("CONFIRM" \| "PACK" \| "SHIP" \| "DELIVER" \| "COMPLETE" \| "CANCEL")[]`?<br>a) **Có, mảng trong response chi tiết**<br>b) Endpoint riêng<br>Answer: |
| **G3. Huỷ đơn bắt buộc lý do**<br>cần xác nhận · Backend | CMS-ORD-02: "Huỷ đơn bắt buộc lý do, có hộp xác nhận, chặn bấm hai lần" | Hộp xác nhận | Không có | Chưa làm (spec Q3) | Request huỷ có `reason` bắt buộc, độ dài tối đa bao nhiêu, mã lỗi khi đơn đã đổi trạng thái?<br>a) **`reason` 1–500 ký tự; 409 khi trạng thái đã đổi**<br>b) Khác<br>Answer: |

## Answers (<where>, <yyyy-mm-dd>)

| Gap | Answer | Status |
| --- | --- | --- |
