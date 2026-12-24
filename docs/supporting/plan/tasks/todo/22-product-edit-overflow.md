---
status: needs-triage
pr:
blocked-by: []
---

# Keep the Product edit form inside the page when a category name is long

## Yêu cầu

**Vấn đề.** Ở màn sửa Sản phẩm, tên Danh mục dài đẩy ô "Phân loại" ra khỏi mép phải trang và cắt các field bên trong. Đo ngày 24/12/2026 với tên 84 ký tự (form cho phép 150): tràn 515px ở 375px, 37px ở 768px, 352px ở 1280px (light và dark như nhau).

**Nguyên nhân đã xác nhận.** Trong `src/modules/products/lib/components/common/ProductInfoForm.vue`, `UFormField` của Danh mục là phần tử của `div.grid` nên có `min-width: auto`. Chữ của `USelect` không xuống dòng, vì vậy cột giãn theo độ dài tên thay vì cắt bằng "…". Thử trực tiếp trên trang: đặt `min-width: 0` cho riêng phần tử này thì tràn còn 0 ở cả ba độ rộng; đổi sang tên ngắn cũng hết tràn.

**Phạm vi.**

- [ ] Ô Danh mục co theo cột và cắt tên dài, form không tràn ngang.
- [ ] Kiểm các form khác đặt `USelect` trong grid có cùng lỗi không; sửa nếu có.
- [ ] Tạo lại và xem 6 ảnh chuẩn `e2e/quality/baselines/product-edit-*.png`; ảnh hiện tại đang chụp lỗi này.

**Ngoài phạm vi.** Đổi bố cục form Sản phẩm.

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `test:e2e`, `docs:check` đạt.
- [ ] `npm run test:quality` trong image Playwright: TC-FIX-001 của Product edit xanh ở 375, 768 và 1280px. Test này đỏ từ khi có cổng chất lượng, vì lỗi trên.
