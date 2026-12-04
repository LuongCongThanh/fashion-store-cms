# 03 — Xử lý đơn COD

Status: needs-triage
Blocked by: 02
Cross-repo blocked by: cms#06/11, be-demo#53, cms#09/04

Work Item `P2-ORD-CMS`. Hành trình J5 ở workspace `docs/canonical/testing/critical-journeys.md`.

## Công việc

Sau khi be-demo task 53 merge và có Contract Version chứa nó, pin version đó và nối màn hình Orders: danh sách, chi tiết, lịch sử và thao tác COD. Phạm vi dừng ở Đang đóng gói; Bàn giao GHN thuộc Phase 3.

## Tiêu chí hoàn tất

- [ ] Danh sách đơn có lọc và phân trang theo contract; chi tiết hiện Dòng đơn theo bản chụp, địa chỉ, tổng tiền, lịch sử trạng thái.
- [ ] Nút thao tác chỉ hiện theo `allowedActions[]` của Backend; không suy luận từ trạng thái ở client.
- [ ] Staff xác nhận đơn và chuyển Đang đóng gói (J5).
- [ ] Staff huỷ đơn bắt buộc nhập lý do; sau huỷ Hàng chờ xuất trả về Tồn kho và lượt Voucher được trả (J5, BR-INV-07, BR-VCH-08).
- [ ] Chi tiết đơn COD hiện số đơn Hoàn hàng trước đây của cùng số điện thoại (BR-ORD-11) nếu contract có.
- [ ] Lỗi xung đột trạng thái (hai Staff thao tác cùng lúc) hiện thông báo và tải lại đơn.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments
