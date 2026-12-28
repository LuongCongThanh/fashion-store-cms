# 22-product-edit-overflow: Form sửa Sản phẩm không tràn khi tên Danh mục dài — Spec

|  |  |
| --- | --- |
| Ticket | [22](../../../docs/supporting/plan/tasks/todo/22-product-edit-overflow.md) |
| Linked docs | [chiến lược test](../../../docs/canonical/testing/strategy.md), [runtime](../../../docs/canonical/testing/runtime.md#cổng-chất-lượng-giao-diện) |
| API contract | — |
| External status | — |

## 1. What the ticket does

Tên Danh mục dài làm ô chọn giãn theo chữ và đẩy cả form ra khỏi mép phải trang. Sau khi sửa, ô chọn co theo cột, cắt tên bằng "…", và trang không cuộn ngang. Form thêm Biến thể có cùng lỗi với Màu và Size nên sửa cùng.

Ngoài phạm vi: đổi bố cục form Sản phẩm.

| Bug |  |
| --- | --- |
| Environment / role | bản build và dev server, Admin |
| Steps to reproduce | Mở trang sửa của Sản phẩm thuộc Danh mục tên dài; hoặc chọn Màu, Size tên dài ở tab Biến thể |
| Actual → expected | trang cuộn ngang tới 931px (Danh mục), 1039px (Biến thể) → 0 |
| Red command | `npx playwright test e2e/ProductEditor.spec.ts -g 'TC-PEF-009\|TC-PEF-010'` → 7/7 đỏ |
| Root cause | `ProductInfoForm.vue:107`, `ProductVariants.vue:144,153`: phần tử của grid có `min-width: auto`; xác nhận bằng cách đặt `min-width: 0`, tràn về 0 |
| Regression seam | trang sửa trên trình duyệt thật, với tên dài nhất mà form cho phép |

Trace to origin (`phases/1-bug.md` step 3):

| Bug line | Origin AC / decision (ticket, version) | Code today | Verdict |
| --- | --- | --- | --- |
| AC01 | 01/10 trang sửa không cuộn ngang | cột giãn theo chữ, `ProductInfoForm.vue:107` | bug |
| AC02 | Ticket 22 | form thêm Biến thể tràn, `ProductVariants.vue:144,153` | bug |
| AC03 | 01/13 ảnh chuẩn (CMS-UI-07.a) | 6 ảnh chụp đúng lúc form tràn | bug |

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Ô Danh mục co theo cột và cắt tên dài, form không tràn ngang | local | — | `min-w-0` cho ô Danh mục | Sửa và tạo Sản phẩm | — |
| AC02 | Kiểm các form khác đặt `USelect` trong grid có cùng lỗi không; sửa nếu có | local | — | `min-w-0` cho ô Màu và Size | Tab Biến thể | — |
| AC03 | Tạo lại và xem 6 ảnh chuẩn `product-edit-*.png` (CMS-UI-07.a) | local | — | 6 ảnh mới | Cổng chất lượng | — |

To code: AC01, AC02, AC03. External: không có.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |

New errors to handle: không có.

## 4. Screens / modules

Đo ở 375, 640, 768 và 1280px với tên dài nhất (Danh mục 150 ký tự; Màu, Size: mã 30, tên 50 ký tự):

| Form | Trước | Sau |
| --- | --- | --- |
| Thông tin Sản phẩm (sửa, tạo) | 396–931px | 0 |
| Thêm Biến thể | 413–1039px | 0 |
| Danh mục, Voucher, bộ lọc danh sách | 0 | không đổi mã |

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Ticket còn `needs-triage` | hỏi lại / làm | Làm | Làm: người dùng gọi tên ticket để giao | user, 2026-12-28 | no |
| Q2 | AC02 | Sửa ở form hay ở cấu hình `UFormField` dùng chung | form / `ui.config.ts` | Form | Form: chỉ hai form tràn, cách này đủ | default: narrowest style fix | no |
| Q3 | AC02 | Form nào có cùng lỗi | — | Đo từng form | Chỉ form thêm Biến thể | đo trên trình duyệt, 2026-12-28 | no |
| Q4 | AC01 | Chưa có tiêu chí traceability cho form không tràn | thêm CMS-UI-08.a / bỏ qua | Thêm | Đã thêm CMS-UI-08.a | người dùng, 2026-12-28 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`. jsdom không tính bố cục, nên E2E mới là lớp chứng minh hết tràn; test component chỉ giữ hành vi cũ của form.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/products/lib/components/common/ProductInfoForm.vue`, `e2e/ProductEditor.spec.ts` | `min-w-0` | `src/modules/products/ProductEditView.spec.ts` (hành vi form giữ nguyên) | `e2e/ProductEditor.spec.ts` TC-PEF-009 | — | — |
| AC02 | `src/modules/products/lib/components/ProductVariants.vue`, `e2e/ProductEditor.spec.ts` | `min-w-0` | `src/modules/products/lib/components/ProductVariants.spec.ts` (hành vi form giữ nguyên) | `e2e/ProductEditor.spec.ts` TC-PEF-010 | — | — |
| AC03 | `e2e/quality/Screens.ts`, `test/visual-snapshots/product-edit-375-light.png`, `test/visual-snapshots/product-edit-375-dark.png`, `test/visual-snapshots/product-edit-768-light.png`, `test/visual-snapshots/product-edit-768-dark.png`, `test/visual-snapshots/product-edit-1280-light.png`, `test/visual-snapshots/product-edit-1280-dark.png`, `docs/canonical/testing/traceability.md`, `docs/supporting/plan/README.md` | tạo lại trong image Playwright, xem từng ảnh | `src/modules/products/ProductEditView.spec.ts` (hành vi form giữ nguyên) | `e2e/ProductEditor.spec.ts` TC-PEF-009 (cùng màn, không tràn) | — | — |

AC03 còn được chứng minh bởi hai test có sẵn, không sửa: TC-FIX-001 (`e2e/quality/Stability.spec.ts`) và TC-VIS-004 (`e2e/quality/Visual.spec.ts`), chạy bằng `npm run test:quality` trong image Playwright.

Strings / locale keys: không có. Loading / error / empty: không đổi. Shared-environment writes: none.

## 7. Source change history
