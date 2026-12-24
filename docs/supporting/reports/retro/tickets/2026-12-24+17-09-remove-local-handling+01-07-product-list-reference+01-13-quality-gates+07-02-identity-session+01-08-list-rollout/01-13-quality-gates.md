# Ticket retro: 01-13-quality-gates

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| full | 4 | pr | 2026-12-24 → 2026-12-24 | 17-09-remove-local-handling, 01-07-product-list-reference, 07-02-identity-session, 01-08-list-rollout |

## Went well

- Mỗi check được cho đỏ bằng vi phạm thật trong một bản sao trước khi tin là nó kiểm được. Một lần thử (icon `menu`) không chứng minh gì vì app không hỏi icon đó; làm lại với `boxes`.
- So ảnh nhiều lần, cả với một worker, nên tìm ra ảnh Product list 768px không ổn định trước khi giao.
- Bộ kiểm tìm ra ba nhóm lỗi có sẵn, tách thành Ticket 20, 21, 22 thay vì sửa lẫn ở đây.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | `ac-trace` đỏ vì ảnh PNG nằm trong `e2e/`; commit ảnh rồi vẫn đỏ | Nhiều lần chạy gate, một commit chuyển ảnh sang `test/visual-snapshots/` | `dt` đọc mọi file của ticket dưới `e2ePaths` như văn bản. Lần thử trong clone báo OK sai vì clone không có `state.commits`, nên công cụ không đọc tới ảnh | Không để file nhị phân dưới `e2ePaths`. Thử một check của `dt` thì dùng đúng state có `commits`, không dùng clone thiếu state |
| 2 | `git-policy:test` đỏ một lần sau khi chuyển ảnh | 1 gate đỏ | Thư mục ảnh đặt ở gốc repo, rơi vào sai nhóm thay đổi | Xem nhóm file của git policy trước khi thêm thư mục mới |
| 3 | `test.skip` ngoài Linux bị `check-staged` cấm | Sửa lại sau review | Cách sửa theo review không được đối chiếu với `check-staged` | Loại test theo hệ điều hành bằng `testIgnore` trong config |
| 4 | Hai ảnh Product list 768px lệch 45–48 pixel giữa các lần chạy | 3 lượt đo, tạo lại 2 ảnh | Chữ trong ô ghim giữ vị trí lẻ pixel của lần vẽ đầu | So ảnh mới ít nhất hai lần, một lần với một worker, trước khi nhận |
| 5 | Lần đầu báo "không tràn ngang" là sai | Sửa phép đo, 6 test chuyển đỏ | Đo trang, trong khi app cuộn trong khung bên trong | Đo khung cuộn thật và cho phép đo đỏ một lần |
| 6 | So vi phạm axe theo số lượng, phải nâng từ 2 lên 18 | 1 vòng review | Số lượng che được vi phạm mới và đổi theo dữ liệu | So theo đặc điểm của vi phạm (cặp màu), không theo số lượng |
| 7 | TC-CUS-001 quá hạn 5 giây một lần | 1 lần chạy lại, không đổi code | Máy tải nặng khi nhiều lane cùng chạy | Như retro 17-09, dòng 1 |

## User corrections

- Lỗi tràn form Sản phẩm sửa ở ticket riêng, TC-FIX-001 để đỏ chứ không đưa vào danh sách đã biết.
- Người phụ trách cổng: để sau.

## Waits

- Chờ G1, chờ 01-07 vào `dev` để chụp Product list, chờ G2; chờ lock của lane khác; bị ngắt một lần do giới hạn sử dụng. Không đo thời gian.
