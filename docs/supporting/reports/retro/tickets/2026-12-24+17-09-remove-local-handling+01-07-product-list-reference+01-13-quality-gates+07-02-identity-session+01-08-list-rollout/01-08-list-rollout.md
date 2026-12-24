# Ticket retro: 01-08-list-rollout

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| full | 3 | pr | 2026-12-24 → 2026-12-24 | 17-09-remove-local-handling, 01-07-product-list-reference, 01-13-quality-gates, 07-02-identity-session |

## Went well

- Đo từng cách gom bộ lọc ngay trên trình duyệt ở phase spec, nên người dùng chọn được một lần ở G1 và không phải làm lại.
- Test đã xanh sẵn trên code cũ được thử lại bằng cách phá code để thấy đỏ.
- Đo xem gate chạy trên nhân CPU nào thay vì chạy lại tới khi xanh, nên tìm ra nguyên nhân quá hạn chờ.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | Gate `verify` đỏ vì quá hạn chờ dù máy gần như rảnh | Bảy lần gate đỏ (vòng 1 ba lần, vòng 2 bốn lần) | Vòng 2 đo được: Windows dồn tiến trình chạy nền vào 4 nhân tiết kiệm điện, CPU tổng khoảng 27% mà hàng đợi 50–120 luồng. Vòng 1 đổ cho máy tải nặng, không đo; có thể cùng nguyên nhân | Trên Windows, chạy gate với affinity vào nhân hiệu năng (`ProcessorAffinity`, tiến trình con thừa hưởng). Khi quá hạn chờ, đo tải từng nhân trước khi kết luận máy bận. Không tăng thời gian chờ |
| 2 | Cột Trạng thái ra ngoài khung ở 640 và 768px, phải chuyển hai lần: bốn list rồi Tài khoản nội bộ | Hai vòng review | Kế hoạch chỉ đo kỹ ở 1280 và 375px; câu hỏi cho người dùng chỉ nêu bốn list | Đo mọi list ở cả bốn độ rộng với dữ liệu dài nhất trước G1; hỏi một lần cho mọi list cùng lỗi |
| 3 | Ẩn cột trên điện thoại làm mất chỗ xem số lượng tồn | Một vòng review, một câu hỏi | Áp luật ẩn cột mà không hỏi người dùng còn xem dữ liệu đó ở đâu | Mỗi cột bị ẩn phải ghi rõ chỗ khác để xem |
| 4 | Chip và nút xoá lọc bị cắt ở 640px | Một vòng review | Test chỉ đo control và thân trang, không đo chip trong thanh | Đo mọi phần tử của thanh lọc với từ tìm kiếm dài |
| 5 | Vài test mới đỏ vì locator sai | Sửa ba test | Viết locator trước khi xem DOM thật | Xem DOM của màn trước khi viết locator |

## User corrections

- Cột Trạng thái ngay sau tên hoặc mã ở cả năm list; dòng "Khả dụng" dưới SKU ở Tồn kho.
- Sửa lời văn `DESIGN.md` và CMS-UI-06.b về thanh lọc và nút "Cột hiển thị" thay vì sửa code.

## Waits

- Chờ G1, chờ 01-07 vào `dev`, chờ người dùng trả lời hai lượt câu hỏi review, chờ khoá test của lane khác. Không đo thời gian.
