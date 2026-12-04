# 05: Đối chiếu tài liệu chính thống với source và ADR

**What to build:** Người phát triển đọc tài liệu chính thống và nhận được mô tả phù hợp với source/config hiện tại, trong khi ngày duyệt và lý do quyết định kiến trúc vẫn được bảo toàn.

**Blocked by:** 02 — Ghi nhận baseline và kiểm kê liên kết lỗi.

**Status:** done

- [x] Rà tài liệu canonical, glossary, design contract và quy tắc đóng góp để tìm tuyên bố migration hoặc triển khai có thể đã cũ.
- [x] Đối chiếu từng tuyên bố cần sửa với source, config hoặc ADR; không biến thiết kế đã duyệt thành tuyên bố đã triển khai nếu thiếu bằng chứng.
- [x] Cập nhật các mô tả trạng thái hiện hành về cấu trúc module, lõi gọi Backend và endpoint theo quyết định ADR tương ứng.
- [x] Kiểm tra trạng thái được ghi trong hướng dẫn testing và thuật ngữ Shared module theo glossary.
- [x] Giữ nguyên ngày quyết định, phương án và rationale gốc trong ADR; chỉ sửa phần status triển khai đã xác minh.
- [x] Không sửa source/config hoặc thêm policy mới ngoài mục tiêu đồng bộ tài liệu.

## Kết quả đối chiếu

- Kiểm tra source/config CMS tại commit `bafc564c7abe94c2b9ce60030630c51435f47361`: `src/modules/` có 13 module, mỗi module có `lib/`; `src/shared/api/` giữ lõi gọi Backend; năm API chưa có Contract nằm trong `lib/api/`. Đã đối chiếu `app/runtime.ts`, `eslint.config.ts`, package/Vitest/CI config và route module. Bản mô tả ownership, endpoint và route khớp source; không sửa source/config.
- Sửa trạng thái migration cũ trong ADR 0001/0002/0004, runtime/conventions/CONTRIBUTING; cập nhật trạng thái testing thành triển khai một phần. Ngày đối chiếu architecture/navigation cập nhật theo lần rà này.
- Thuật ngữ `Shared module` và danh sách `shared/` khớp cây source; DESIGN.md không có claim migration/status lỗi thời; ADR 0003/0005 không cần sửa. Ngày duyệt, quyết định và rationale trong ADR được giữ nguyên.
- Bằng chứng testing: CMS CI chạy `test:coverage` và Playwright E2E API mock; `vitest.config.ts` chưa đặt threshold; workspace runner full-stack hiện có hành trình J0; traceability vẫn ghi `Not assessed`. Vì vậy không tuyên bố các mục thiết kế còn lại đã triển khai.
- Không chạy code tests theo phạm vi docs-only của ticket.
