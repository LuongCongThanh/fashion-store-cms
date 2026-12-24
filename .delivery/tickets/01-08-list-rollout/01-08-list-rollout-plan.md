# 01-08-list-rollout: Plan

Spec: [01-08-list-rollout-spec.md](01-08-list-rollout-spec.md) (decisions and questions: spec section 5). Mode: full.

Plan theo quyết định của user ở G1 và sau review (Q13–Q17), 2026-12-24.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01 | `OrderListView.vue`, `OrderFilters.vue`, `OrderTable.vue`, `SavedFilterTabs.vue`, `format.ts` | `OrderListView.spec.ts`, `format.spec.ts` | TC-LST-001, TC-LST-002, TC-LST-003, TC-LST-010, TC-LST-012 | — |
| S2 | AC03 | `InventoryListView.vue`, `InventoryFilters.vue`, `InventoryTable.vue`, `columnMeta.ts`, `ProductTable.vue` | `InventoryListView.spec.ts` | TC-LST-004, TC-LST-005, TC-LST-013 | S1 |
| S3 | AC02, AC04, AC05, AC06 | View, bộ lọc và bảng của Khách hàng, Voucher, Tài khoản nội bộ; `DESIGN.md` | `CustomerListView.spec.ts`, `VoucherListView.spec.ts`, `InternalAccountListView.spec.ts` | TC-LST-006, TC-LST-007, TC-LST-008, TC-LST-009, TC-LST-011, TC-LST-014 | S1, S2 |

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/orders/OrderListView.vue`, `src/modules/orders/lib/components/OrderFilters.vue`, `src/modules/orders/lib/components/OrderTable.vue`, `src/shared/components/list/SavedFilterTabs.vue`, `src/shared/formatting/format.ts`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json`, `e2e/ListRollout.spec.ts` (new), `e2e/ListLayout.ts` (new), `e2e/ProductList.spec.ts` | Tab trạng thái; chip trong thanh, chỉ khi có giá trị, dùng nhãn đã dịch, ngày và tiền đã định dạng; Từ ngày, Đến ngày, Khách hàng, Tổng tối thiểu, Tổng tối đa nằm ở `FilterBar` thứ hai, ẩn bằng `v-show`, nút có `aria-expanded`, `aria-controls`; tên khách cắt có `title`, Ngày tạo đã định dạng; Trạng thái đứng ngay sau mã | `orders.moreFilters` ("Bộ lọc khác" / "More filters"), `orders.moreFiltersActive` ("Bộ lọc khác ({count})" / "More filters ({count})") | Không đổi |
| AC02 | `src/modules/customers/CustomerListView.vue`, `src/modules/customers/lib/components/CustomerFilters.vue`, `src/modules/customers/lib/components/CustomerTable.vue` | Tab, chip, nút xoá lọc; tên và email cắt một dòng có `title`; Trạng thái đứng ngay sau Tên | — | Không đổi |
| AC03 | `src/modules/inventory/InventoryListView.vue`, `src/modules/inventory/lib/components/InventoryFilters.vue`, `src/modules/inventory/lib/components/InventoryTable.vue`, `src/modules/inventory/lib/schemas/inventory.schema.ts`, `src/shared/components/table/columnMeta.ts` (new), `src/modules/products/lib/components/ProductTable.vue` | Tab, chip; SKU mono, cắt có `title`, dưới `sm` kèm dòng "Khả dụng: <số>"; Trạng thái đứng ngay sau SKU; số căn phải, có dấu phân cách; cột "Điều chỉnh" ghim mép phải; nút "Lịch sử tồn kho" thành `neutral outline` | — | Không đổi |
| AC04 | `src/modules/vouchers/VoucherListView.vue`, `src/modules/vouchers/lib/components/VoucherFilters.vue`, `src/modules/vouchers/lib/components/VoucherTable.vue`, `src/modules/vouchers/lib/schemas/voucher.schema.ts` | Tab, chip; mã cắt có `title`; Trạng thái đứng ngay sau Mã; dưới `sm` còn Mã và Trạng thái | — | Không đổi |
| AC05 | `src/modules/accounts/lib/components/InternalAccountTable.vue` | Dưới `sm` còn Tên và Trạng thái; Trạng thái đứng ngay sau Tên | — | Không đổi |
| AC06 | `DESIGN.md` | Bốn luật bên dưới; sửa câu về nút "Cột hiển thị" (Q15) và thanh lọc (Q17) | — | — |

Docs: `docs/canonical/testing/traceability.md`.

**Luật đề xuất cho `DESIGN.md` (Q4):**

1. Thanh lọc có hơn bốn control (không tính tab): giữ ô tìm và bộ lọc hay dùng nhất; phần còn lại nằm sau nút "Bộ lọc khác" kèm số đang bật, mở thành hàng thứ hai. Bộ lọc đang ẩn vẫn có chip.
2. API không nhận bộ lọc thì list bỏ tab và thanh lọc (Tài khoản nội bộ).
3. Tab đang chọn luôn nằm trong khung nhìn khi nhóm tab phải cuộn.
4. Dòng chỉ có một thao tác thì dùng nút có chữ (`soft`, `xs`) thay menu ⋯; cột vẫn ghim mép phải.

