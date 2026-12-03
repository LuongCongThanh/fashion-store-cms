# 05 — Nghiệm thu quản lý Voucher trên API thật

Status: needs-triage
Blocked by: 02
Cross-repo blocked by: cms#06/10, cms#09/03

Work Item `P2-VCH-CMS` (Phase 2, Feature F07 "Staff manages Vouchers").

## Công việc

Sau khi Vouchers đã chuyển cấu trúc (06/10), chạy toàn bộ màn hình Voucher của CMS trên Backend thật theo Contract Version đang pin và ghi bằng chứng. Endpoint: `GET`/`POST /admin/vouchers`, `GET`/`PATCH`/`DELETE /admin/vouchers/{id}` (có từ `openapi-v0.7.0`).

## Tiêu chí hoàn tất

- [ ] Tạo Voucher giảm theo % (có và không có mức giảm tối đa) và giảm số tiền cố định (BR-VCH-03); nhập điều kiện thời gian hiệu lực, giá trị đơn tối thiểu, tổng lượt, lượt mỗi Người mua (BR-VCH-04); lỗi validation của Backend hiện đúng trường.
- [ ] Mã nhập thường được lưu và hiện chữ in hoa; mã trùng (không phân biệt hoa thường) hiện lỗi trùng (BR-VCH-09).
- [ ] Voucher chưa có lượt dùng: sửa và xoá được. Đã có lượt dùng: mã không đổi, chỉ sửa được thời gian kết thúc và tổng lượt, xoá bị chặn; CMS hiện đúng lỗi Backend trả về (BR-VCH-11).
- [ ] Danh sách: tìm, lọc, phân trang, URL giữ trạng thái; trạng thái loading, rỗng, lỗi và không đủ quyền có test.
- [ ] Staff không có quyền Voucher không thấy menu; gọi thẳng URL bị 403; thao tác ghi bị Backend từ chối hiện lỗi quyền.
- [ ] Mọi call-site Voucher dùng kiểu sinh từ contract đang pin (`typed` trong [checklist operation](../../../done/06-cms-architecture-design/api-contract-checklist.md)), không `as` DTO; code chạy thật không dùng mock.
- [ ] Report ghi lệnh, Contract Version, môi trường và kết quả từng mục.

## Comments
