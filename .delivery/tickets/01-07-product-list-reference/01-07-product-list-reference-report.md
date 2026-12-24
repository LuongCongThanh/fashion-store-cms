# 01-07-product-list-reference: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-07-product-list-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/07-product-list-reference.md) — Phase 4.1: Product list làm reference cho archetype List |
| Code | `feature/01-07-product-list-reference` — commits: `git log --oneline --grep "01-07"` |
| Date | 2026-12-24 |
| Mode | lite (slice S1) |
| Results | unit 20/20 (3 file test của ticket) · e2e 7/7 (`e2e/ProductList.spec.ts`) · real API 0/0 (chưa chạy) |

## 1. Summary

AC01, AC02, AC03 PASS bằng test component và E2E route-mock. Tab trạng thái là `<nav>` + `RouterLink` với đúng một `aria-current="page"`; thanh lọc một dòng từ `sm`, xếp dòng dưới `sm`, kèm chip; menu ⋯ luôn trong khung bảng với dữ liệu dài nhất.

Chưa kiểm với Backend thật: việc đăng nhập chưa được duyệt và không có tài khoản. Contract không đổi. User đã duyệt màn này làm reference cho 01-08 (2026-12-24).

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Tab là `<nav>` + `RouterLink` + `aria-current`, không số đếm; tab đổi query | `SavedFilterTabs.spec.ts:29`, `ProductListView.spec.ts:128`, `:154`, `:165`, `useListState.spec.ts`, TC-PRL-001 | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-07-product-list-reference/e2e/AC01/` |
| AC02 | Thanh lọc một dòng kèm chip; chip bỏ lọc | `ProductListView.spec.ts:183` (ba chip), TC-PRL-002: `ProductList.spec.ts:105` (1280, 640px), `:132` (375px) | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-07-product-list-reference/e2e/AC02/` |
| AC03 | Bảng compact, ảnh giả; dữ liệu dài nhất không làm mất menu ⋯ | `ProductListView.spec.ts:215`, `:224`, `:231`, `ProductList.spec.ts:154` (TC-PRL-003, 1280, 768 và 375px) | mock HTTP; route-mock | ✅ | `.delivery/evidence/01-07-product-list-reference/e2e/AC03/` |

Evidence index: `.delivery/evidence/01-07-product-list-reference/INDEX.md` (công cụ ghi cả test Vitest là kind `e2e`). Look first: `src/shared/components/list/SavedFilterTabs.vue` và `ProductTable.vue`.

### Verification

- Gate: `.delivery/01-07-product-list-reference/logs/gate/verify/summary.md`, `.delivery/01-07-product-list-reference/verification.json`.
- Đỏ trước khi sửa: 6 test component đỏ trên code cũ; TC-PRL-002 đỏ khi `ProductFilters` còn `flex-wrap`; TC-PRL-003 đỏ ở 1280px (nút kết thúc ở 1528, khung ở 1256) và 768px (1272 so với 744) khi `ProductTable` chưa sửa.
- Hai lần gate slice đầu đỏ. Unit: test ngoài ticket quá hạn 5 giây khi máy tải nặng; chạy riêng thì xanh. E2E: sáu trang cùng tải lúc dev server vừa khởi động nên quá hạn chờ; sửa bằng cách chạy file này trong một worker, không nới assertion hay timeout.
- Round 1: TC-PRL-002 ở 375px đỏ trước khi sửa (chỉ 13% ô Danh mục nằm trong viewport). Test hai nhánh tab và chip Tìm kiếm, Danh mục xanh ngay vì code đã đúng; đã phá code để chắc chúng đỏ được.
- Browser check (API giả, Playwright headless, không lưu ảnh vào repo), 9 lượt: vi sáng 1280, vi tối 1280, vi sáng 375, en tối 1280, en tối 375 với dữ liệu thường; vi sáng 768, en sáng 1280, en sáng 375, vi tối 375 với tên dài nhất và bộ lọc đang bật. Mỗi lượt kiểm: thân trang không cuộn ngang, đúng một tab hiện tại, menu ⋯ trong khung, nút và link đều có tên, Tab đi từ nhóm tab qua thanh lọc, ⋯ mở bằng Enter, đóng bằng Esc và trả focus, màu ô ghim khớp dòng khi hover. Console chỉ có `[Vue warn]: inject()…` đã ghi ở report 17-08.
- Năm list khác dùng `FilterBar` (API giả, vi, 375/640/1280px): ở 375px mọi control xếp dòng và nằm trong viewport; từ 640px vẫn một dòng.
- Không chạy: Backend thật.

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | `da9d051` |
| Diffs | `logs/review-standards.diff`, `logs/review-spec.diff` (trước round 1) |
| Mode | parallel: hai reviewer mới, chỉ đọc |
| Standards sources | `DESIGN.md`, `docs/canonical/conventions`, `docs/canonical/testing` |
| Spec inputs | spec, API contract v0.22.0, `userRequested` |
| Mechanical checks | check-state, check-test-design, check-ac-trace, check-scope: OK |
| Rounds | 1 round; gate `review-r1`: GATE GREEN |

