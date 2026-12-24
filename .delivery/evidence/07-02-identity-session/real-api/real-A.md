# real-A: Backend local thật (2026-12-24, 14:39–14:58)

- CMS: commit `65f8b30`, dev server cổng 3104, proxy tới be-demo `http://localhost:8080`. Mailpit: `http://localhost:8025`.
- Contract Version: `openapi-v0.22.0`. So `docs-json` của Backend đang chạy với bản đã pin: mọi endpoint dùng ở đây khớp. Khác ở `auth/google`, `auth/register`, `me/addresses/{addressId}`, `me/consents/marketing-email`; không bước nào dùng các endpoint này.
- Backend: thư mục mã đang ở `a8e7d8fa`. Tiến trình đang chạy khởi động ngày 23/12, trước commit đó, nên bản thật sự chạy có thể cũ hơn; không xác định được commit của nó.
- Lệnh: `MODE=real node real-a.cjs` (script Playwright headless, ngoài repo). Mỗi bước chạy một lần, không gặp `429`.
- Ghi dữ liệu: chỉ W1–W7 đã duyệt. Admin chỉ dùng để đăng nhập, mời, đọc danh sách và đăng xuất. Token, mật khẩu, link không được ghi ra đâu.

Kết quả: 8 bước đạt (R0–R4, R6–R8), 1 bước đỏ (R5).

| Bước | AC | Thao tác | Kết quả quan sát | |
| --- | --- | --- | --- | --- |
| R0 | — | Health, Mailpit, Contract | Đều `200`; endpoint đang dùng khớp Contract | PASS |
| R1 | AC01 | Admin và Quản lý shop đăng nhập qua form (Quản lý shop: chỉ bàn phím) | Login `200`, `GET /me` `200`, vào `/`; Web Storage không có token; cookie refresh `HttpOnly`, `Secure`, `SameSite=Strict` | PASS |
| R2 | AC01 | Để yên tới `exp` + 5 giây (TTL 900 giây, không request nào trong lúc chờ), bấm "Bảng màu" | `GET /admin/colors` `401` → **1** refresh `200` → `GET` `200` với token khác; không toast, trang không tải lại | PASS |
| R3 | AC01 | Trình duyệt B đăng xuất mọi thiết bị; A bấm "Bảng màu" | A: `401` → **1** refresh `401` → `/login?redirect=/colors`; 15 giây sau không thêm refresh; F5 thêm đúng 1 (`401`), vẫn ở Login; đăng nhập lại về `/colors` | PASS |
| R4 | AC01 | Đăng xuất khi token còn hạn, F5 | Logout `200`; F5: refresh `401`, ở Login | PASS |
| R5 | AC01 | Để yên tới `exp` + 5 giây, bấm "Đăng xuất", F5 | Logout **`401`**, không refresh; F5: refresh **`200`**, vào `/` bằng tài khoản cũ | **FAIL** |
| R6 | AC02 | So menu, nút tạo, route với `permissions` thật | Admin (22 Quyền): có Voucher và Tài khoản nội bộ, có nút tạo ở Sản phẩm, Danh mục, Màu, Size. Quản lý shop (9 Quyền): không có hai mục đó, không có nút tạo nào; mở thẳng `/internal-accounts/new` và `/vouchers` → `/403` | PASS |
| R7 | AC02 | Quản lý shop gửi form mời (vi, rồi en); gọi `disable` một Tài khoản thử | `POST /admin/staff` `403` cả hai lần, có toast lỗi, form giữ email, không refresh; `disable` `403`. Admin đọc lại: tổng 9 → 9, không có email bị từ chối, không có thư, Tài khoản thử vẫn `ACTIVE` | PASS |
| R8 | AC05 | Hai phiên P1, P2 đang dùng được (`200`); trình duyệt thứ ba xin link, đặt mật khẩu mới | Đặt lại `200`; P1 và P2: `401` → **1** refresh `401` → Login. Mật khẩu cũ `401` với lỗi chung; mật khẩu mới vào `/`; dùng lại link cũ `400`, hiện "This link is no longer valid…" | PASS |

R7: UI ẩn hành động này với Quản lý shop. Để gửi được form, trình duyệt thêm hai Quyền Tài khoản nội bộ vào response `GET /me`; mọi request và response khác là thật.

R8: link trong thư trỏ tới cổng 3001; script đổi sang cổng 3104 của lần chạy này.

## Kiểm trên trình duyệt

- vi/sáng/1280: mọi bước. en/tối/375: Login sau khi hết phiên, trang 403, toast 403, form quên mật khẩu, form đặt mật khẩu, link không còn hiệu lực; không màn nào cuộn ngang.
- Bàn phím: đăng nhập và quên mật khẩu bằng Tab + Enter. Email thử dài.
- Không chạy đủ 4 tổ hợp ngôn ngữ × nền vì UI không đổi. Không kiểm `logout-all` khi token đã hết hạn.
- Ảnh nằm ngoài repo, không commit.
