# 22-product-edit-overflow: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [22](../../../docs/supporting/plan/tasks/todo/22-product-edit-overflow.md) — Form sửa Sản phẩm không tràn khi tên Danh mục dài |
| Code | `fix/22-product-edit-overflow` — commits: `git log --oneline --grep "22-product-edit-overflow"` |
| Date | 2026-12-28 |
| Mode | lite (slice S1) |
| Results | unit 893/893 · e2e 122/122 (7 mới) · quality 108/108 |

## 1. Summary

Cả ba AC đạt. Ô Danh mục co theo cột và cắt tên dài bằng "…"; trang sửa Sản phẩm không còn cuộn ngang (trước đó tràn tới 931px). Form thêm Biến thể có cùng lỗi với Màu và Size (tràn tới 1039px) nên được sửa cùng cách. Sáu ảnh chuẩn đã tạo lại và được xem từng ảnh.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Ô Danh mục co theo cột, cắt tên dài | TC-PEF-009 ở 375, 768, 1280px (`e2e/ProductEditor.spec.ts:282`) | tên 150 ký tự, mock HTTP | ✅ | [INDEX](../../evidence/22-product-edit-overflow/INDEX.md) |
| AC02 | Form khác có `USelect` trong grid | TC-PEF-010 ở 375, 640, 768, 1280px (`e2e/ProductEditor.spec.ts:289`) | mã 30, tên 50 ký tự, mock HTTP | ✅ | [INDEX](../../evidence/22-product-edit-overflow/INDEX.md) |
| AC03 | Tạo lại và xem 6 ảnh chuẩn | TC-FIX-001, TC-VIS-004 (`npm run test:quality`), TC-PEF-009 | fixture của cổng chất lượng | ✅ | [INDEX](../../evidence/22-product-edit-overflow/INDEX.md) |

Evidence index: `.delivery/evidence/22-product-edit-overflow/INDEX.md`. Look first: `test/visual-snapshots/product-edit-375-light.png`, `product-edit-1280-light.png`.

### Verification

- Gate: `.delivery/22-product-edit-overflow/logs/gate/verify/summary.md`; `.delivery/22-product-edit-overflow/verification.json`.
- Đỏ trước khi sửa: TC-PEF-009 và TC-PEF-010 đỏ 7/7; TC-FIX-001 của Product edit đỏ 6/6.
- `test:e2e` cả bộ đỏ 2 rồi 3 test Auth khi chạy 8 worker lúc máy quá tải (hết hạn 5 giây); chạy lại với `--workers=4` thì 122/122. Không sửa test nào vì việc này.
- Trình duyệt (response giả lập): vi và en, sáng và tối, 1280 và 375, tên dài nhất: 16/16 tổ hợp không cuộn ngang; ô chọn mở, đóng được bằng bàn phím.
- Không chạy: Backend local thật (không bật); trình đọc màn hình.

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | `29a1f90` |
| Diffs | review-standards.diff (146 dòng), review-spec.diff (35 dòng) |
| Mode | main: hai lượt riêng trong phiên chính, dùng chung ngữ cảnh với người viết mã nên không độc lập |
| Standards sources | conventions, testing strategy, TESTS.md |
| Spec inputs | ticket, spec |
| Mechanical checks | check-state, check-test-design, check-ac-trace, check-scope: OK |
| Rounds | 0: không có phát hiện nào phải đổi mã |

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | thấp | `ProductInfoForm.vue:107`, `ProductVariants.vue:144,153` | `min-w-0` lặp ở ba chỗ; có thể đặt chung trong `ui.config.ts` | nhận xét | reported: cách chung đổi mọi form, trong khi chỉ hai form bị lỗi |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `e2e/ProductEditor.spec.ts:282` | TC-PEF-009 không có 640px | AC01 | reported: đã đo 640px bằng script, tràn 0; form này không đổi bố cục ở 640px |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | TC-PEF-009: trang không cuộn ngang, ô nằm trong form, chữ bị cắt bằng "…" | yes | đo hình học trên Chromium |
| AC02 | TC-PEF-010: như trên cho Màu và Size | yes | Danh mục, Voucher, bộ lọc: đo tay, không tràn |
| AC03 | TC-FIX-001, TC-VIS-004 | yes | 6 ảnh đã xem bằng mắt |

### 4.4 Scope

SCOPE OK. File dùng chung: `e2e/quality/Screens.ts` (chiều cao khung 375px của riêng Product edit: 1200 → 1400), `traceability.md` (CMS-UI-07.a, thêm CMS-UI-08.a).

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |

### 4.6 Review gaps

| # | Gap | Touches (AC id / behavior / safety / none; keep these words) | Recommendation | Decision (user, date: answer; "not asked: reason" only for none) |
| --- | --- | --- | --- | --- |
| G1 | Traceability chưa có tiêu chí cho form không tràn ngang | none | Thêm CMS-UI-08.a | user, 2026-12-28: đồng ý, đã thêm |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | `test:e2e` 8 worker dễ quá hạn 5 giây trên máy đang tải | thấp | CMS |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |

## 7. Re-run

```bash
npx playwright test e2e/ProductEditor.spec.ts --workers=4
npm run test:quality   # trong image Playwright, xem docs/canonical/testing/runtime.md
```
