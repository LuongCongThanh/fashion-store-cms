# Đổi tên shared helpers và composables

Type: task
Status: needs-triage
Blocked by: 04b

## Mục tiêu và owner

`shared/composables/Use*` → `use*`, `shared/components/confirm/UseConfirm(.spec)` → `useConfirm`, `shared/components/table/SortHeader.ts` → `sortHeader.ts`, `shared/lib/form` → `shared/form`, `shared/lib/format` → `shared/formatting`, `shared/types/Pagination.types.ts` → `pagination.types.ts`, cùng mọi consumer.

Tách từ issue 04 (người dùng đồng ý 30/11/2026) vì một PR cho cả issue 04 vượt xa giới hạn ~400 dòng. Không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Chuyển và đổi tên theo inventory; `UsePwa` thuộc 04d. Bật quy ước tên mới cho các thư mục `shared/` đã chuyển (thêm vào `NEW_ROOTS` theo thư mục con); `shared/lib/{query,session,api}` giữ quy ước cũ tới issue 05. `app/` và `layouts/` không thuộc ticket này (issue 05).

## Tiêu chí hoàn tất

Giữ semantics notification/form/format/theme/list state; không còn file `Use*.ts` trong các thư mục shared đã chuyển; lint/typecheck/test/build đạt.

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển. File đích lấy đúng cột đích của inventory; sửa link docs trỏ tới file đã chuyển.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. C11 không áp dụng (issue 01).

## Tham chiếu

- [Issue 04 gốc (đã tách)](04-shared-i18n-testing.md)
- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments
