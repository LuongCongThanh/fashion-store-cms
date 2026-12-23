# real-A: Backend local thật (2026-12-22)

CMS chạy trên dev server cổng 3102, gọi be-demo local `http://localhost:8080` (checkout 233287fe) và Mailpit `http://localhost:8025`. Mọi thao tác ghi đều thuộc nhóm W1–W5 đã duyệt (spec Q12, `state.approvedMutations`) và chỉ tạo Tài khoản thử `t14-*@example.test`; Admin bootstrap chỉ dùng để đăng nhập. Không lưu token, mật khẩu, link Lời mời hay credentials ở đâu cả. Log máy: `.delivery/14-staff-invitations/logs/real-A.log`. Kết quả: 6/6 PASS, mỗi bước chạy một lần (`retries 0`).

| Bước | AC | Thao tác | Kết quả quan sát |
| --- | --- | --- | --- |
| R1 | AC06 | `GET /me`, `GET /admin/staff` (mọi trang), `GET /admin/staff/<adminId>` | 5 dòng, tất cả `role: STAFF`, không có Admin đang đăng nhập; đọc theo id Admin → `404` |
| R2 | AC01, AC02 | Mời `t14-a-…` qua form chỉ có ô email (W1); sau đó mời lại cùng email | `201`, có toast "Đã gửi Lời mời", dòng trong danh sách hiện "Chờ kích hoạt" + "Đang chờ". Mời lại → `409` "Email đã được sử dụng" dưới ô email, không toast |
| R3 | AC03 | "Gửi lại Lời mời" (W2) | Có toast "Đã gửi lại Lời mời"; `invitationStatus` vẫn `PENDING`, hạn Lời mời không lùi |
| R4 | AC04 | Đổi họ tên + email sang `t14-b-…` (W3) | Hộp xác nhận nêu đăng xuất, xoá mật khẩu, Lời mời mới; xác nhận xong có toast "Đã đổi email và gửi Lời mời mới"; Backend lưu cả hai field, trạng thái `PENDING` |
| R5 | AC05 | Vô hiệu hoá rồi kích hoạt lại, cả hai lần đều xác nhận (W4) | Sau khi tắt: `DISABLED`, Lời mời `EXPIRED`. Sau khi bật lại: `PENDING` (chưa có mật khẩu), toast "…chưa có mật khẩu: gửi lại Lời mời", nút gửi lại hiện ra |
| R6 | AC07, AC03 | Mời `t14-c-…` (W1); dùng link trong Mailpit để đặt mật khẩu (W5); đăng xuất rồi đăng nhập lại bằng mật khẩu của Quản lý shop | Vào `/`; không có link "Tài khoản nội bộ"; mở `/internal-accounts` thì bị chặn với "Bạn không có quyền thực hiện thao tác này.". Admin thấy Tài khoản C `ACTIVE`/`ACCEPTED`, không có nút gửi lại |

## Browser check (cùng Backend, chỉ đọc)

Đủ 4 tổ hợp vi/en × sáng/tối: `html lang` và class `dark` đều đúng. Đi bằng bàn phím: sửa email → Tab tới "Lưu" → Enter mở hộp xác nhận, focus nằm trong hộp → Esc đóng hộp, focus quay về "Lưu". Dò a11y (label, tên nút, vai trò) ở danh sách, trang chi tiết và hộp thoại: không có lỗi nào. Không gửi request ghi nào (`writesSent: []`).

Ảnh chụp lưu trong scratchpad, không commit: `bc-{list,detail,dialog}-<locale>-<scheme>.png`, `real-a-r*.png`. Browser check phát hiện cụm nút ở header trang sửa bị dàn rời (nút "Gửi lại Lời mời" nằm giữa trang). Đã sửa bằng cách gom các nút vào một nhóm canh phải và chụp lại (`bc-detail-vi-after.png`); gate `verify` chạy lại sau khi sửa và xanh.

## Browser check vòng G2 (chỉ đọc, cùng Backend)

Sau hai lỗi UI người dùng nêu ở G2, kiểm lại 8 tổ hợp: vi/en × sáng/tối × 1280/375. Không có request ghi nào (`writesSent: []`). Script: `g2-check.mjs`; ảnh: `g2-{list,dialog}-<width>-<locale>-<scheme>.png` trong scratchpad, không commit.

| Khung | Bảng Tài khoản nội bộ | Hộp xác nhận đổi email (email rất dài) |
| --- | --- | --- |
| 1280 (4/4) | `scrollWidth` 926 = `clientWidth` 926: thấy cột Lời mời mà không cần cuộn; email và tên dài bị cắt có "…", `title` giữ email đầy đủ | Tiêu đề xuống dòng, không dòng nào giao với nút X |
| 375 (4/4) | Bảng cuộn trong khung của nó, trang không cuộn ngang (DESIGN.md mục Bảng) | Tiêu đề xuống dòng, không dòng nào giao với nút X |
