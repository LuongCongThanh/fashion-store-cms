## 01-15-command-palette (2026-12-19, full, 1 slice)
- E2E đầu tiên dùng node_modules stale nên app load lỗi; `npm ci` và cài Chromium đã khôi phục.
- Review bắt test selector nội bộ và assertion AC chưa đủ; review-r1 đã đổi sang role/accessible name và bổ sung Meta+K/control label.
- Meta+K được chứng minh bằng component test; Ctrl+K và flow điều hướng được chứng minh bằng E2E.
- Phòng ngừa ngắn nhất: restore dependency theo lockfile trước browser check và giữ AC/test table khớp.

## 17-03-accounts (2026-12-20, lite, 1 slice)
- Ship note thêm sau G2 làm `check-verification` stale; hoàn tất cập nhật ticket trước G2 cuối để tránh vòng reverify.
- Commit hook từ chối body dài hơn 100 ký tự; wrap bullet lines trước lần commit đầu.

## 17-04-categories (2026-12-20, lite, 1 slice)
- Review gate ban đầu vướng Vite lock đang được tiến trình khác giữ và toast không có region role như locator dự đoán.
- Dùng server Playwright tạm với `--bypass-lock` và kiểm tra accessibility tree trước khi chốt locator sẽ tránh các lần chạy E2E đỏ.
- Fixture DTO phải đi qua export của mapper vì lint cấm import Generated API trực tiếp vào test.
