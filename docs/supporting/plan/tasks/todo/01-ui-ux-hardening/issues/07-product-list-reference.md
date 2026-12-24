# 07 — Phase 4.1: Product list làm reference cho archetype List

Status: done
Blocked by: 05, 06

Áp archetype List lên `ProductListView`: page header, tab bộ lọc đã lưu (`<nav>` + `aria-current`, đếm qua badge `soft`), thanh lọc một dòng kèm chip, bảng compact có ảnh nhỏ (khi thiếu ảnh dùng ảnh giả theo `DESIGN.md`), phân trang.

Tham chiếu prototype A + tab của B (#42). Cần user duyệt trước khi rollout (#08).

Test: ProductListView spec cho tab đổi query, chip bỏ lọc, fixture xấu nhất không làm mất menu ⋯.

## Comments
- 2026-11-09: Tab bộ lọc đã lưu: cân nhắc `UDashboardToolbar` + `UNavigationMenu` ngang (như `settings.vue` của template). Ticket này quyết định thanh lọc nằm ở toolbar hay trong trang.
- 2026-11-09: Đã làm theo TDD trên branch `feat/product-list-reference`. Chọn `<nav>` + `RouterLink` thay cho `UDashboardToolbar`: tab là điều hướng URL thật và có `aria-current`; mỗi tab lấy số lượng từ list API với `pageSize=1`. Thanh lọc giữ trong trang, thêm chip bỏ từng lọc/xóa tất cả. Bảng thêm thumbnail 40px, placeholder khi thiếu ảnh, accessible name riêng cho menu từng dòng và ưu tiên cột mobile. `typecheck`, `lint`, 266 test đều xanh. Chờ user duyệt reference ở desktop + 375px, light/dark trước ticket 08.
- 2026-11-09: Sau code review, tách tab sang `ProductStatusPresets` presentational và `useProductStatusPresets` orchestration; count có skeleton và retry khi lỗi. `FilterBar` giữ một dòng có overflow riêng, chip dùng `UBadge soft primary`, giá chip đi qua formatter. `PRODUCT_STATUSES` là nguồn enum-like dùng chung cho schema/filter/tab. Các tab trong ticket này là preset theo trạng thái; chức năng user tự lưu/đặt tên bộ lọc ở `UseListState` (§S.1) vẫn là P5 ngoài phạm vi reference này.
- 2026-12-23: đối chiếu code trên `dev`. Hai comment 2026-11-09 ở trên tả bản trên branch `feat/product-list-reference` (#51), không còn đúng với code hiện tại: #66 đã gỡ `ProductStatusPresets`, `useProductStatusPresets` và số đếm theo tab; #190 thay tab bằng `UTabs` (`role="tab"`) đổi URL (`ProductFilters.vue`). Điều này trái `DESIGN.md` (tab đổi URL dùng `<nav>` + `RouterLink` + `aria-current`). `ProductListItem` không có ảnh, nên bảng không có thumbnail; `DESIGN.md` mở chi tiết ngay trong dòng (`ProductPreview.vue`). Thanh lọc có chip (`ActiveFilterTags`) nhưng `flex-wrap`, không giữ một dòng. Spec mới kiểm tên dài có `title`, chưa kiểm menu ⋯ với fixture xấu nhất.
- 2026-12-23 (user quyết): sửa code về `DESIGN.md`: tab trạng thái là `<nav>` + `RouterLink` + `aria-current`, bỏ số đếm theo tab (Backend chưa trả số đếm theo trạng thái). Status về `ready-for-agent`; user duyệt reference sau khi code khớp `DESIGN.md`.
- 2026-12-24 (user quyết): `DESIGN.md` ghi thêm ba điều: tab chỉ kèm số đếm khi API trả số đếm theo bộ lọc; cột menu ⋯ ghim ở mép phải khung bảng; chiều cao khung bảng chốt `100dvh - 16rem`. Thêm criterion CMS-UI-06.a, .b, .c.
- 2026-12-24: đã sửa code theo `DESIGN.md`.
  - Tab trạng thái: `SavedFilterTabs.vue` (`src/shared/components/list/`), là `<nav>` + `RouterLink`. `aria-current` được truyền tường minh vì `RouterLink` coi mọi link chỉ khác query là trang hiện tại. URL của tab lấy từ `useListState().filterLocation()`, cùng query với `setFilter`.
  - Thanh lọc dùng `FilterBar`: từ `sm` một dòng, cuộn trong thanh khi hẹp; dưới `sm` mỗi control một dòng, rộng hết thanh. Giá trị dài trong chip bị cắt và có `title`.
  - Bảng: tên danh mục cắt một dòng có `title`, cột ⋯ ghim mép phải. Danh sách API không trả ảnh, nên ảnh và ảnh giả (viền nét đứt, chữ viết tắt) nằm ở chi tiết mở trong dòng.
  - Ticket 08 dùng lại `SavedFilterTabs`, `filterLocation`, `FilterBar` + `ActiveFilterTags`, với các giới hạn sau:
    - Tab: Đơn hàng, Khách hàng, Tồn kho, Voucher có bộ lọc `status`; Tài khoản nội bộ không có. Đơn hàng có 9 trạng thái, mà `SavedFilterTabs` chưa tự cuộn tới tab đang chọn.
    - Chip của Đơn hàng đang hiện mã thô (VD `PENDING`), cần đổi sang nhãn đã dịch.
    - Cột ghim: Đơn hàng, Khách hàng, Voucher không có cột thao tác; Tồn kho chỉ có nút "Điều chỉnh" khi có quyền ghi. Khi có bảng thứ hai cần ghim, chuyển class từ `ProductTable.vue` sang `src/shared/components/table/` và thêm màu cho dòng đang chọn.
    - Đơn hàng có 8 control nên ở 375px thanh lọc cao 482px, đẩy bảng xuống dưới. Ở 640px và 1280px thân trang Đơn hàng cuộn ngang; lỗi này có từ trước.
  - Kiểm trình duyệt bằng API giả (chưa kiểm với Backend thật: không có tài khoản đăng nhập): `vi`/`en`, sáng/tối, 1280px và 375px, thêm 768px với dữ liệu dài nhất; bàn phím đi qua tab, ô tìm, bộ lọc, chip; menu ⋯ mở bằng Enter, đóng bằng Esc và trả focus.
  - Còn lại ngoài ticket: `TableLink` cắt tên dài nhưng không hiện dấu "…" vì ô bảng đặt `white-space: nowrap`; tên đầy đủ vẫn có ở `title`. Lỗi có từ trước, ở component dùng chung.
- 2026-12-24 (user quyết): duyệt màn này làm reference cho ticket 08. Dưới `sm` thanh lọc xếp dòng để thấy đủ mọi control, áp cả cho các list trong ticket 08. `DESIGN.md` và CMS-UI-06.b đã sửa theo. `FilterBar` là component chung nên Đơn hàng, Khách hàng, Tồn kho, Biến động tồn kho và Voucher cũng xếp dòng dưới `sm` ngay từ thay đổi này; từ `sm` trở lên không đổi.

## Kết quả

Giao qua PR [#224](https://github.com/LuongCongThanh/fashion-store-cms/pull/224). User đã duyệt màn này làm reference cho ticket 08 (2026-12-24).

- Tab trạng thái là `<nav>` + `RouterLink` với đúng một `aria-current="page"`, không có số đếm vì API không trả. Bằng chứng: TC-PRL-001, CMS-UI-06.a.
- Thanh lọc một dòng từ `sm`, xếp dòng dưới `sm`; mỗi bộ lọc có chip bỏ riêng. Bằng chứng: TC-PRL-002, CMS-UI-06.b.
- Bảng compact, cột ⋯ ghim mép phải, tên danh mục dài bị cắt và có `title`. Ảnh và ảnh giả nằm ở chi tiết mở trong dòng vì danh sách API không trả ảnh. Bằng chứng: TC-PRL-003, CMS-UI-06.c.
- `DESIGN.md` đã ghi các quyết định mới về tab, thanh lọc, cột ghim và chiều cao bảng.

Chưa kiểm: màn trên Backend thật; mọi lượt kiểm trình duyệt dùng API giả. Giới hạn khi áp cho list khác nằm ở comment 2026-12-24 phía trên.
