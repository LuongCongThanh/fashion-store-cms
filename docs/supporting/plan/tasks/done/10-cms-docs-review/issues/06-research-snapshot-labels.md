# 06: Đánh dấu research kiến trúc là snapshot

**What to build:** Người đọc mở bất kỳ tài liệu research kiến trúc nào cũng nhận biết được đó là bằng chứng/đề xuất lịch sử và tìm được ADR cùng hướng dẫn hiện hành.

**Blocked by:** 05 — Đối chiếu tài liệu chính thống với source và ADR.

**Status:** done

- [x] Đánh dấu các mục lục research, ảnh chụp cây, cây đích và tài liệu best-practices/API cũ là snapshot có mốc thời điểm.
- [x] Đánh dấu cả trang con mô tả cây trước migration để nhãn không chỉ xuất hiện ở trang cha.
- [x] Thêm liên kết tới ADR và hướng dẫn canonical hiện hành liên quan; không quảng bá đề xuất research thành policy.
- [x] Giữ nguyên bằng chứng, lịch sử và vị trí các tài liệu; không chuyển sang archive.
- [x] Kiểm tra các ví dụ `integrations/` được định danh rõ là lịch sử/đề xuất cũ, không phải vị trí source hiện tại.

## Kết quả

- Đã kiểm tra toàn bộ research kiến trúc: `README.md`, `module-tree-snapshot.md`, `boundaries.md`, `structure.md`, `runtime-and-delivery.md`, `vue-vite-directory-best-practices.md`; cùng mục lục cây đích và cả bốn trang con `target-tree/README.md`, `modules-features.md`, `modules-migrated.md`, `modules-products.md`, `platform.md`.
- Thêm nhãn snapshot ngay trên từng trang, nêu rõ nội dung lịch sử/đề xuất không phải inventory hay policy hiện hành. Các cây có `integrations/` được ghi rõ là trước migration/đề xuất cũ.
- Liên kết từng trang tới ADR 0004/0005 và architecture/conventions canonical hiện hành. Không đổi ngày gốc, bằng chứng, vị trí hoặc nội dung canonical; không sửa tracker hay source/config.
- Kiểm tra mục tiêu bằng đọc đối chiếu link đích canonical trong integration checkout; không chạy code tests hoặc thêm infrastructure (phạm vi docs-only).
