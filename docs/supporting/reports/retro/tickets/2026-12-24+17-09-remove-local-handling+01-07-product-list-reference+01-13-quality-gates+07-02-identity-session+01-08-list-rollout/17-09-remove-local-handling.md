# Ticket retro: 17-09-remove-local-handling

| Mode | Slices | Delivery target | Spec → publish | Batch |
| --- | --- | --- | --- | --- |
| lite | 1 | pr | 2026-12-24 → 2026-12-24 | 01-07-product-list-reference, 01-13-quality-gates, 07-02-identity-session, 01-08-list-rollout |

## Went well

- Thử selector trên `HEAD` ngay ở phase plan: biết trước mẫu nào đỏ, mẫu nào phải xanh, và toàn repo không có chỗ vi phạm.
- Test xanh sẵn được phá code cho đỏ rồi trả lại, nên không test nào chỉ xanh vì không kiểm gì.

## Rework

| # | What went wrong | Cost (retries, review rounds, hook blocks, repairs) | Cause | Possible prevention |
| --- | --- | --- | --- | --- |
| 1 | Gate `final` đỏ ở e2e, gate `verify` lần đầu đỏ ở hai unit test ngoài ticket, đều vì quá thời gian chờ | 2 gate đỏ, 1 lần ghi e2e đỏ, 1 lần chạy lại một worker | Nhiều khả năng do nhiều lane chạy cùng máy (chưa đo). Hai lock chỉ chặn full suite và E2E của nhau, không chặn build, lint, typecheck của lane khác | Ghi tải CPU vào log gate khi có bước đỏ; cân nhắc một lock cho cả gate khi chạy song song |
| 2 | `check-ac-trace` đòi ô E2E có nội dung, `check-test-design` đọc câu "Không áp dụng" là một test | 1 câu hỏi ở G1, nhiều lần thử cách ghi, một check đỏ tới lúc ship | Hai check của `dt` hiểu ô E2E khác nhau; AC về lint và tài liệu không có hành vi trên trình duyệt | `dt` nhận một dạng "không áp dụng: lý do" chung cho cả hai check |
| 3 | Selector ESLint lọt `useNotify().error` không gọi, destructure từ `notify`, `notify['error']` | 1 vòng review, 1 round check và 1 gate verify thêm | Mẫu vi phạm lúc plan chỉ gồm dạng gọi và destructure trực tiếp, không liệt kê hết cách lấy một thuộc tính | Với luật lint, liệt kê ở plan: gọi, truyền, destructure, truy cập `['x']`, qua biến, trong template |
| 4 | `TC-INV-001` tìm nút bằng `data-action` | Sửa cùng vòng review ở dòng 3 | Chép cách tìm của hai test cũ trong file | Đọc lại TESTS.md trước khi thêm test vào file cũ |

## User corrections

- Q5: sửa luôn `InventoryListView.vue` trong ticket này; không issue nào của Ticket 17 nhắc tới màn đó.
- Chấp nhận giới hạn của lint: `n.error` truyền qua biến tên khác.

## Waits

- Chờ G1, G2 và chờ lock của lane khác; không đo thời gian.
