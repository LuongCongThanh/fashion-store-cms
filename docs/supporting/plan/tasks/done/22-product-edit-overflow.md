---
status: done
pr: 231
blocked-by: []
---

# Keep the Product edit form inside the page when a category name is long

## Yêu cầu

**Vấn đề.** Ở màn sửa Sản phẩm, tên Danh mục dài đẩy ô "Phân loại" ra khỏi mép phải trang và cắt các field bên trong. Đo ngày 24/12/2026 với tên 84 ký tự (form cho phép 150): tràn 515px ở 375px, 37px ở 768px, 352px ở 1280px (light và dark như nhau).

**Nguyên nhân đã xác nhận.** Trong `src/modules/products/lib/components/common/ProductInfoForm.vue`, `UFormField` của Danh mục là phần tử của `div.grid` nên có `min-width: auto`. Chữ của `USelect` không xuống dòng, vì vậy cột giãn theo độ dài tên thay vì cắt bằng "…". Thử trực tiếp trên trang: đặt `min-width: 0` cho riêng phần tử này thì tràn còn 0 ở cả ba độ rộng; đổi sang tên ngắn cũng hết tràn.

**Phạm vi.**

- [x] Ô Danh mục co theo cột và cắt tên dài, form không tràn ngang.
- [x] Kiểm các form khác đặt `USelect` trong grid có cùng lỗi không; sửa nếu có.
- [x] Tạo lại và xem 6 ảnh chuẩn `test/visual-snapshots/product-edit-*.png`; ảnh hiện tại đang chụp lỗi này.

**Ngoài phạm vi.** Đổi bố cục form Sản phẩm.

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `test:e2e`, `docs:check` đạt.
- [x] `npm run test:quality` trong image Playwright: TC-FIX-001 của Product edit xanh ở 375, 768 và 1280px. Test này đỏ từ khi có cổng chất lượng, vì lỗi trên.

## Kết quả

PR #231. Ô Danh mục ở form Sản phẩm, ô Màu và Size ở form thêm Biến thể co theo cột và cắt tên dài bằng "…", nên trang không cuộn ngang với tên dài nhất form cho phép. Sáu ảnh chuẩn của màn sửa Sản phẩm đã tạo lại; khung chụp ở 375px cao 1400. Traceability có thêm CMS-UI-08.a.

Chưa kiểm: Backend local thật và trình đọc màn hình.

## Comments

- 2026-12-28: đã sửa trên nhánh `fix/22-product-edit-overflow`; [report](../../../../../.delivery/tickets/22-product-edit-overflow/22-product-edit-overflow-report.md).
  - Sửa: thêm `min-w-0` cho ô Danh mục (form Sản phẩm), ô Màu và Size (form thêm Biến thể, cùng lỗi, tràn tới 1039px). Form Danh mục, Voucher và bộ lọc danh sách không tràn nên không đổi.
  - Test mới TC-PEF-009, TC-PEF-010 đỏ 7/7 trước khi sửa, xanh sau khi sửa.
  - Lệnh: `npm run lint`, `npm run typecheck`, `npm test` (893 test), `npm run docs:check`, `npm run format:check`: đạt. `npm run test:quality` trong image Playwright: 108/108, có TC-FIX-001 của Product edit ở 375, 768 và 1280px.
  - `test:e2e` cả bộ: 122/122 với `--workers=4`. Hai lần chạy trước với 8 worker có 2 và 3 test Auth quá hạn 5 giây lúc máy quá tải; các test đó không đụng tới form này.
  - Ảnh chuẩn: tạo lại và xem cả 6 ảnh. Hết tràn thì form ở 375px cao hơn (tên dài xuống dòng), nên `e2e/quality/Screens.ts` tăng chiều cao khung 375px từ 1200 lên 1400.
  - Trình duyệt (response giả lập, Backend local không chạy): vi và en, sáng và tối, 1280 và 375, tên dài nhất form cho phép: 16/16 tổ hợp không cuộn ngang; mở và đóng ô chọn bằng bàn phím được.
  - Traceability: CMS-UI-07.a bỏ ghi chú về Ticket này, vẫn `PARTIAL`. Thêm CMS-UI-08.a `PASS` (chủ dự án đồng ý ngày 2026-12-28): TC-PEF-009, TC-PEF-010.
