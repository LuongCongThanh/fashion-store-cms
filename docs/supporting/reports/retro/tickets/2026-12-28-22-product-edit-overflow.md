# Ticket retro: 22-product-edit-overflow

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| lite | 1 | review | 2026-12-28 → chưa publish | none |

## Went well

- Đo tràn bằng script cho mọi form có ô chọn trước khi sửa: thấy ngay form thêm Biến thể có cùng lỗi và ba form khác thì không.
- Thử `min-width: 0` trực tiếp trên trang trước khi sửa mã nên nguyên nhân được xác nhận trong một lần.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | `test:quality` đỏ 2 test ở 375px sau khi sửa | Tạo lại ảnh lần hai | Hết tràn thì tên dài xuống dòng, form cao hơn khung chụp 1200px | Chạy cả bộ quality ngay sau khi sửa, trước khi tạo ảnh |
| 2 | `test:e2e` đỏ 2–3 test Auth, 8 test ở một lần khác | Ba lần chạy lại | 8 worker trên dev server làm mỗi test mất khoảng 7,5 giây, vượt hạn 5 giây của assertion | Dùng `--workers=4` (median 2,8 giây) và không chạy việc nặng khác cùng lúc |
| 3 | E2E không khởi động được | Một lần chạy lại | Dừng `npx vite` theo PID của `npx`, tiến trình `vite` con còn giữ khoá | Dừng PID đang nghe cổng, không dừng PID của `npx` |

## User corrections

- none

## Waits

- Chờ người dùng quyết định ship ở G2.
