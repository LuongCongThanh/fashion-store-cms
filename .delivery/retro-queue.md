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

## 17-05-colors-sizes (2026-12-21, lite, 1 slice)
- Spec E2E mock cứng `/api/v1/admin/...`; gate verify đầu xanh chỉ vì Playwright dùng lại vite sót trên cổng 4174 với base khác, còn `playwright.config.ts` (như CI) đặt `VITE_API_BASE_URL=/api`.
- Phòng ngừa: route mock theo đuôi path (`/admin/<resource>`) và kiểm cổng 4174 trống trước E2E; nên thành gotcha trong `.delivery/gotchas/e2e-and-dev-server.md`.
- Dev server 3001 có sẵn giữ khóa Vite, phải tự chạy vite `--bypass-lock` với env của config cho E2E; `collect-evidence` không khớp khóa `file#title`, chỉ khớp tên test.
- Review Spec bắt thiếu test cho nhánh lưu thành công và validation sau khi đổi `mutateAsync` → `mutate`; một vòng sửa.

## 13-set-password-page (2026-12-22, full, 2 slices)
- Dev server đang chạy giữ khoá Vite làm webServer của Playwright không khởi động; dừng server trước khi chạy E2E.
- Review bắt hai test yếu (assert `> 0`, thiếu kiểm Web Storage cho AC06); lint `no-misused-spread` khi đọc storage trong E2E.
- Phiên mới thay phiên cũ cần xoá Query cache: `session.signIn` không tự xoá, chỉ `logout` mới xoá.
- Nhánh thành công trên API thật cần Mailpit; kiểm Docker trước khi lên lịch browser check của luồng email.
- Sau PR: Admin local lệch `.env` (401) vì be-demo chưa `db:sync`; mỗi link Lời mời dùng một lần nên vi/en × sáng/tối cần 4 Lời mời. Liệt kê các ghi này ở G1 để khỏi phải hỏi lại khi kiểm.

## 17-06-vouchers-settings (2026-12-22, lite, 1 slice)
- `save-snapshot` cần `state.json` có sẵn, và `sources.ticket` thiếu `ref` làm `check-scope` coi file ticket là ngoài plan; tạo state với `ref` cho mọi nguồn ngay từ đầu.
- Review bắt mock `useConfirm` (bỏ qua dialog thật) và thiếu test xoá thành công, reset sau khi lưu; bấm nút trong `[role="dialog"]` như `ProductEditView.spec.ts` từ lần viết đầu.
- Test Voucher xanh trên HEAD vì cách cũ cho cùng kết quả; chứng minh bằng revert từng phần (rule 409 tĩnh, toast lặp) thay vì đỏ trước khi sửa.
- Ghi `## Comments` vào ticket trước G2 vẫn làm verify stale một lần; chạy lại verify gate ngay sau khi ghi.

## 17-07-products (2026-12-22, full, 1 slice)
- Lint chặn module import `errorPolicy` sau khi đã viết xong composable; đọc luật boundary trong `eslint.config.ts` ở phase plan khi AC cần đọc lỗi ngoài `useApiErrors`.
- Dev server còn sót trên cổng 3001 chặn webServer của Playwright; kiểm cổng trước phase code.
- Test real API cần ghi dữ liệu nhưng G1 không liệt kê lượt ghi nên phải bỏ qua; liệt kê ghi seed trên local BE ngay ở G1.
- Sửa ticket file sau verify làm verification thành stale; ghi entry ship trước lần verify cuối.

## 12-remove-role-screens (2026-12-22, lite, verify only)
- Năm luồng dùng chung Backend local làm `POST /auth/refresh` bị 429 lúc khởi động; giãn nhịp browser check giữa các luồng.
- Script Playwright tạm để trong `.playwright-mcp/` bị lint quét và làm gate đỏ; để script ngoài worktree.
- Sửa traceability ở G2 cần thêm file vào plan lite, không thì `check-scope` đỏ.

## 15-login-surface-and-profile (2026-12-22, lite, không có slice code)
- Kiểm BR-AUTH-08 cần một Khách hàng có mật khẩu đúng, nhưng danh sách ghi duyệt ở G1 không có; liệt kê việc tạo Khách hàng thử ngay ở G1.
- Tiêu chí "không giữ phiên" đếm mọi khoá sessionStorage nên bắt nhầm `vue-router:scroll`; chỉ đếm khoá có token/session/auth và cookie.
- Ba luồng dùng chung Backend local thì `POST /auth/login` trả 429 thường xuyên; script phải đợi rồi thử lại.

## 17-08-dashboard (2026-12-22, lite, 1 slice)
- Gate verify sau khi sửa ticket file đỏ ở e2e vì thiếu `--specs`; khi rerun gate cho spec E2E đã plan, luôn truyền `--specs` của plan.
- Vite và Playwright bị dừng đột ngột để lại `node_modules/.vite/lock/<hash>.json`, lần chạy sau báo "Found another Vite dev process"; xoá lock chỉ sau khi chắc PID đã chết.
- Nhánh lỗi `/me` của view không tái hiện được trên trình duyệt vì guard nạp Tài khoản trước; ghi giới hạn này ngay ở G1.

## 14-staff-invitations (2026-12-22, full, 3 slices)
- `collect-evidence` chỉ đọc JSON của test runner, nên kết quả real API từ script (real-A) không vào INDEX và `check-ac-trace` đỏ ở ship cho AC chỉ có real API. Viết real-A thành Playwright test hoặc ghi dòng `real` vào INDEX ngay ở verify.
- Gate `tests` timeout hàng loạt khi hai worktree chạy test cùng lúc; chạy gate verify cuối khi máy rảnh.
- Người dùng yêu cầu sửa hai lỗi UI ở G2: browser check nên có khung 1280 và 375 với dữ liệu dài (email dài) ngay từ verify.

## 16-customers-view-and-lock (2026-12-23, full, 2 slices, nâng Contract)
- `script:contract-diff` so file sinh với index, nên trước khi stage `api.generated.ts` nó luôn RED và chặn verify → review; stage file sinh ngay trước gate verify cuối.
- `check-staged` chặn `.env.development`/`.env.example` theo mẫu `.env.*` dù chúng được git theo dõi và chỉ chứa `OPENAPI_URL`; cần ngoại lệ cho file env không chứa bí mật trong `secretPaths`.
- Mật khẩu Khách hàng thử không được giữ nên không kiểm được tiêu chí "khoá rồi đăng nhập storefront"; giữ mật khẩu thử ngoài repo khi tiêu chí cần đăng nhập lại.
- Gate `tests` timeout hàng loạt khi hai worktree chạy test cùng lúc; chạy gate cuối khi máy rảnh.
