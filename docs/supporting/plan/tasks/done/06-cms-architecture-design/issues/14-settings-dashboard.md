# Phân loại và chuyển settings/dashboard

Type: task
Status: done
PR: #155
Blocked by: 07, 16

## Mục tiêu và owner

Settings forms và dashboard widgets, endpoints/query/types/tests hiện hữu.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Cây đích theo [ADR 0004](../../../../../../canonical/adr/0004-module-lib-layout.md): `modules/settings/` và `modules/dashboard/` trong [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md). File `api/*.api.ts` gọi endpoint chưa có trong Contract chuyển thành `lib/<module>.pending-api.ts` (thêm hậu tố `.pending-api` vào `NEW_SUFFIX`); không tạo `lib/queries/` hay endpoint.

Chỉ cấu hình vận hành API cung cấp; số liệu Backend authoritative. Không biến chính sách static/i18n UI thành chức năng CMS mới.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 14 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

Pending gating đúng, UI/data baseline giữ; không hard-code revenue/stock policy; lint/typecheck/test/build và E2E affected pass.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — nới `Blocked by`

Người dùng đồng ý (01/12/2026): sau pilot 07, các issue 08–14 chạy song song theo track, mỗi PR vẫn được review riêng. Chỉ giữ phụ thuộc thật: 07 (mẫu module). Xem mục Delivery của [spec](../spec.md#delivery).

### 03/12/2026 — report

Người dùng yêu cầu làm tiếp cho xong feature sau issue 16 (03/12/2026).

- **Cấu trúc** (`git mv`; `src/features/settings`, `src/features/dashboard` không còn):
  - `modules/settings/`: `settings.routes.ts`, `StoreSettingsView.vue` (+ spec), `lib/components/StoreSettingsForm.vue`, `lib/composables/useStoreSettingsEditor.ts` (từ `UseStoreSettingsEditor.ts`), `lib/schemas/settings.schema.ts`, `lib/settings.pending-api.ts`.
  - `modules/dashboard/`: `dashboard.routes.ts`, `DashboardView.vue` (+ spec), `lib/components/` 4 component (+ `StatCard.spec.ts`), `lib/types/dashboard.types.ts`, `lib/dashboard.pending-api.ts`.
  - Khớp [cây đích](../../../../../research/cms-architecture/target-tree/modules-features.md); không có `common/` (mỗi module một màn hình).
- **Gate 1:** `GET /settings/store`, `PUT /settings/store`, `GET /dashboard/{key}` vẫn `blocked-no-contract`; `GET /admin/products (dashboard)` vẫn `typed` qua `products.api.ts`. Chỉ cập nhật call site và route trong [checklist operation](../api-contract-checklist.md). Route giữ `settings:read`/`settings:write`, widget giữ quyền theo `can(widget.permission)`. Số liệu vẫn do Backend trả, không tính ở frontend.
- **Gate 2:** `architecture/README.md`, `navigation.md`, `conventions/module-structure.md`, `project-structure.md` (ví dụ alias `@features` đổi sang `customers`).
- **Gate 3:** không có public entry; lint chặn import từ ngoài vào `settings/lib/`, `dashboard/lib/`.
- **Gate 4:** settings: `StoreSettingsView.spec.ts` "keeps unsaved edits when a background refresh returns changed Store settings" (mới); đã kiểm test này đỏ khi tạm bỏ điều kiện `meta.dirty` của `useHydrateForm`. Dashboard: không áp dụng (không có form).
- **Lệnh:** `npm run lint`, `typecheck`, `test` (479 pass), `knip`, `build`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
