# 03: Xác minh blocker API và cập nhật issue tích hợp

**What to build:** Người làm CMS có thể thấy rõ mỗi blocker tích hợp API nào đã hết, blocker nào còn chờ Backend/Contract, và bằng chứng nào hỗ trợ quyết định đó.

**Blocked by:** 02 — Ghi nhận baseline và kiểm kê liên kết lỗi.

**Status:** done

- [x] Đối chiếu blocker CMS của các issue API 01–05 với issue migration CMS tương ứng; chỉ gỡ blocker có bằng chứng hoàn tất.
- [x] Với COD, xác minh Backend Ticket 53 và Contract Version có các operation xử lý đơn COD của Staff trước khi gỡ blocker.
- [x] Với inventory, đối chiếu từng tiêu chí với Contract Version đã phát hành; xác minh riêng blocker phiên bản Contract và API danh sách tồn/lịch sử biến động.
- [x] Nếu còn thiếu operation, giữ hoặc thêm blocker Backend phù hợp và ghi nguồn bằng chứng.
- [x] Giữ `Blocked by: 02` cho issue phụ thuộc khi issue 02 còn mở; không đổi `Status:` chỉ vì blocker thay đổi.
- [x] Sửa mô tả chờ migration đã lỗi thời trong issue API liên quan và spec API MVP; không cập nhật phần tổng hợp tracker trong ticket này.

## Kết quả và bằng chứng

- CMS checkout dùng làm căn cứ: `bafc564` (`openapi-v0.9.0` đã pin; xem report trong `docs/supporting/plan/tasks/done/08-phase-0-foundation/issues/01-contract-pin-latest.md`). Worktree: `docs/10-03-api-blocker-evidence`.
- Các migration CMS liên quan đã hoàn tất: task 06 issues 08–12 đều `Status: done`; task 09 issues 02–04 đều `Status: done` (các issue/report tương ứng trong `docs/supporting/plan/tasks/done/`). Vì vậy bỏ các cạnh `cms#06/*` và `cms#09/*` khỏi 07/01–05; không đổi `Status:` nào.
- COD: giữ `be-demo#53`. Backend tracker còn `todo`, spec `53-staff-cod-order-operations/spec.md` có `status: todo`; `be-demo/docs/openapi/openapi.json` không có operation `/api/v1/admin/orders`. Ticket 53 và Contract chứa operation Staff là blocker còn hiệu lực.
- Inventory: bỏ `openapi-v0.7.1` vì CMS đang pin bản mới hơn `openapi-v0.9.0`. OpenAPI hiện có `GET /api/v1/admin/inventory/{variantId}`, `POST /api/v1/admin/inventory/{variantId}/adjust`, `POST /api/v1/admin/inventory/{variantId}/counts` và `POST /api/v1/admin/inventory/counts/{countId}/confirm`; không có `GET /api/v1/admin/inventory`, `GET /api/v1/admin/inventory/movements` hoặc `GET /api/v1/admin/inventory/{variantId}/movements`. Backend Ticket 65 (`65-inventory-list-movement-history/spec.md`) còn `status: todo` và định nghĩa hai API danh sách/sổ biến động. Thay blocker version cũ bằng `be-demo#65`.
- Quyết định blocker: 07/01 `none` (gỡ `cms#06/08`, `cms#09/02`); 07/02 `none` (gỡ `cms#06/09`, `cms#09/03`); 07/03 giữ `be-demo#53` (gỡ `cms#06/11`, `cms#09/04`); 07/04 giữ `be-demo#65` (gỡ `cms#06/12`, `openapi-v0.7.1`, `cms#09/04`); 07/05 `none` (gỡ `cms#06/10`, `cms#09/03`).
- Giữ nguyên `Blocked by: 02` ở 07/03–05, cùng mọi `Status:`. Cập nhật các mô tả chờ migration ở spec 07 và issue 01, 02, 04, 05; không sửa tracker README.
- Kiểm tra: chỉ đối chiếu tài liệu/tracker và Contract; không chạy code tests theo seam docs-only đã duyệt.
