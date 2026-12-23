# 03 — Xử lý đơn COD

Status: needs-triage
Blocked by: 02
Cross-repo blocked by: be-demo#53

## Công việc

Sau khi Backend Ticket 53 phát hành Contract Version chứa các operation cần thiết, pin version đó và nối màn hình Orders: danh sách, chi tiết, lịch sử và thao tác COD. Phạm vi dừng ở Đang đóng gói; Bàn giao GHN nằm ngoài Ticket này.

## Tiêu chí hoàn tất

- [ ] Danh sách đơn có lọc và phân trang theo contract; chi tiết hiện Dòng đơn theo bản chụp, địa chỉ, tổng tiền, lịch sử trạng thái.
- [ ] Nút thao tác chỉ hiện theo `allowedActions[]` của Backend; không suy luận từ trạng thái ở client.
- [ ] Staff xác nhận đơn và chuyển Đang đóng gói.
- [ ] Staff huỷ đơn bắt buộc nhập lý do; sau huỷ Hàng chờ xuất trả về Tồn kho và lượt Voucher được trả (BR-INV-07, BR-VCH-08).
- [ ] Chi tiết đơn COD hiện số đơn Hoàn hàng trước đây của cùng số điện thoại (BR-ORD-11) nếu contract có.
- [ ] Lỗi xung đột trạng thái (hai Staff thao tác cùng lúc) hiện thông báo và tải lại đơn.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments

- 2026-12-23: đối chiếu blocker. Backend Ticket 53 đã `done` (be-demo PR #340). Contract `openapi-v0.22.0` mà CMS đang pin đã có `/api/v1/admin/orders`, `/admin/orders/{id}` kèm `allowedActions`, `confirm` và `start-packing` (từng đơn và theo lô), `cancel` (từng đơn). Code CMS vẫn gọi `src/modules/orders/lib/api/orders.pending-api.ts`. Còn chờ issue 02.
