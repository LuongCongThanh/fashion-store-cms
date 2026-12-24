# 01-08-list-rollout: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-08-list-rollout](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/08-list-rollout.md) — Phase 4.1: rollout archetype List |
| Code | `feature/01-08-list-rollout` — commits: `git log --oneline --grep "01-08"` |
| Date | 2026-12-24 |
| Mode | full (slices S1, S2, S3) |
| Results | unit 65/65 (file test của ticket), 865/865 toàn bộ · e2e 40/40 (`e2e/ListRollout.spec.ts`), 64/64 cùng năm spec cũ · real API 0/0 (không chạy) |

## 1. Summary

AC01 đến AC06 PASS bằng test component và E2E với API giả. Đơn hàng, Khách hàng, Tồn kho, Voucher có tab trạng thái, thanh lọc kèm chip; Đơn hàng gom năm bộ lọc phụ sau nút "Bộ lọc khác". Tài khoản nội bộ chỉ đổi vị trí và ưu tiên cột. `DESIGN.md` có thêm bốn luật đã duyệt. Hai vòng review đã sửa xong (mục 4).

Chưa kiểm với Backend thật: plan duyệt ở G1 chỉ dùng API giả; màn Đơn hàng và Tồn kho còn gọi `pending-api`, chưa nối `/admin/orders` và `/admin/inventory` của Contract. Danh sách Sản phẩm không đổi kiểu hiển thị.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Pattern của 07 cho Đơn hàng | `OrderListView.spec.ts:150`, `:160`, `:174` (tám chip), `:193`, `:227`, `:233`, `:238`, `:255`, `:262`, `:273`; `format.spec.ts`; TC-LST-001, 002, 003, 009–012 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |
| AC02 | Pattern của 07 cho Khách hàng | `CustomerListView.spec.ts:54`, `:82`, `:88`, `:102`, `:112`; TC-LST-006, 009, 011, 014 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |
| AC03 | Pattern của 07 cho Tồn kho | `InventoryListView.spec.ts:162`, `:176`, `:190`, `:200`, `:208`, `:215`, `:225`; TC-LST-004, 005, 009, 011, 013, 014 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |
| AC04 | Pattern của 07 cho Voucher | `VoucherListView.spec.ts:53`, `:73`, `:79`, `:93`, `:103`; TC-LST-007, 009, 011, 014 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |
| AC05 | Cột ở mobile cho Tài khoản nội bộ | `InternalAccountListView.spec.ts:101`; TC-LST-008, 009, 010, 011 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |
| AC06 | Bốn luật trong `DESIGN.md` | TC-LST-001, 012 (luật 3), 003 (luật 1), 005 (luật 4), 008 (luật 2); `docs:check` | route-mock | ✅ | `.delivery/evidence/01-08-list-rollout/INDEX.md` |

Evidence index: `.delivery/evidence/01-08-list-rollout/INDEX.md`. Look first: `OrderFilters.vue`, `SavedFilterTabs.vue`, `columnMeta.ts`.

### Verification

- Gate: `.delivery/01-08-list-rollout/logs/gate/verify/summary.md`, `.delivery/01-08-list-rollout/verification.json`. Mọi bước xanh.
- Đỏ trước khi viết code: S1 11 test, S2 6 test, S3 11 test.
- Test đã xanh sẵn trên code cũ, đã phá code để thấy đỏ: tám test bỏ chip của Đơn hàng, cột thao tác khi thiếu quyền ghi, Tài khoản nội bộ không có tab.
- E2E đỏ khi đang làm, đều sửa ở code trừ mục cuối:
  - TC-LST-001: đỏ khi bỏ phần tự cuộn; còn lệch 41px khi font tải xong, sửa bằng `useResizeObserver`.
  - TC-LST-003: ô ngày không rộng hết thanh ở 375px.
  - TC-LST-004, 006 ở 640px: nút "Xóa bộ lọc" ra ngoài thanh, ô tìm phải co được.
  - TC-LST-005 ở 768px; 006 ở 640px; 007 ở 1280 và 640px: Trạng thái ra ngoài khung.
  - TC-LST-009 (thêm sau browser check): nhãn tiếng Anh bị cắt ở 375px trên Đơn hàng, Khách hàng, Tồn kho, Tài khoản nội bộ.
  - Lệch 0.28px do trình duyệt làm tròn vị trí cuộn: helper `expectInsideFrame` cho phép lệch dưới 1px.
