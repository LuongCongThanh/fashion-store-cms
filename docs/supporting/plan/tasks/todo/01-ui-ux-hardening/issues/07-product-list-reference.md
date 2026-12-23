# 07 — Phase 4.1: Product list làm reference cho archetype List

Status: ready-for-agent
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
