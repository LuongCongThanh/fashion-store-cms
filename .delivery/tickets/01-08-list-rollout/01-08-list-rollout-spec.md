# 01-08-list-rollout: Rollout archetype List — Spec

|  |  |
| --- | --- |
| Ticket | [01-08-list-rollout](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/08-list-rollout.md) |
| Linked docs | issue 07 (`9c115c26`) / spec.md thư mục 01 (`e8aa61f2`) / DESIGN.md (`10a59678`) |
| API contract | OpenAPI v0.22.0, `/api/v1/admin/customers`, `vouchers`, `staff` (`948fad9f`); đơn hàng và tồn kho còn `pending-api` |
| External status | Không API nào trả số đếm theo trạng thái; `staff` không nhận bộ lọc |

## 1. What the ticket does

Áp mẫu danh sách Sản phẩm (ticket 07, user duyệt 2026-12-24) cho năm list: Đơn hàng, Khách hàng, Tồn kho, Voucher, Tài khoản nội bộ. Không đổi API, route hay quyền.

**Phụ thuộc khi ship:** nhánh bắt đầu từ `a2669a3` (đầu nhánh ticket 07, PR #224 chưa merge), không phải `origin/dev`. PR của ticket này chỉ mở được sau khi 07 vào `dev`; khi đó phiên chính cập nhật nhánh. Mọi diff lấy so với `a2669a3`.

Ngoài phạm vi: Lịch sử tồn kho, bảng đơn trong chi tiết Khách hàng, Màu, Kích cỡ; bộ lọc user tự lưu; thao tác hàng loạt; nút "Cột hiển thị"; thêm bộ lọc cho Tài khoản nội bộ.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Áp pattern của 07 cho list Order | local | — | Tab, thanh lọc kèm chip đã dịch, gom bộ lọc phụ, bảng | OrderListView; CMS-UI-02.a, CMS-UI-06.a, .b | — |
| AC02 | Áp pattern của 07 cho list Customer | local | Lọc `q`, `status` | Tab, chip, cắt tên và email dài | CustomerListView; CMS-CUS-02.a, CMS-UI-06.a, .b | — |
| AC03 | Áp pattern của 07 cho list Inventory | local | — | Tab, chip, ghim cột "Điều chỉnh" | InventoryListView; CMS-UI-06.a, .b | — |
| AC04 | Áp pattern của 07 cho list Voucher | local | Lọc `q`, `status` | Tab, chip, ưu tiên cột ở mobile | VoucherListView; CMS-UI-06.a, .b | — |
| AC05 | Áp pattern của 07 cho list Internal account | local | Không nhận bộ lọc | Chỉ ưu tiên cột ở mobile; không tab, không thanh lọc | InternalAccountListView; CMS-ACC-02.a | — |
| AC06 | Exception nào có tính tái dùng thì ghi vào `DESIGN.md` | local | — | Ghi các luật ở Q4 | DESIGN.md | — |

To code: AC01, AC02, AC03, AC04, AC05, AC06. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /api/v1/admin/customers`, `/vouchers`, `/staff` | Không đổi | `page`, `limit`; hai endpoint đầu thêm `q`, `status` | AC02, AC04, AC05 |
| `GET /orders`, `GET /inventory` (pending) | Không đổi | Chỉ kiểm bằng API giả | AC01, AC03 |

New errors to handle: none.

## 4. Screens / modules

Đo trên `a2669a3` (API giả, dữ liệu dài, 375/640/768/1280px):

- **Đơn hàng, chip "undefined":** khi không lọc gì, trang vẫn hiện bảy chip như "Trạng thái: undefined". `OrderListView.vue` chỉ loại giá trị rỗng, không loại `undefined`. Hàng chip nằm ngoài `FilterBar` nên thân trang rộng 1060px trong khung 928px: đây là nguyên nhân trang cuộn ngang ở 640, 768 và 1280px.
- **Đơn hàng, thanh lọc:** từ 640px ô tìm co còn 46px, ba ô cuối nằm ngoài khung; ở 375px cao 482px. Ngày tạo hiện chuỗi ISO thô, tên khách không cắt.
- **Tab Đơn hàng:** 10 tab rộng 1025px (vi), 1106px (en), hơn khung 928px ở 1280px, nên tab cuối bị khuất khi mở từ link.
- **Khách hàng:** email dài đẩy Trạng thái ra ngoài khung ở 1280px; ở 375px tên dài cũng vậy.
- **Tồn kho:** SKU dài làm nút "Điều chỉnh" bị cắt ở 1280px và nằm ngoài khung ở 768, 640, 375px. Mỗi dòng một nút `primary` solid, trái `DESIGN.md`.
- **Voucher, Tài khoản nội bộ:** ở 375px cột Trạng thái nằm ngoài khung; ở 1280px Tài khoản nội bộ đã vừa.

Loading, error, empty của bảng giữ nguyên.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Gom bộ lọc Đơn hàng thế nào (sau khi tab thay ô Trạng thái còn 7 control) | A) tìm, Thanh toán, nút "Bộ lọc khác" B) chỉ gom dưới `sm` C) không gom | A: 375px còn 162px (B 102, C 422); ở 1280px thấy đủ, B và C thì không | A: "Bộ lọc khác (n)" ở mọi độ rộng, bộ lọc phụ mở thành hàng thứ hai | user, G1 2026-12-24 | DESIGN.md |
| Q2 | AC01, AC02, AC03, AC04 | Tab đã lọc trạng thái, có giữ ô chọn Trạng thái không | a) bỏ ô, sửa một test của Khách hàng sang bấm tab b) giữ cả hai | a: như Sản phẩm; test giữ nguyên các assertion về URL và request | a: bỏ ô chọn Trạng thái ở bốn list; test Khách hàng bấm tab, giữ assertion URL và request | user, G1 2026-12-24 | no |
| Q3 | AC01, AC02, AC03, AC04, AC05 | Thiếu criterion cho bộ lọc gom và cột ở mobile | a) thêm CMS-UI-06.d, .e b) không thêm | a: lời văn hai dòng ở plan mục 1 | a: thêm CMS-UI-06.d và .e, bắt đầu bằng `Not assessed` | user, G1 2026-12-24 | no |
| Q4 | AC06 | Ghi exception nào vào DESIGN.md | a) bốn luật ở plan mục 1 b) bớt luật | a: mỗi luật áp được cho list khác | a: ghi cả bốn luật | user, G1 2026-12-24 | DESIGN.md |
| Q5 | AC01 | Chip "undefined" và cuộn ngang có thuộc ticket không | sửa / ticket riêng | Sửa: chip là phần của pattern | Sửa trong AC01 | default: rules.md, dòng code hiển thị kết quả của AC | no |
| Q6 | AC02, AC04 | `TableLink` cắt tên dài không có "…" | sửa component chung / bọc `truncate` tại bảng | Bọc tại bảng: không đổi Dashboard và Sản phẩm | Bọc như `InternalAccountTable`; `TableLink` giữ nguyên | default: narrowest style fix | no |
| Q7 | AC03 | Hai bảng cần cột ghim | dùng chung / chép class | Dùng chung | `columnMeta.ts` ở `src/shared/components/table/` | issue 07, comment 2026-12-24 | no |
| Q8 | AC03 | Cuối dòng Tồn kho chỉ có một thao tác | nút có chữ / menu ⋯ | Nút có chữ: ít một lần bấm | `soft` `xs`, `aria-label` kèm SKU | default: DESIGN.md mục Button | no |
| Q9 | AC01, AC02, AC04, AC05 | Dưới `sm` giữ cột nào | tiền / trạng thái | Trạng thái: Khách hàng đang giữ cột này | Cột mã hoặc tên và Trạng thái; Tồn kho thêm cột ghim | default: DESIGN.md "Ưu tiên cột ở `sm`" | no |
| Q10 | AC01, AC03, AC04 | Quyền pending chặn E2E vào màn | `/me` riêng trong spec / sửa `MockApi.ts` | `/me` riêng | `MockApi.ts` giữ nguyên | default: tiền lệ 01-12 Q9, 17-06 Q4 | no |
| Q11 | AC01, AC02, AC03, AC04, AC05 | Có theo kích thước lớn của Sản phẩm không | có / không | Không | Giữ mật độ compact và lề hiện tại | DESIGN.md mục Layout | no |
| Q12 | AC01, AC02, AC03, AC04 | Số đếm trên tab; control dưới `sm` | — | — | Tab không số đếm; control xếp dòng, rộng hết thanh | user, 2026-12-24 | DESIGN.md |
| Q13 | AC03 | Dưới 640px Tồn kho không còn chỗ xem số lượng | dòng phụ dưới SKU / giữ như cũ | Dòng phụ: không thêm cột | "Khả dụng: <số>" nhỏ dưới SKU, chỉ dưới 640px | user, 2026-12-24 (review, Q5) | no |
| Q14 | AC01, AC02, AC03, AC04 | Vị trí cột Trạng thái | cả bốn list / chỉ Khách hàng, Voucher | Cả bốn: để sau thì ra ngoài khung ở 640px | Ngay sau cột tên hoặc mã ở cả bốn list | user, 2026-12-24 (review, Q6) | no |
| Q15 | AC06 | DESIGN.md nói có nút "Cột hiển thị", chưa list nào có | sửa câu / làm nút | Sửa câu | Cột ẩn xem ở màn rộng hơn hoặc trang chi tiết; chưa list nào có nút | user, 2026-12-24 (review, Q7) | DESIGN.md |
| Q16 | AC05 | Trạng thái của Tài khoản nội bộ ngoài khung ở 640, 768px | chuyển / giữ | Chuyển: như bốn list kia | Trạng thái đứng ngay sau Tên | user, 2026-12-24 (review) | no |
| Q17 | AC06 | 640px không đủ chỗ cho cả thanh lọc trên một dòng | sửa câu chữ / sửa code | Sửa câu chữ | Control một dòng; chip, nút xoá lọc thiếu chỗ thì xuống dòng riêng | user, 2026-12-24 (review) | DESIGN.md |

New glossary terms: none.
