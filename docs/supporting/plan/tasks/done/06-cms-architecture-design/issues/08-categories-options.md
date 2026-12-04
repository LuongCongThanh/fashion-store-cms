# Chuyển categories, sizes và colors

Type: task
Status: done
Blocked by: 07

Work Item: `P0-CAT-CMS-OPT` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Ba module owner, endpoints/query/schema/tests và products public consumers.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Giữ nghiệp vụ cây Danh mục, size/màu; không thêm bản dịch/media/hidden-subtree mới khi contract/behavior hiện tại chưa có. Đồng bộ public options dùng bởi products.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice): mọi dòng có Slice = 08 trong [checklist operation](../api-contract-checklist.md) đạt trạng thái đích, owner docs/rules đồng bộ, public entry được ghi và lint, refetch không ghi đè draft dirty.

## Tiêu chí hoàn tất

CRUD/editor/filter và dependency products pass; không private cross imports; typecheck/build/E2E ảnh hưởng; gaps business→contract ghi riêng.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 02/12/2026 — report

Theo mẫu của pilot 07.

- **Cấu trúc** (`git mv`, đổi hoa thường qua tên tạm; `src/features/{categories,colors,sizes}` không còn):
  - `modules/categories/`: `categories.routes.ts`, ba view ở gốc (`CategoryListView`, `CategoryCreateView`, `CategoryEditView` + spec), `components/CategoryForm.vue`, `CategoryTree.vue`, `CategoryTreeToolbar.vue`, `composables/useCategoryEditor.ts`, `schemas/category.schema.ts`, `categoryTree.ts`, `queries/categoryKeys.ts`, `useCategoriesQuery.ts` (public entry), `useCategoryMutations.ts` (detail, move, save, delete).
  - `modules/colors/`, `modules/sizes/`: `*.routes.ts`, hai view ở gốc, `components/*Form.vue`, `*Table.vue`, `composables/use*Editor.ts`, `schemas/*.schema.ts`, `queries/use*sQuery.ts` (public entry), `useSave*Mutation.ts`.
  - Integration: `endpoints/categories.api.ts` (`createCategoriesApi`, `useCategoriesApi`, model `Category`; `listAll` đọc hết các trang 100/trang), `endpoints/productOptions.api.ts` (`createProductOptionsApi`, `useProductOptionsApi`, model `Color`, `Size`), `mappers/category.mapper.ts`, `color.mapper.ts`, `size.mapper.ts`.
- **Lệch inventory (cùng lý do 05c/07):** model `Category`, `Color`, `Size` ở endpoint, không ở `modules/<x>/types/`; `MODULE_PUBLIC` của ba module bỏ `types/*.types`, còn `queries/use…Query`. Products lấy type từ endpoint (public của integration). Không có facade `Use*.ts`.
- **Coverage API (gate 1):** 11 dòng Slice 08 `typed` qua ContractClient. Kiểu contract bắt được: `POST /admin/sizes` bắt buộc `sortOrder` (form luôn gửi; test endpoint ban đầu thiếu nên typecheck báo). `endpoints/catalogOptions.api.spec.ts` (mới): đọc nhiều trang, mapping, method/path/body từng operation.
- **Docs (gate 2):** `architecture/README.md` (trạng thái migration), `navigation.md`, `conventions/module-structure.md`, `naming.md` (ví dụ cây cũ `UseRoles.ts`); link trong `docs/supporting/research`, `docs/supporting/archive`, `initiatives/category-end-to-end/map.md` trỏ file mới.
- **Public entry (gate 3):** `queries/useCategoriesQuery`, `queries/useColorsQuery`, `queries/useSizesQuery` (products dùng). `eslint.config.spec.ts`: Products lấy type Danh mục từ endpoint được phép, `@modules/categories/types/category.types` bị chặn; ca "hook use* trong components" của cây cũ đổi sang `@features/orders/UseOrders`.
- **Draft dirty (gate 4):** thêm "preserves unsaved edits when a background refresh returns changed server data" cho `CategoryEditView.spec.ts`, `ColorEditView.spec.ts` (mới), `SizeEditView.spec.ts` (mới): refetch khi tab hiện lại, giá trị đang sửa giữ nguyên.
- **Gap nghiệp vụ → contract:** không phát hiện thêm; không thêm bản dịch, media, ẩn cây con.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (53 file, 438 test), `build`, `knip`, `docs:check`, `format:check`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