**Dòng đề xuất cho traceability (Q3), trạng thái đầu `Not assessed`, lớp C, E:**

- `CMS-UI-06.d`: List có hơn bốn bộ lọc giữ bộ lọc phụ sau nút "Bộ lọc khác" có `aria-expanded` và số đang bật; mở ra thấy đủ ở 375px; bộ lọc đang ẩn vẫn có chip.
- `CMS-UI-06.e`: Dưới 640px mỗi list chỉ hiện cột mã hoặc tên, Trạng thái và cột thao tác; với dữ liệu dài nhất các cột này nằm trong khung ở 375px; nút thao tác nằm trong khung ở 1280, 768 và 375px.

CMS-UI-06.a, .b, CMS-CUS-02.a: thêm bằng chứng của các list mới, giữ lời văn.

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `SavedFilterTabs.vue` | Tab đang chọn bị khuất | Tab vừa khung thì không cuộn | ProductListView và bốn list mới |
| `columnMeta.ts` | Sáu bảng cùng cần class ẩn cột, ghim cột | Class của Sản phẩm giữ nguyên | ProductTable và năm bảng của ticket |
| `format.ts` | Chip ngày cần dạng chỉ có ngày | Chỉ thêm hàm `date` | OrderListView |
| `vi.json`, `en.json` | Chuỗi mới | Chỉ thêm khoá | Toàn app |
| `traceability.md` | Dòng của ticket | Không đổi dòng khác | — |

## 2. Tests per AC

Test design: `.delivery/01-08-list-rollout/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `OrderListView.spec.ts`: không lọc thì không chip; chip có nhãn đã dịch; tab giữ bộ lọc khác; "Bộ lọc khác" đóng mở và đếm; `format.spec.ts`: chỉ ngày | TC-LST-001: tab cuối nằm trong khung; TC-LST-002: thanh một dòng, trang không cuộn ngang; TC-LST-003: 375px, bàn phím | — | — |
| AC02 | `CustomerListView.spec.ts`: tab gửi `status` (sửa test cũ, Q2); chip bỏ từng lọc; tên, email dài có `title` | TC-LST-006: tab, thanh lọc, cột ở 1280, 640, 375px | — | — |
| AC03 | `InventoryListView.spec.ts`: tab và chip; nút của từng dòng có tên riêng; hai test cũ giữ nguyên | TC-LST-004: tab, thanh lọc; TC-LST-005: nút "Điều chỉnh" trong khung và mở được ở 1280, 768, 375px | — | — |
| AC04 | `VoucherListView.spec.ts` (new): tab gửi `status`; chip bỏ từng lọc | TC-LST-007: tab, thanh lọc, cột ở 1280, 640, 375px | — | — |
| AC05 | `InternalAccountListView.spec.ts`: không tab, không thanh lọc; ba test cũ giữ nguyên | TC-LST-008: Tên và Trạng thái trong khung ở 375px | — | — |
| AC06 | `OrderListView.spec.ts`: luật 1; `InternalAccountListView.spec.ts`: luật 2; `InventoryListView.spec.ts`: luật 4 | TC-LST-001: luật 3; TC-LST-003: luật 1; TC-LST-005: luật 4; TC-LST-008: luật 2 | — | — |

AC06: mỗi luật ghi vào `DESIGN.md` phải đúng với hành vi đã test; lời văn do `docs:check` và review kiểm.

TC-LST-009 (thêm ở phase code, AC01–AC05): ở 375px, tiếng Anh, nhãn trạng thái dài nhất của từng list thấy đủ.

Review vòng 1 thêm: 010 cột đầu và Trạng thái của Đơn hàng, Tài khoản nội bộ trong khung ở 1280, 768, 640px; 011 cột nhìn thấy dưới 640px của năm list; 012 đổi ngôn ngữ thì tab đang chọn vẫn trong khung; 013 dòng "Khả dụng"; 014 từ tìm kiếm dài ở 640px. TC-LST-005 thêm 640px.

E2E cũ chạy lại: `ProductList`, `Customers`, `InternalAccounts`, `Vouchers`, `Dashboard`.

## 3. Test data (capability `real-api`)

Không cần: mọi test dùng API giả. Browser check: API giả, `/me` giả có quyền pending; vi/en × sáng/tối × 1280/375px với dữ liệu dài, thêm 640 và 768px; bàn phím đi qua tab, bộ lọc, chip, "Bộ lọc khác", "Điều chỉnh". Quyền không đổi nên không thử vai trò bị từ chối.

## 4. Shared-environment writes (approved at G1)

Không có.

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/01-08-list-rollout/evidence-map.json`: TC-LST-001, 002, 003 → AC01; 004, 005 → AC03; 006 → AC02; 007 → AC04; 008 → AC05; 009, 011 → AC01–AC05; 010 → AC01, AC05; 012 → AC01; 013 → AC03; 014 → AC02–AC04; 001, 003, 005, 008 và bước `docs:check` → AC06.