- Một lần E2E không khởi động được vì dev server đang chạy; đã chạy lại.
- Review vòng 1, đỏ trước khi sửa: dòng "Khả dụng" (unit và TC-LST-013); 010 ở 768, 640px; 005 ở 640px; 011 của Đơn hàng, Tồn kho (thứ tự cột); 002 (nút 32px, ô chọn 28px); 014 ba list; hàng bộ lọc phụ ở 640px. Phá code để thấy đỏ: bỏ class ẩn cột thì 011 đỏ cả năm list; bỏ xuống dòng thì 002 đỏ; bỏ `useResizeObserver` thì 012 đỏ; bỏ `timeZone` thì test ngày đỏ. Ba lần đỏ do test viết sai locator, đã sửa test.
- Browser check (API giả, Playwright headless): năm list × vi/en × sáng/tối × 1280/375px, thêm vi sáng 768 và 640px, dữ liệu dài nhất: 0 lỗi. Bàn phím trên Đơn hàng và Tồn kho đúng thứ tự. Ảnh ở `.playwright-mcp/01-08/` (không commit).
- Danh sách Sản phẩm, 18 trạng thái so với file chung bản cũ: computed style giống hệt. Ảnh lệch 2–16 pixel ở góc bo; chụp hai lần cùng code cũng lệch 9 pixel.
- Review vòng 2, đỏ trước khi sửa: Tài khoản nội bộ, 010 ở 768 và 640px, 011 (thứ tự cột).
- Gate vòng 2 trên `65f8b30`: xanh ở lần năm. Bốn lần trước đỏ vì quá hạn chờ: lần 1 đỏ 6 unit test và E2E, lần 2 và 3 chỉ E2E (Dashboard, Khách hàng), lần 4 đỏ 1 unit test và E2E. Đo được Windows dồn tiến trình vào 4 nhân tiết kiệm điện (CPU tổng khoảng 27%). Lần năm chạy trên nhân hiệu năng, không đổi test, thời gian chờ hay code.
- Bộ kiểm chất lượng giao diện (Linux, trên `bfd11da` cộng thay đổi của ticket): **102 đạt, 40/40 ảnh khớp; 6 đỏ TC-FIX-001 có sẵn (Ticket 22)**
- Gate vòng 1 trên `a27d603`: ba lần đầu đỏ vì quá hạn chờ 5 giây (lần hai cả E2E quá 30 giây), lần bốn xanh. Khi đó cho là máy tải nặng; có thể cùng nguyên nhân trên, chưa đo.
- Gate `verify` cuối trên `bfd11da`: xanh ngay lần đầu, chạy trên nhân hiệu năng.
- Không chạy: Backend thật.

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | Vòng 1 trên `a27d603`; vòng 2 trên `65f8b30`; gate cuối trên `bfd11da` (chỉ thêm tài liệu) |
| Diffs | `review-standards.diff`: 31 file, 1847 dòng · `review-spec.diff`: 23 file, 1062 dòng |
| Mode | Vòng 1: hai reviewer độc lập, chỉ đọc. Vòng 2: chỉ phiên chính xem phần sửa thêm; hai reviewer không xem lại |
| Standards sources | `docs/canonical/conventions/`, `DESIGN.md`, `docs/canonical/testing/` |
| Spec inputs | Spec, plan, ticket, OpenAPI v0.22.0 |
| Mechanical checks | check-test-design, check-ac-trace, check-scope: OK |
| Rounds | 2: vòng 1 sửa các finding; vòng 2 làm theo hai câu trả lời của user (Q16, Q17). Gate `verify` cuối xanh |

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | minor | năm bảng | Ba hằng cột chép lại | project-structure.md:24 | fixed: `columnMeta.ts`, ProductTable dùng chung |
| S2 | minor | `OrderFilters.vue` | "Bộ lọc khác" cỡ `md` | DESIGN.md:118 | fixed |
| S3 | judgement | hai view | Danh sách trạng thái khai báo hai lần | một nguồn | fixed: export từ schema |
| S4 | judgement | `DESIGN.md:116` | Nút "Cột hiển thị" chưa có | DESIGN.md | fixed theo Q15 |
| S5 | judgement | `columnMeta.ts` | Màu dòng đang chọn chưa ai dùng | — | fixed: đã bỏ |
| S6 | judgement | view, bộ lọc, spec | `statusTabs`, `activeFilters`, helper test, selector ô ngày lặp lại | — | reported |

