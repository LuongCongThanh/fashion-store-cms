# 01-07-product-list-reference: Product list làm reference cho archetype List — Spec

|  |  |
| --- | --- |
| Ticket | [01-07-product-list-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/07-product-list-reference.md) |
| Linked docs | spec.md thư mục 01 (`e8aa61f2`) / DESIGN.md (`bcceda38`) |
| API contract | OpenAPI v0.22.0, `/api/v1/admin/products` và `/{id}` (`b9f820f3`) |
| External status | Backend không trả số đếm theo trạng thái, không trả ảnh trong danh sách |

## 1. What the ticket does

Đưa `ProductListView` về đúng archetype List của `DESIGN.md` để ticket 01-08 áp lại cho các list khác. User quyết 2026-12-23: tab trạng thái là `<nav>` + `RouterLink` + `aria-current`, không có số đếm.

Đã đạt trên HEAD, chỉ giữ: page header, phân trang, kích thước riêng của Sản phẩm (đo: lề 24/16px, dòng 52px, chữ 15px, tiêu đề cột 44px/13px, ô tìm 360×40px).

Ngoài phạm vi: rollout 01-08; bộ lọc user tự lưu; checkbox và thao tác hàng loạt (Backend chưa có); màn Danh mục.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Tab trạng thái là `<nav>` + `RouterLink` + `aria-current`, bỏ số đếm; tab đổi query | local | Lọc theo `status` | Thay `UTabs` bằng nhóm link dùng chung | ProductListView; CMS-UI-02.a, CMS-UI-06.a | — |
| AC02 | Thanh lọc một dòng kèm chip; chip bỏ lọc | local | — | Dùng `FilterBar`, chip nằm trong thanh, chip dài bị cắt có `title` | ProductFilters; CMS-UI-06.b | — |
| AC03 | Bảng compact có ảnh nhỏ, thiếu ảnh dùng ảnh giả; fixture xấu nhất không làm mất menu ⋯ | local | Ảnh chỉ có ở `GET /{id}` | Cắt tên danh mục, ghim cột ⋯, ảnh giả trong chi tiết tại dòng | ProductTable, ProductPreview; CMS-UI-06.c | — |

