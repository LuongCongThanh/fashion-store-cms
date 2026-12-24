---
status: needs-triage
pr:
blocked-by: []
---

# Keep the Product list filter chips inside the filter bar

## Yêu cầu

**Vấn đề.** Ở danh sách Sản phẩm, từ tìm kiếm dài đẩy chip lọc ra ngoài khung nhìn của thanh lọc ở 640 và 1280px, nên phải cuộn ngang trong thanh mới thấy hết chip. `DESIGN.md` (Thanh lọc) yêu cầu chip không đủ chỗ thì xuống dòng riêng. Lỗi có từ trước [01/08](01-ui-ux-hardening/issues/08-list-rollout.md); lượt kiểm trình duyệt của issue đó ngày 24/12/2026 tìm thấy.

**Nguyên nhân** (đọc mã). `FilterBar.vue` xếp mọi thứ trên một dòng có `overflow-x-auto` từ `sm`. Đơn hàng, Khách hàng, Tồn kho và Voucher đã cho thanh xuống dòng ở 01/08; `ProductFilters.vue` chưa có.

**Phạm vi.**

- [ ] Từ `sm`, ô tìm và ô Danh mục của Product list ở trên một dòng; chip và nút "Xoá lọc" không đủ chỗ thì xuống dòng riêng, theo cách bốn list kia đang làm (VD `VoucherFilters.vue`).
- [ ] Xem lại ảnh chuẩn `test/visual-snapshots/product-list-*.png`; chỉ tạo lại ảnh khi thay đổi là chủ ý.

**Ngoài phạm vi.** Bốn list đã sửa ở 01/08; cột "Updated" tiếng Anh bị cắt 9px ở 1280px.

**Câu hỏi cho triage.** Cả năm thanh lọc rồi sẽ cùng xuống dòng: đặt luật này trong `FilterBar.vue` thay vì ở từng màn?

**Tiêu chí hoàn tất.**

- [ ] E2E đỏ trước khi sửa: với từ tìm kiếm dài, chip và nút "Xoá lọc" nằm trong khung thanh lọc ở 640 và 1280px, trang không cuộn ngang.
- [ ] CMS-UI-06.b trong [traceability.md](../../../../canonical/testing/traceability.md) chuyển từ `PARTIAL` sang `PASS`.
- [ ] `npm run lint`, `typecheck`, `test`, `test:e2e`, `test:quality`, `docs:check` đạt.