### 4.2 Spec

| # | Kind | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `ListRollout.spec.ts` | 06.e không kiểm cột bị ẩn | AC01–AC05 | fixed: TC-LST-011 |
| P2 | possibly wrong | `InventoryTable.vue` | Mobile không xem được số lượng | AC03 | fixed theo Q13 |
| P3 | possibly wrong | `InventoryTable.vue` | 640px: cột ghim che Trạng thái | AC03 | fixed theo Q14 |
| P4 | possibly wrong | `OrderTable.vue` | 640, 768px: Trạng thái ngoài khung | AC01 | fixed theo Q14 |
| P5 | possibly wrong | spec, plan, report | Ghi chép mâu thuẫn về vị trí Trạng thái | AC02, AC04 | fixed: Q14 |
| P6 | missing | report | Thiếu một cột bị cắt ở 1280px | AC02 | fixed: mục 5 dòng 1 |
| P7 | missing | `format.spec.ts` | Test ngày không bắt lỗi múi giờ | AC01 | fixed: `:48` |
| P8 | possibly wrong | bốn file `*Filters.vue` | 640px: chip, nút xoá, bộ lọc phụ bị cắt | AC01–AC04 | fixed: xuống dòng; TC-LST-002, 014 |
| P9 | missing | `SavedFilterTabs.vue` | Chưa có test cuộn lại khi đổi ngôn ngữ | AC06 | fixed: TC-LST-012 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01–AC06 | Mục 2 | Đủ | API giả |

### 4.4 Scope

`check-scope`: OK. Không có file ngoài plan.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-24 | Q13, Q14, Q15 | `InventoryTable.vue`, `OrderTable.vue`, `DESIGN.md` | TC-LST-005, 010, 013 |
| 2026-12-24 | Q16, Q17 | `InternalAccountTable.vue`, `DESIGN.md`, `traceability.md` | TC-LST-010, 011 |

### 4.6 Review gaps

| # | Gap | Touches | Recommendation | Decision |
| --- | --- | --- | --- | --- |
| 1 | `DESIGN.md` và CMS-UI-06.b nói từ `sm` mọi thứ trên một dòng; code cho chip và bộ lọc phụ xuống dòng | behavior | Sửa lời văn hai chỗ | user, 2026-12-24: sửa câu chữ (Q17) |
| 2 | Tài khoản nội bộ ở 640, 768px: Trạng thái ngoài khung; Q14 chỉ nói bốn list | AC05 | Chuyển Trạng thái lên ngay sau Tên như bốn list kia | user, 2026-12-24: chuyển (Q16) |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Ở 1280px, dữ liệu dài nhất, cột cuối bị cắt và phải cuộn trong bảng: Đơn hàng (Ngày tạo, vi và en), Voucher (Thời gian, vi và en), Khách hàng (Ngày tạo, chỉ en) | minor | reported |
| 2 | Ở 375px số tồn từ năm chữ số làm dòng "Khả dụng" xuống thêm một dòng, không bị cắt | minor | reported |
| 3 | Sản phẩm: từ tìm kiếm dài làm chip ra ngoài thanh lọc (640 và 1280px); có sẵn, không sửa ở ticket này. Vì vậy CMS-UI-06.b ghi `PARTIAL` | minor | reported |
| 4 | Sản phẩm: ở 1280px, tiếng Anh, cột "Updated" bị cắt 9px; có sẵn | minor | reported |
| 5 | Đơn hàng và Tồn kho chỉ kiểm bằng API giả | known | Ticket 07-03, 07-04 |

## 6. Data left on shared environments

Không có.

## 7. Re-run

```bash
npx vitest run src/modules/orders/OrderListView.spec.ts src/modules/inventory/InventoryListView.spec.ts src/modules/customers/CustomerListView.spec.ts src/modules/vouchers/VoucherListView.spec.ts src/modules/accounts/InternalAccountListView.spec.ts src/shared/formatting/format.spec.ts
npx playwright test e2e/ListRollout.spec.ts e2e/ProductList.spec.ts e2e/Customers.spec.ts e2e/InternalAccounts.spec.ts e2e/Vouchers.spec.ts e2e/Dashboard.spec.ts
```
