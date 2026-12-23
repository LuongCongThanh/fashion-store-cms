# 04 — Tồn kho trên API thật

Status: needs-triage
Blocked by: 02
Cross-repo blocked by: be-demo#51

## Công việc

Slice 06/12 đã hoàn tất. Contract hiện pin (`openapi-v0.14.1`) có API tồn kho theo Biến thể, điều chỉnh và kiểm kê, nhưng chưa có API danh sách tồn theo Biến thể hoặc lịch sử biến động; chờ Backend Ticket 65 phát hành các operation còn thiếu rồi pin Contract Version đó và nối màn hình Inventory.

## Tiêu chí hoàn tất

- [ ] Danh sách tồn theo Biến thể có lọc; hiện Tồn kho, Hàng chờ xuất và Số lượng bán được (BR-INV-02, BR-INV-10).
- [ ] Điều chỉnh tồn có lý do; giảm vượt Số lượng bán được thì hiện lỗi kèm số tối đa giảm được (BR-INV-11).
- [ ] Kiểm kê: nhập số đếm, xác nhận, xem chênh lệch (BR-INV-12).
- [ ] Lịch sử thay đổi tồn kho hiện loại, số lượng, đơn liên quan và người thực hiện (BR-INV-09).
- [ ] Quyền Staff/Admin và lỗi validation hiện đúng.
- [ ] Report ghi Contract Version, lệnh và kết quả.

## Comments

- 2026-12-23: đối chiếu blocker. Backend Ticket 65 đã `wontfix`, vì yêu cầu được gộp vào [Ticket 51](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/supporting/plan/tasks/done/51-order-stock-movements-and-inventory-history.md) (quyết định ngày 2026-12-15). Ticket 51 đã `done`, nên dòng `Cross-repo blocked by` đổi từ be-demo#65 sang be-demo#51. Contract `openapi-v0.22.0` mà CMS đang pin đã có `/api/v1/admin/inventory`, `/admin/inventory/movements`, điều chỉnh và kiểm kê. Code CMS vẫn gọi `src/modules/inventory/lib/api/inventory.pending-api.ts`. Phần "Công việc" ở trên viết theo `openapi-v0.14.1`; triage cần viết lại. Còn chờ issue 02.
