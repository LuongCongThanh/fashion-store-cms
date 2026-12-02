# Chuyển accounts và roles

Type: task
Status: done
Blocked by: 07

Work Item: `P0-IDN-CMS-09` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Đưa vào Phase 0 ngày 2026-12-01 vì API đã có trong `openapi-v0.7.1`.

## Mục tiêu và owner

modules accounts/roles, endpoints/query/form/schema/types và public role consumers.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Giữ Quyền lấy từ Backend, không đơn giản hóa theo STAFF/ADMIN role name; admin account creation policy không đổi.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 09 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

Permission/guard/form/API mapping tests và build pass; revoked/pending behavior giữ; không mở quyền do rename.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — nới `Blocked by`

Người dùng đồng ý (01/12/2026): sau pilot 07, các issue 08–14 chạy song song theo track, mỗi PR vẫn được review riêng. Chỉ giữ phụ thuộc thật: 07 (mẫu module). Xem mục Delivery của [spec](../spec.md#delivery).

### 02/12/2026 — report

Theo mẫu của pilot 07.

- **Cấu trúc** (`git mv`, đổi hoa thường qua tên tạm; `src/features/{accounts,roles}` không còn):
  - `modules/accounts/`: `internalAccounts.routes.ts`, ba view ở gốc (+ `InternalAccountListView.spec.ts`, `InternalAccountEditView.spec.ts` mới), `components/InternalAccountForm.vue`, `InternalAccountRoles.vue`, `InternalAccountTable.vue`, `composables/useInternalAccountCreate.ts`, `useInternalAccountEditor.ts`, `schemas/internalAccount.schema.ts`, `queries/useInternalAccounts.ts`.
  - `modules/roles/`: `roles.routes.ts`, ba view ở gốc (+ spec), `components/PermissionMatrix.vue`, `RoleForm.vue`, `RoleTable.vue`, `composables/useRoleEditor.ts`, `schemas/role.schema.ts`, `queries/useRolesQuery.ts` (public entry, accounts dùng), `useRoleMutations.ts`.
  - Integration: `endpoints/staff.api.ts` (`createStaffApi`, `useStaffApi`, model `InternalAccount`, `AssignedRole`), `endpoints/roles.api.ts` (`createRolesApi`, `useRolesApi`, model `Role`, `PermissionGroup` = response contract; gồm gán/gỡ Vai trò của tài khoản theo inventory), `mappers/internalAccount.mapper.ts`, `role.mapper.ts`.
- **Lệch inventory (cùng lý do 05c/07):** model ở endpoint; `MODULE_PUBLIC.roles` bỏ `types/role.types`.
- **Coverage API (gate 1):** 14 dòng Slice 09 `typed`. Enable/disable và gán/gỡ Vai trò dùng path cố định theo contract thay vì ghép chuỗi. `endpoints/staffRoles.api.spec.ts` (mới): method/path/body, query, mapping.
- **Lỗi tìm thấy và sửa (gate 4):** màn sửa Tài khoản nội bộ ghi đè tên đang sửa khi refetch nền trả tên khác (`watch` gán lại mỗi lần tên server đổi). Sửa trong `useInternalAccountEditor.ts`: chỉ nhận tên mới khi ô còn giữ tên server trước đó. Test "preserves an unsaved name when a background refresh returns a changed server name" fail trước khi sửa, đạt sau; thêm "takes the refreshed server name while the field is untouched". Sửa Vai trò: thêm ca draft dirty trong `RoleEditView.spec.ts` (đạt, không cần sửa code).
- **Quyền:** vẫn lấy từ Backend, không suy theo tên STAFF/ADMIN; chính sách tạo tài khoản không đổi.
- **Docs (gate 2):** `architecture/README.md`, `navigation.md`, `conventions/feature-structure.md`, `naming.md`, `project-structure.md`.
- **ESLint spec:** ví dụ cây cũ dời từ `features/roles` sang `features/orders` (slice 11).
- **Lệnh:** `npm run lint`, `typecheck`, `test` (56 file, 452 test), `build`, `knip`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
