# Ticket retro: 23-logout-expired-token-keeps-session

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| full | 1 | pr | 2026-12-24 → 2026-12-24 (#229) | none |

## Went well

- Test đỏ viết trước plan: 20 test tái hiện lỗi cho cả hai kiểu đăng xuất, sau đó không phải đổi hướng sửa.
- Chế độ thử nhanh của script API thật (làm hỏng token ở lần gọi đầu) kiểm script trong dưới một phút và lộ ra lỗi phiên mở từ link đặt mật khẩu.
- Reviewer độc lập tìm ra lỗi refresh trả lời sau khi đăng xuất, thứ mà test và lượt thử thật chưa chạm tới.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | E2E đỏ 13/15 và bản build gọi sai API | Chạy lại E2E, build và lượt thử thật | Git Bash đổi `VITE_API_BASE_URL=/api` thành đường dẫn Windows | Ghi vào gotchas: đặt `MSYS2_ENV_CONV_EXCL='*'` hoặc chạy bằng PowerShell |
| 2 | Lượt chờ token hết hạn thật phải chạy lại từ đầu | Bỏ một lượt đang chờ | Bắt đầu lượt thật trước khi review xong, rồi review làm đổi mã | Chạy lượt thật sau vòng sửa của review |
| 3 | `typecheck` đỏ vì thiếu `@axe-core/playwright` | Một lần `npm ci` | `node_modules` cũ hơn lockfile | Chạy `npm ci` ngay khi tạo nhánh nếu lockfile đã đổi |
| 4 | `test-design.json` đỏ hai lần | Hai lần sửa manifest | Trait `workflow` và `multi-condition` đòi thêm tầng test | Đọc luật trait trước khi chọn |

## User corrections

- none

## Waits

- G1: hai câu hỏi (tài khoản thử, dòng traceability mới).
- Lượt API thật: 15 phút chờ access token hết hạn.
