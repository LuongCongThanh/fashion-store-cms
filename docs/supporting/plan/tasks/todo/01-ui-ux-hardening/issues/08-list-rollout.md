# 08 — Phase 4.1: rollout archetype List

Status: done
Blocked by: 07

Áp pattern của #07 cho list Order, Customer, Inventory, Voucher và Internal account. Exception nào có tính tái dùng thì ghi vào `DESIGN.md` hoặc inventory.

Test: spec hiện có của từng list vẫn xanh.

## Comments

- 2026-12-24: hết blocker, 07 đã `done` (PR #224) và user đã duyệt reference. Phần dùng lại được và giới hạn của từng list nằm ở `## Comments` của [issue 07](07-product-list-reference.md). User chấp nhận thanh lọc Đơn hàng cao 482px ở 375px cho tới ticket này.
- 2026-12-24 (user quyết): bộ lọc phụ của Đơn hàng nằm sau nút "Bộ lọc khác (n)" ở mọi độ rộng; bỏ ô chọn Trạng thái ở Đơn hàng, Khách hàng, Tồn kho, Voucher vì tab đã lọc; thêm bốn luật vào `DESIGN.md` và hai criterion CMS-UI-06.d, .e.
- 2026-12-24 (user quyết sau review): dưới 640px Tồn kho hiện "Khả dụng: <số>" thành dòng phụ dưới SKU; cột Trạng thái đứng ngay sau cột tên hoặc mã ở Đơn hàng, Khách hàng, Tồn kho, Voucher; sửa câu về nút "Cột hiển thị" trong `DESIGN.md` vì chưa list nào có nút này.
- 2026-12-24 (user quyết sau review vòng 1): Tài khoản nội bộ cũng chuyển cột Trạng thái lên ngay sau Tên; sửa lời văn thanh lọc trong `DESIGN.md` và CMS-UI-06.b: từ `sm` các control nằm trên một dòng, chip và nút xoá lọc không đủ chỗ thì xuống dòng riêng.
- 2026-12-24: đã áp pattern của 07.
  - Đơn hàng, Khách hàng, Tồn kho, Voucher có tab trạng thái, thanh lọc kèm chip và nút xoá lọc. Tài khoản nội bộ không có tab và thanh lọc vì API không nhận bộ lọc.
  - Đơn hàng: chip chỉ hiện khi có giá trị, dùng nhãn đã dịch, ngày và tiền đã định dạng. Trước đó chip in "undefined" khi chưa lọc và làm thân trang cuộn ngang.
  - `SavedFilterTabs` tự cuộn để tab đang chọn nằm trong khung, kể cả khi font tải xong hoặc đổi ngôn ngữ.
  - Tồn kho: nút "Điều chỉnh" ghim mép phải, tên nút kèm SKU. Class ghim và class ưu tiên cột dùng chung với Sản phẩm ở `src/shared/components/table/columnMeta.ts`.
  - Cả năm list: cột Trạng thái đứng ngay sau cột tên hoặc mã, vì đứng sau các cột rộng thì bị đẩy khỏi khung ở 640px (Voucher cả ở 1280px).
  - Thanh lọc từ 640px: các control nằm trên một dòng; chip không đủ chỗ thì xuống dòng riêng, không bị cắt ở mép thanh.
  - Dưới `sm`: cột mã hoặc tên nhận phần rộng còn lại và tự cắt, nên Trạng thái luôn thấy đủ trong cả tiếng Việt và tiếng Anh.
  - Kiểm trình duyệt bằng API giả (chưa kiểm với Backend thật): `vi`/`en`, sáng/tối, 1280px và 375px, thêm 768px và 640px với dữ liệu dài nhất; bàn phím đi qua tab, bộ lọc, chip, "Bộ lọc khác", "Điều chỉnh". Danh sách Sản phẩm có computed style giống hệt trước khi sửa ở 18 trạng thái; ảnh chỉ lệch vài pixel ngẫu nhiên ở góc bo, hai lần chụp cùng một code cũng lệch như vậy.
  - Còn lại: ở 1280px với dữ liệu dài nhất, cột cuối của Đơn hàng (Ngày tạo), Voucher (Thời gian) và Khách hàng (Ngày tạo, chỉ tiếng Anh) bị cắt, phải cuộn trong bảng. Ở 375px, số tồn từ năm chữ số làm dòng "Khả dụng" xuống thêm một dòng. Danh sách Sản phẩm (có sẵn, không sửa ở đây): từ tìm kiếm dài làm chip ra ngoài thanh lọc ở 640 và 1280px; cột "Updated" tiếng Anh bị cắt 9px ở 1280px. Màn Đơn hàng và Tồn kho còn gọi `pending-api` (Contract đã có `/admin/orders` và `/admin/inventory`, code chưa nối) nên chỉ kiểm bằng API giả.

## Kết quả

Giao qua PR [#227](https://github.com/LuongCongThanh/fashion-store-cms/pull/227).

- Đơn hàng, Khách hàng, Tồn kho, Voucher có tab trạng thái, thanh lọc kèm chip và nút xoá lọc; Đơn hàng gom năm bộ lọc phụ sau nút "Bộ lọc khác". Bằng chứng: TC-LST-001 tới 007, 012 tới 014; CMS-UI-06.d.
- Cả năm list có cột Trạng thái ngay sau tên hoặc mã và ẩn bớt cột dưới 640px. Bằng chứng: TC-LST-005 tới 011; CMS-UI-06.e.
- `DESIGN.md` có thêm bốn luật dùng lại được và sửa lời văn về thanh lọc, nút "Cột hiển thị".

CMS-UI-06.b là `PARTIAL`: ở Product list, từ tìm kiếm dài vẫn đẩy chip ra ngoài thanh lọc ở 640 và 1280px (có từ trước).

Chưa kiểm: Backend thật; mọi lượt chạy dùng API giả.
