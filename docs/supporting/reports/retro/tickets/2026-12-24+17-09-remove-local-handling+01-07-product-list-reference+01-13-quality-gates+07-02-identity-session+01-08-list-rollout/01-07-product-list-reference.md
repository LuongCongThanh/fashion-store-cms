# Ticket retro: 01-07-product-list-reference

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| lite | 1 | pr | 2026-12-24 → 2026-12-24 | 17-09-remove-local-handling, 01-13-quality-gates, 07-02-identity-session, 01-08-list-rollout |

## Went well

- Đo màn trên code gốc trước G1 (vị trí ⋯, chiều rộng chip, chiều cao bảng) nên bốn câu hỏi G1 có số liệu và được chốt một lần.
- Chạy thử `RouterLink` trước khi code nên phát hiện sớm việc mọi link chỉ khác query đều tự nhận `aria-current`.
- TC-PRL-002 và TC-PRL-003 được chạy trên code chưa sửa để thấy đỏ trước.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | Ở 375px ô Danh mục bị khuất trong thanh lọc một dòng | 1 vòng review, sửa `FilterBar` và `DESIGN.md` | Spec Q8 tự chọn cuộn ngang theo mẫu có sẵn, không hỏi ở G1; test chỉ kiểm trang không tràn | Màn có thanh lọc: G1 kèm ảnh 375px; test kiểm control nằm trọn trong viewport |
| 2 | Gate slice đỏ hai lần vì E2E quá hạn chờ | 2 lần chạy gate, 3 lần chạy đo | Sáu test cùng tải một màn khi dev server vừa khởi động; CPU và đĩa không quá tải | Spec E2E có nhiều test cùng một màn: chạy trong một worker ngay từ đầu |
| 3 | Fixture tự viết thiếu field của contract | 1 finding hard | Fixture không gắn kiểu nên typecheck không báo | Gắn kiểu fixture bằng `Parameters<typeof mapper>[0]` như TESTS.md |
| 4 | CMS-UI-06.b ghi PASS khi mới thử một trong ba chip | 1 finding medium | Tiêu chí nói "mỗi bộ lọc" nhưng test chỉ bấm chip Trạng thái | Tiêu chí có chữ "mỗi": test dạng bảng, một dòng cho từng trường hợp |
| 5 | Ô ghim đổi màu trước dòng khi hover | Sửa hai lần | Ô ghim có nền đục riêng, không dùng chung transition với dòng | Đo màu giữa chừng lúc hover khi thêm ô có nền riêng |

## User corrections

- Dưới `sm` thanh lọc phải xếp dòng, thấy đủ mọi control; áp cả cho các list của 01-08.

## Waits

- Chờ user duyệt G1, duyệt reference và G2.
- Chờ khoá test chung vì các lane khác cùng chạy; bị ngắt một lần do giới hạn sử dụng.
