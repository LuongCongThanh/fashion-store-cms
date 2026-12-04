# 04 — Tồn kho trên API thật

Status: needs-triage
Blocked by: 02
Cross-repo blocked by: be-demo#65

Work Item `P2-INV-CMS`.

## Công việc

Slice 06/12 đã hoàn tất. Contract hiện pin (`openapi-v0.9.0`) có API tồn kho theo Biến thể, điều chỉnh và kiểm kê, nhưng chưa có API danh sách tồn theo Biến thể hoặc lịch sử biến động; chờ Backend Ticket 65 phát hành các operation còn thiếu rồi pin Contract Version đó và nối màn hình Inventory.

## Tiêu chí hoàn tất

- [ ] Danh sách tồn theo Biến thể có lọc; hiện Tồn kho, Hàng chờ xuất và Số lượng bán được (BR-INV-02, BR-INV-10).
- [ ] Điều chỉnh tồn có lý do; giảm vượt Số lượng bán được thì hiện lỗi kèm số tối đa giảm được (BR-INV-11).
- [ ] Kiểm kê: nhập số đếm, xác nhận, xem chênh lệch (BR-INV-12).
- [ ] Lịch sử thay đổi tồn kho hiện loại, số lượng, đơn liên quan và người thực hiện (BR-INV-09).
- [ ] Quyền Staff/Admin và lỗi validation hiện đúng.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments
