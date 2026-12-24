# Ticket retro: 07-02-identity-session

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| full | 1 | pr | 2026-12-24 → 2026-12-24 | 17-09-remove-local-handling, 01-07-product-list-reference, 01-13-quality-gates, 01-08-list-rollout |

## Went well

- Đọc mã ở phase plan đã đoán trước lỗi đăng xuất (R5), nên người dùng quyết được cách xử lý trước khi chạy thật.
- Thử script trên Backend giả trước, nên lượt thật chỉ chạy một lần, không gặp `429`, và không tạo thừa Tài khoản không xoá được.
- Chờ access token hết hạn thật thay vì làm hỏng token.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | Script API thật đỏ nhiều lần trên Backend giả | 4 lần thử có bước đỏ | Đường dẫn health và khuôn list của Backend giả sai; rời trang trước khi cookie refresh mới được lưu; thời gian chờ ngắn khi máy tải nặng | Lấy đường dẫn và khuôn dữ liệu từ Contract đã pin; chờ response refresh xong mới rời trang |
| 2 | Gate `verify` đỏ ở `scope` | 1 gate đỏ | Ticket lỗi mới (23) chưa có tên trong plan | Khi plan ghi sẵn "có thể mở ticket lỗi", thêm luôn đường dẫn dự kiến vào hàng file |
| 3 | `collect-evidence` không khớp kết quả với bản đồ bằng chứng | Sửa tên kết quả một lần | Tên trong JSON phải giống hệt khoá của `evidence-map.json` | Sinh JSON từ chính các khoá đó |

## User corrections

- Người dùng quyết Q7–Q13, gồm: lỗi R5 thành ticket riêng; đăng xuất gặp lỗi mạng thì báo người dùng; thêm hai dòng traceability.

## Waits

- Chờ G1, chờ thông tin đăng nhập Admin, chờ khoá test của lane khác; bị ngắt một lần do giới hạn sử dụng. Riêng hai bước cần token hết hạn chờ khoảng 15 phút. Các khoảng chờ khác không đo.