To code: AC01, AC02, AC03. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /api/v1/admin/products` | Không đổi | `status`, `q`, `categoryId`, `page`, `limit`; dòng không có ảnh | AC01, AC02 |
| `GET /api/v1/admin/products/{id}` | Không đổi | `images[].url` có thể `null` | AC03 |

New errors to handle: none.

## 4. Screens / modules

Lỗi đo trên HEAD (API giả, dữ liệu dài):

- **⋯ ra ngoài khung bảng:** ở 1280px nút nằm ở x=1500 trong khi khung kết thúc ở 1256; ở 768px là 1244 so với 744. Nguyên nhân: tên danh mục không bị cắt.
- **Thanh lọc:** khi có chip thì xuống dòng thứ hai; ở 768px và 375px chip rộng 746px làm thân trang cuộn ngang.
- **Ảnh giả:** `ProductPreview` hiện icon, trái mục "Ảnh sản phẩm".
- **Bẫy `RouterLink`:** link chỉ khác query đều tự nhận `aria-current="page"` (đã chạy thử); phải truyền `aria-current` tường minh, `undefined` cho tab không chọn.

Loading / error / empty của bảng giữ nguyên.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | DESIGN.md bắt mỗi tab kèm số đếm, API không có | a) ghi ngoại lệ b) giữ câu cũ | a: không có số đếm từ API thì tab chỉ có nhãn | a: chỉ kèm số đếm khi API trả số đếm theo bộ lọc; không gọi thêm list API để đếm | user, G1 2026-12-24 | DESIGN.md |
| Q2 | AC03 | DESIGN.md hẹn ticket 07 chốt chiều cao bảng `100dvh - 16rem` | a) giữ 16rem, bỏ chữ "tạm" b) giảm cho vừa trang | a: đổi sẽ ảnh hưởng mọi bảng; ở 375px bảng quá thấp | a: giữ `100dvh - 16rem`, bỏ chữ "tạm, chốt ở ticket 07" | user, G1 2026-12-24 | DESIGN.md |
| Q3 | AC03 | Ở 640–1279px bảng vẫn cuộn ngang, ⋯ nằm ngoài khung | a) ghim cột ⋯ và ghi DESIGN.md b) chỉ cắt tên danh mục | a: story 20 yêu cầu ⋯ không bị đẩy khỏi màn | a: ghim cột ⋯ ở bảng Sản phẩm và ghi luật vào DESIGN.md | user, G1 2026-12-24 | DESIGN.md |
| Q4 | AC01, AC02, AC03 | Chưa có criterion cho tab, thanh lọc, menu ⋯ | a) thêm CMS-UI-06.a, .b, .c b) không thêm | a: mỗi AC một dòng, `Not assessed` đến khi verify | a: thêm CMS-UI-06.a, .b, .c | user, G1 2026-12-24 | no |
| Q5 | AC01 | `RouterLink` đặt ở đâu | shared / products | Shared: 01-08 dùng lại cho 4 list có `status` | `SavedFilterTabs.vue` ở `src/shared/components/list/`, nhận `to` đã dựng | default: module-boundaries.md; tiền lệ `TableLink` | no |
| Q6 | AC01 | Ai dựng URL của tab | `useListState` / view tự ghép query | `useListState`: cùng luật về trang 1 với `setFilter` | Thêm `filterLocation(key, value)`, `setFilter` giữ nguyên | default: navigation.md (useListState sở hữu URL) | no |
| Q7 | AC02 | Tab đã chỉ trạng thái, có giữ chip trạng thái không | giữ / bỏ | Giữ: DESIGN.md hiện mọi lọc đang bật | Giữ chip trạng thái | default: shipped behaviour stands; spec hiện có | no |
| Q8 | AC02 | Một dòng ở 375px | cuộn trong thanh / xếp dọc | Cuộn trong thanh như 5 bộ lọc khác | Dùng `FilterBar` nguyên trạng | default: DESIGN.md "Thanh lọc"; `FilterBar.vue` | no |
| Q9 | AC03 | Danh sách không có ảnh | chi tiết tại dòng / gọi API từng dòng | Chi tiết tại dòng | Ảnh và ảnh giả chỉ ở `ProductPreview` | default: DESIGN.md mục Layout, "Sản phẩm và Danh mục" | no |
| Q10 | AC02 | Ở 375px ô Danh mục bị khuất trong thanh một dòng | xếp dòng dưới `sm` / giữ một dòng | Xếp dòng | Dưới `sm` mỗi control một dòng, rộng hết thanh; thay Q8 | user, 2026-12-24 | DESIGN.md |
| Q11 | AC02 | Đơn hàng có 8 control, thanh lọc cao 482px ở 375px | chấp nhận / thu gọn ngay | Chấp nhận tới 01-08 | Giữ xếp dòng; 01-08 xem lại | user, G2 2026-12-24 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/shared/components/list/SavedFilterTabs.vue` (mới) + `SavedFilterTabs.spec.ts` (mới); `src/shared/composables/useListState.ts` + `useListState.spec.ts`; `src/modules/products/ProductListView.vue` + `ProductListView.spec.ts`; `src/i18n/locales/vi.json`, `en.json`; `DESIGN.md` | View dựng `items {key, label, to, current}`; focus ring không bị khung cuộn cắt | Đúng một tab có `aria-current`; tab đổi `status`, về trang 1, giữ lọc khác; `filterLocation` khớp `setFilter` | `e2e/ProductList.spec.ts` (mới) `TC-PRL-001` | — | — |
| AC02 | `src/modules/products/lib/components/ProductFilters.vue`; `src/shared/components/list/ActiveFilterTags.vue`, `FilterBar.vue` | Bỏ `UTabs`; ô tìm, select, chip trong `FilterBar`: một dòng từ `sm`, xếp dòng dưới `sm` | Chip bỏ một lọc, giữ lọc khác; chip dài có `title`; xoá hết | `TC-PRL-002` | — | — |
| AC03 | `src/modules/products/lib/components/ProductTable.vue`, `ProductPreview.vue` | Danh mục `truncate` + `title`; cột ⋯ `sticky right-0`; ảnh giả viền nét đứt + chữ viết tắt | Fixture xấu nhất: mỗi dòng còn nút ⋯ có tên riêng, mở được; ảnh `null` hiện chữ viết tắt | `TC-PRL-003` | — | — |

Strings / locale keys: `common.statusTabs` ("Lọc theo trạng thái" / "Filter by status"). Loading / error / empty: không đổi. Shared-environment writes: none.

Shared files: `useListState.ts` (thêm hàm, 8 view dùng), `ActiveFilterTags.vue` (Order, Product; cắt giá trị dài, xuống dòng dưới `sm`), `FilterBar.vue` (5 list khác cũng xếp dòng dưới `sm`), hai file locale (thêm khoá), `docs/canonical/testing/traceability.md`. Khi đóng: `docs/supporting/plan/README.md`, `08-list-rollout.md`.

Test cũ phải sửa: `ProductListView.spec.ts` tìm `[role="tab"]` "Bản nháp"; đổi sang link trong `nav`. Không E2E nào bấm tab của màn này (`ProductEditor`, `UiAudit` bấm tab trang sửa).

E2E: `TC-PRL-001` bấm tab và Enter đổi URL, request, `aria-current`, Back khôi phục; `TC-PRL-002` thanh lọc một dòng ở 1280 và 640px, xếp dòng và thấy đủ ở 375px, trang không cuộn ngang, bỏ từng chip; `TC-PRL-003` ⋯ nằm trong khung và mở được ở 1280, 768, 375px.

Browser check: API giả (đăng nhập Backend local chưa được duyệt), Admin; `vi`/`en` × sáng/tối × 1280/375px, bàn phím qua tab, chip, ⋯. Không ghi gì. Quyền không đổi nên không thử vai trò bị từ chối.
