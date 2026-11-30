# Chuẩn bị naming, alias và import boundaries

Type: task
Status: done
Blocked by: 01

## Mục tiêu và owner

eslint.config.ts, eslint.config.spec.ts, tsconfig, glob/import sorting và owner docs.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Enforce PascalCase Vue, useCamelCase composable, camelCase TS, kebab-case folder, .spec.ts. Cho coexist paths cũ/mới có phạm vi. Enforce modules public entries, integration không import module/app, nested workflows, production không import testing.

## Tiêu chí hoàn tất

Có ca import hợp lệ/bị cấm, nested paths, DTO boundary và test exemption; lint/typecheck không nới rule toàn cục; cũ/mới cùng chạy trong giai đoạn migration.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — triage

Issue 01 đã xong (PR #90), nên chuyển sang `ready-for-agent`. Trước khi bắt tay làm, cần chốt trong phiên grilling hai ô mà issue 01 giao lại: hình thức public entry thay cho `UseCategories/UseColors/UseSizes/UseRoles/UseOrders.ts`, và bộ alias mới thay cho 7 alias hiện tại.

### 30/11/2026 — chốt public entry và alias (grilling)

Người dùng đồng ý:

1. **Public entry = allowlist đường dẫn file trong ESLint**, không có file re-export/`*.public.ts`. Module khác import thẳng file sở hữu symbol (ví dụ `modules/categories/queries/useCategoriesQuery.ts`, `modules/categories/types/category.types.ts`). Danh sách lấy từ bảng public symbols của inventory (auth, categories, colors, sizes, roles, orders); `<x>.routes.ts` chỉ `app/router` được import. Docs kiến trúc trỏ tới allowlist.
2. **Mỗi thư mục gốc một alias**: `@app`, `@layouts`, `@modules`, `@integrations`, `@shared`, `@i18n`, `@assets`, `@testing`; `styles`/`pwa` chỉ thêm alias khi có file TS import tới. Không có `@/`. Alias cũ `@features`, `@locales`, `@test` chạy song song trong giai đoạn migration.

### 30/11/2026 — import nội bộ và vòng đời alias cũ (grilling)

Người dùng đồng ý:

3. **Import trong module giữ quy tắc hiện tại**, chỉ đổi `@features` thành `@modules`: import nội bộ bằng alias của chính module, `./` chỉ cho file cùng thư mục, cấm mọi `../` trong `src/` (kể cả `import()` động và `vi.mock()`). Lint chặn workflow anh em import file riêng của nhau; code dùng chung ở gốc module.
4. **Alias cũ bị xoá trong slice làm rỗng thư mục của nó**: `@test`, `@locales` ở issue 04; `@features` ở slice nghiệp vụ cuối cùng. Issue 15 chỉ kiểm tra không còn sót.

Phiên grilling cho issue 02 hoàn tất; không còn quyết định mở trước khi triển khai.

### 30/11/2026 — triển khai (report)

Nhánh `refactor/migration-02-naming-boundaries` từ `dev` (`a570351`). Chưa commit/push. Không chuyển file source nào; cây mới chưa có thư mục, rule được kiểm bằng đường dẫn giả trong `eslint.config.spec.ts`.

File đổi và lý do:

- `eslint.config.ts`: thêm `MODULES` (13 module, workflow lồng của products), `MODULE_TECH_DIRS`, `MODULE_PUBLIC` (allowlist public entry của auth, categories, colors, orders, roles, sizes theo bảng public symbols của inventory). Dòng ranh giới mới cho gốc module, từng workflow và `components/` của chúng; `integrations/` (không phụ thuộc ngược, được dùng generated); generated API chỉ trong `integrations/backend` và endpoint cũ `features/*/api/`; `@testing/*` chỉ cho test; router là nơi duy nhất import `<module>.routes`. Feature cũ, layouts, shared, default nhận thêm module boundary/no-generated để cũ/mới cùng chạy. Đặt tên: block riêng cho `NEW_ROOTS` (folder kebab-case, `.vue` PascalCase, `.ts` camelCase + hậu tố vai trò, file trong `composables/` phải `useXxx`); block cũ loại `NEW_ROOTS` ra nên không nới rule cũ. `app/`, `layouts/`, `shared/`, `assets/` giữ quy ước cũ cho tới slice 04/05.
- `eslint.config.spec.ts`: 56 ca import cây đích (hợp lệ/bị cấm, nested workflow, components, DTO/generated, integrations, testing exemption, cũ/mới cùng chạy); 3 test đối chiếu `MODULES`/`MODULE_PUBLIC` với `src/modules` thật; 23 ca đặt tên cây đích và cây cũ.
- `tsconfig.app.json`: alias `@modules`, `@integrations`, `@i18n`, `@testing`; alias cũ giữ nguyên. `internalPattern` của perfectionist liệt kê đủ alias cũ và mới.
- Docs: `module-boundaries.md` (mục Ranh giới của cây đích), `naming.md` (mục Cây đích), `project-structure.md` (bảng alias, vòng đời alias cũ; sửa câu "trong feature được `../` một cấp" vốn mâu thuẫn với rule cấm mọi `../`), `docs/architecture/README.md` (trỏ tới allowlist).

Tên file query trong allowlist (`queries/useCategoriesQuery`…) là đích dự kiến; slice sở hữu được đổi nếu chọn tên khác, sửa allowlist trong cùng thay đổi (test báo nếu lệch file thật).

Lệnh đã chạy (Node 22.21.1 theo `.nvmrc`): `npm run lint` đạt; `npm run typecheck` đạt (lần đầu lỗi do import `./eslint.config` thiếu đuôi `.ts`, đã sửa); `npm test` đạt 45 file, 338 test; `npm run build` đạt; `npm run knip` đạt (chỉ có hint `.css` sẵn có); `npm run format:check` đạt. `npm run docs:check` lỗi 1 link có từ trước, không thuộc issue này: `docs/plan/initiatives/category-end-to-end/map.md` trỏ sang repo Storefront không có trên máy. Không chạy E2E vì không đổi source/UI.

C11: không áp dụng cho migration (đã xác nhận ở issue 01); test thêm là tiêu chí hoàn tất của chính issue này.

### 30/11/2026 — sửa theo review PR #93

Review hai trục (chuẩn code, spec). Đã sửa:

- `components/` của module chỉ bị chặn gọi `client/`, `endpoints/`, `session/` của `integrations/backend`, không chặn mọi `@integrations/*`: `PermissionMatrix.vue` (đích `modules/roles/components/`, slice 09) cần `import type { Permission }` từ `integrations/backend/permission.ts` theo inventory.
- Generated API chỉ trong `src/integrations/backend/**`; phần khác của `integrations/` có `noGenerated`.
- Thêm ca `*.test.ts` bị từ chối ở cây mới.
- Docs: bảng ESLint rules và ghi chú test trong `module-boundaries.md`; câu alias tự mâu thuẫn trong `project-structure.md`; `naming.md` trỏ tới `NEW_SUFFIX` thay vì chép danh sách hậu tố.

Ghi nhận, không sửa trong issue này:

- `auth: types/permission.types` trong allowlist lấy từ inventory (dòng tách `Permission.ts`: `PendingPermission`, `RequiredPermission` → `modules/auth/types/permission.types.ts`), vì layouts, app, test và dashboard đang dùng `RequiredPermission`; bảng public symbols chỉ liệt kê file `UseAuth.ts` và `Auth.types.ts`.
- Public entry của `integrations/` (gate 3 của spec) chuyển cho issue 03, khi `integrations/backend` có source.
- Ngoại lệ `PascalCase.spec.ts` ở cây mới không phân biệt được spec của `.vue` với spec của file TS camelCase (check-file chỉ thấy tên file); review PR sẽ bắt trường hợp lệch.
- Smell trùng lặp khuôn regex (`featureBoundaryFor`/`moduleBoundaryFor`, `SUFFIX`/`NEW_SUFFIX`) giữ nguyên; cây cũ bị xoá ở issue 15 thì phần trùng tự biến mất.

### 30/11/2026 — đóng issue

PR #93 đã merge vào `dev` (squash `9d58a8f`), CI xanh toàn bộ (lint, typecheck, test, build, e2e, knip, openapi-contract).

