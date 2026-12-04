# 01 — Nghiệm thu catalog trên API thật

Status: needs-triage
Blocked by: none
Cross-repo blocked by: cms#06/08, cms#09/02

Work Item `P1-CAT-CMS-ACC`. Checklist chung: workspace `docs/business-implementation/catalog-flow.md` (mục Acceptance checklist).

## Công việc

Sau khi Products và Categories đã chuyển cấu trúc (06/07, 06/08), chạy toàn bộ phần CMS của catalog workflow trên Backend thật và ghi bằng chứng.

## Tiêu chí hoàn tất

- [ ] Tạo Category gốc và con; sửa thứ tự, ẩn, đổi cha; kiểm hành vi ẩn cả nhánh (BR-CAT-18, BR-CAT-19).
- [ ] Tạo Sản phẩm `draft`, gán Category, nhập thông tin, cân nặng (BR-CAT-06) và Giới tính (BR-CAT-14).
- [ ] Tạo Biến thể size × màu, SKU duy nhất, giá > 0; lỗi trùng hiện đúng (BR-CAT-02–04); archive/unarchive Biến thể.
- [ ] Upload ảnh theo màu: presign → storage → gắn key; thử lỗi và thử lại; ảnh chính (BR-CAT-05).
- [ ] Chuyển `active` khi có Biến thể active; thiếu thì hiện lỗi; Staff không đủ quyền thấy lỗi quyền.
- [ ] Mọi call-site Product/Category/option/ảnh dùng kiểu sinh từ contract đang pin; ghi call-site còn thiếu kèm blocker.
- [ ] Report ghi lệnh, Contract Version, môi trường và kết quả từng mục.

## Comments
