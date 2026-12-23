# 17 — Bảng trong màn Detail và luật thead dính

Status: needs-triage
Blocked by: —

`DESIGN.md` (Bảng nghiệp vụ) yêu cầu `thead` dính (`sticky top-0 z-10`). Bảng sản phẩm trong màn chi tiết Đơn hàng (`OrderItems.vue`, #191) không có thead dính. Thêm `sticky` vào đó cũng không đủ: bảng nằm trong khung `overflow-x-auto`, khung này thành vùng cuộn của `sticky`, nên khi cuộn cả trang thì header cột vẫn trôi đi. Đơn 30 dòng là thấy.

Cần chọn một trong hai, rồi áp cho mọi màn Detail (Order, sau này Product và Customer detail):

- Dùng `DataTable` (compact, thead dính) cho bảng trong Detail, chấp nhận khung bảng có chiều cao tối đa và cuộn riêng.
- Ghi vào `DESIGN.md` một ngoại lệ: bảng nằm trong màn Detail không cần thead dính, vì số dòng thường ít và trang tự cuộn.

Đây là thay đổi hợp đồng UI nên phải sửa `DESIGN.md` trước rồi mới sửa code.

Test: nếu chọn thead dính, E2E cuộn qua bảng 30 dòng và kiểm header cột vẫn trong viewport; nếu chọn ngoại lệ, không cần test mới.

## Comments

- 2026-12-23: bỏ `Blocked by: 09`. Issue chỉ cần `OrderItems.vue`, đã merge ở #191; phần còn mở của 09 (AC02, nút hành động) không đụng bảng. `DataTable` đã có sẵn thead dính và `max-h` nếu chọn phương án 1.
