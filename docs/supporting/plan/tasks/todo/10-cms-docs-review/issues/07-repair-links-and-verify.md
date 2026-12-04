# 07: Sửa liên kết và xác minh bàn giao tài liệu

**What to build:** Người phát triển có thể điều hướng qua tài liệu CMS trong repo/workspace mà không gặp link hoặc anchor hỏng, và có bằng chứng kiểm tra cuối cùng.

**Blocked by:** 03 — Xác minh blocker API và cập nhật issue tích hợp; 04 — Đồng bộ trạng thái tracker và kế hoạch Phase; 05 — Đối chiếu tài liệu chính thống với source và ADR; 06 — Đánh dấu research kiến trúc là snapshot.

**Status:** done

- [x] Dùng kết quả baseline ở ticket 02 để xử lý từng lỗi link/anchor; xác nhận đích thay thế trong cây CMS, Backend, Storefront hoặc workspace.
- [x] Sửa các đích xác định được, kể cả liên kết trong tài liệu lưu trữ nếu checker báo lỗi.
- [x] Với link chưa thể xác định đích tương đương, ghi rõ URL/đường dẫn và lý do; không âm thầm bỏ hoặc thay bằng đích phỏng đoán.
- [x] Chạy `npm run docs:check` sau mọi cập nhật; tiêu chí bàn giao là checker thành công.
- [x] Chạy `git diff --check` cho thay đổi docs và kiểm whitespace trong tệp mới chưa được Git theo dõi.
- [x] Đọc lại từ mục lục CMS, xác nhận blocker/status, nhãn snapshot và liên kết tới nguồn hiện hành nhất quán.
- [x] Ghi các lệnh và kết quả kiểm tra thực sự chạy được; nếu môi trường chặn lệnh, nêu rõ lỗi và chưa tuyên bố đạt.

## Kết quả

- Thay anchor API readiness sang heading ổn định trong `docs/README.md`; cập nhật các đường dẫn CMS → Backend/Storefront trỏ tới các thư mục canonical, plan và research hiện hành trong tài liệu lưu trữ, initiative và research.
- Đã đối chiếu các đích thay thế với cây tài liệu của Backend và Storefront; không có đích tương đương nào chưa xác định và không bỏ link.
- Trong ticket worktree, `npm run docs:check` và `git diff --check -- docs` đều chạy thành công; kiểm tra whitespace ticket mới không có kết quả. Kết quả kiểm tra cuối trong integration checkout được ghi bên dưới sau merger.

### Kiểm tra sau merger

- Tại CMS integration checkout `E:\my-doc\project\FT\fashion-store\cms`, chạy `npm run docs:check -- E:\my-doc\project\FT\fashion-store\cms`: exit 0 — `Kiểm tra tài liệu: không có link hoặc anchor gãy.`
- Chạy `npm run docs:check` cục bộ từ package CMS: exit 0 — `Kiểm tra tài liệu: không có link hoặc anchor gãy.`
- Chạy `git diff --check -- docs`: exit 0, không có lỗi whitespace.
