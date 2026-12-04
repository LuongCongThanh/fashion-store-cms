# Đổi tên shared helpers và composables

Type: task
Status: done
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
- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — triage

04b đã merge (PR #96); người dùng yêu cầu làm tiếp. Khảo sát trên `9592a2a`: khoảng 100 file import các helper này. `UsePwa.ts` (04d) còn ở `shared/composables`: 04c bật quy ước tên mới cho `shared/components`, `shared/composables`, `shared/form`, `shared/formatting`, `shared/types` và tạm bỏ qua riêng `UsePwa.ts` (composable đã đổi tên `use*` không thể giữ quy ước cũ).

### 30/11/2026 — triển khai (report)

Nhánh `refactor/migration-04c-shared` từ `dev` (`9592a2a`, sau khi PR #96 merge); commit `a76da97`, PR #100.

File đổi và lý do:

- `git mv` 15 file theo inventory: `shared/components/confirm/useConfirm(.spec).ts`, `shared/components/table/sortHeader.ts`, `shared/composables/use{HydrateForm,ListState,Notify,Theme,UnsavedGuard}.ts` (+ spec của ListState, Notify), `shared/form/applyApiErrorToForm.ts`, `shared/formatting/{dateTimeLocal,format(.spec)}.ts`, `shared/types/pagination.types.ts`; xoá `shared/lib/form`, `shared/lib/format`. Nội dung không đổi ngoài đường dẫn import.
- 61 file đổi import (alias, `./X` và `vi.mock`); `eslint --fix` sắp lại thứ tự import.
- `eslint.config.ts`: `shared/components`, `shared/composables`, `shared/form`, `shared/formatting`, `shared/types` vào `NEW_ROOTS` (quy ước tên cây đích); tạm bỏ qua riêng `shared/composables/UsePwa.ts` cho tới 04d (đã ghi vào ticket 04d). Dòng tầng đáy (`libIsBottom`) phủ thêm `shared/form`, `shared/formatting` vì hai thư mục rời `shared/lib`; `libIsBottom` chặn cả thư mục con của `shared/composables`. Spec: 4 ca ranh giới, 8 kiểm tra đặt tên mới.
- Docs: `api-errors.md`, `module-boundaries.md`, `naming.md`, `project-structure.md`, `tooling.md`, `ui-components.md`, `docs/canonical/architecture/{README,app-capabilities}.md`, `DESIGN.md` (đường dẫn formatter dùng chung). Tracker: 04b `done` (PR #96), 04c triage, dòng tiến độ `docs/supporting/plan/README.md`.

Lệch so với triage ban đầu: định bật quy ước tên cho `shared/composables` ở 04d, nhưng composable đã đổi tên `use*` vi phạm quy ước cũ, nên bật ngay ở 04c và bỏ qua riêng `UsePwa.ts`.

Gate mục 3 (public entry) không áp dụng: `shared/` là code dùng chung không biết nghiệp vụ, không phải module hay integration.

Lệnh đã chạy (Node 22.21.1): `npm run lint` đạt (lần đầu 7 lỗi tên file ở `shared/composables` do quy ước cũ, đã xử lý như trên); `npm run typecheck` đạt; `npx vitest run --maxWorkers=2` đạt 45 file, 387 test; `npm run build` đạt; `npm run knip` đạt (hint `.css` có sẵn); `npm run format:check` đạt; `git diff --check` sạch; `npm run docs:check` chỉ còn link Storefront có từ trước. Không chạy E2E local; CI sẽ chạy.

### 01/12/2026 — sửa theo review PR #100 và CI

CI đỏ ở `docs:check`: 2 link trong `docs/supporting/archive` và `docs/supporting/research` trỏ `UseListState.ts`. Local không bắt được vì Windows không phân biệt hoa thường; đã kiểm toàn bộ link docs bằng `git ls-files` (phân biệt hoa thường), chỉ có 2 link này. Template PR đổi sau PR #98, đã viết lại body.

Review hai trục (chuẩn code, spec). Đã sửa: `naming.md` liệt kê đúng các thư mục trong `NEW_ROOTS` và quy tắc `Use` + PascalCase chỉ còn ở `features/`; rule tầng đáy của `form/`, `formatting/` ghi ở `project-structure.md` (owner của quy tắc `shared/`), bỏ khỏi `module-boundaries.md`; 2 ca spec ESLint còn đường dẫn đã xoá; group UI dùng chung tách thành hằng `SHARED_UI` cho `libIsBottom` và `noSharedUiInI18n`.

Nhánh được rebase lên `dev` (`39f7dcc`, gồm PR #97, #98) và đổi tên sang `chore/04c-shared-helpers` theo quy ước nhánh mới của `docs/agents/git-flow.md`.

Gate mục 3 kết luận không áp dụng cho `shared/` theo đúng chữ của spec (chỉ module/integration); chưa có xác nhận riêng của người dùng.

### 01/12/2026 — đã merge

Merge vào `dev` qua PR #101 (squash commit `959315c`). Chuyển `Status: done`. Câu hỏi gate mục 3 cho `shared/` ở comment trên vẫn chờ người dùng xác nhận; không chặn issue sau.