Báo cáo gốc: `logs/review-standards.md`, `logs/review-spec.md`. Không có finding chặn.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | hard | `ProductListView.spec.ts:196`, `ProductList.spec.ts:16` | Fixture thiếu field của contract | runtime.md | fixed: gắn kiểu theo mapper, đủ field |
| S2 | minor | `ProductListView.spec.ts:166`, `:190` | Selector theo cấu trúc | TESTS.md | fixed: tìm theo text |
| S3 | smell | `ProductTable.vue:80` | Class ghim cột nằm riêng trong module | Duplicated Code | reported: chuyển sang shared ở 01-08 |
| S4 | minor | `ProductList.spec.ts:67` | TC-PRL-001 trùng một phần test component | strategy.md | reported: giữ, E2E kiểm Enter và Back |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `traceability.md:101` | Mới bỏ thử chip Trạng thái | AC02 | fixed: test cả ba chip |
| P2 | possibly wrong | ticket, comment 2026-12-24 | Bàn giao 01-08 nói quá | AC03 | fixed: ghi giới hạn từng list |
| P3 | missing | `useListState.ts:46`, `ProductListView.vue:39` | Thiếu test tab khi debounce còn chờ và đóng chi tiết | AC01 | fixed: thêm hai test |
| P4 | possibly wrong | `ProductListView.spec.ts:188` | Tên test nói quá điều được kiểm | AC03 | fixed: đổi tên |
| P5 | missing | report mục 2 | Browser check không có media | — | reported: liệt kê bằng chữ ở mục 2 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `SavedFilterTabs.spec.ts:29`, `ProductListView.spec.ts:128`, TC-PRL-001 | yes | — |
| AC02 | `ProductListView.spec.ts:183`, TC-PRL-002 | yes | — |
| AC03 | TC-PRL-003, `ProductListView.spec.ts:231` | yes | `:215` chỉ là hồi quy |

### 4.4 Scope

SCOPE OK. File dùng chung: `FilterBar.vue` (Order, Customer, Inventory, Biến động tồn kho, Voucher xếp dòng dưới `sm`), `ActiveFilterTags.vue` (Order), `useListState.ts` (chỉ thêm hàm). Spec của các module này xanh.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-24 | Dưới `sm` thanh lọc xếp dòng, control rộng hết thanh | `FilterBar.vue`, `ActiveFilterTags.vue`, `ProductFilters.vue`, `DESIGN.md` | TC-PRL-002 ở 375px |

### 4.6 Review gaps

Không có.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | `TableLink` cắt tên dài không hiện "…" vì ô bảng `whitespace-nowrap`; có từ trước, tên đầy đủ có ở `title` | minor | ticket riêng hoặc 01-08 |
| 2 | Đơn hàng: ở 375px thanh lọc 8 control cao 482px, đẩy bảng xuống (trước là 76px, vuốt ngang) | minor | 01-08 |
| 3 | Đơn hàng: thân trang cuộn ngang ở 640 và 1280px; đo trên code gốc cũng vậy | minor | 01-08 |
| 4 | Chưa kiểm màn với Backend thật | minor | user |

## 6. Data left on shared environments

Không có: không gửi request nào tới Backend.

## 7. Re-run

```bash
npx vitest run src/shared/components/list src/shared/composables/useListState.spec.ts src/modules/products/ProductListView.spec.ts
npx playwright test e2e/ProductList.spec.ts
```
