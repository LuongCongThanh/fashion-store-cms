# Đổi tên router, views và layouts theo cây đích

Type: task
Status: done
Blocked by: 05c

Work Item: `P0-FND-CMS-05D` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Theo cột đích của [inventory](../inventory.md):

- `src/app/router/{Guards,Guards.spec,Router,Routes}.ts` → `guards.ts`, `guards.spec.ts`, `router.ts`, `routes.ts`; `RouteMeta.d.ts` → `routeMeta.d.ts`.
- `src/app/views/CmsRouting.spec.ts`, `Layout.spec.ts` → `cmsRouting.spec.ts`, `layout.spec.ts`; `ForbiddenView.vue`, `NotFoundView.vue` giữ tên.
- `src/layouts/Navigation.ts`, `Navigation.spec.ts` → `navigation.ts`, `navigation.spec.ts`; `AuthLayout.vue`, `DashboardLayout.vue`, `layouts/components/*.vue` giữ tên.

Consumer phải sửa cùng PR: `src/app/runtime.ts` (`@app/router/router`), `src/layouts/components/AppBreadcrumb.vue`, `SidebarNav.vue`, các `<x>.routes.ts` nếu import `RouteMeta`, `eslint.config.ts`, `eslint.config.spec.ts`.

Tách từ issue 05 (người dùng đồng ý 01/12/2026). Không đổi hành vi; không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

1. `git mv` theo danh sách; nội dung chỉ đổi đường dẫn import.
2. `eslint.config.ts`: thêm `layouts` vào `NEW_ROOTS`; xoá `ignores` tạm `src/app/router/**`, `src/app/views/*.spec.ts` mà 05a thêm; dòng `app/router/routes` chỉ còn `src/app/router/routes.ts`. `eslint.config.spec.ts`: bỏ ca đường dẫn cũ (`src/app/router/Routes.ts`, `src/layouts/Navigation.ts`), giữ ca tương ứng với đường dẫn mới.
3. Docs (mục 2 của gate): `docs/canonical/conventions/naming.md` (`NEW_ROOTS`), `project-structure.md`, `docs/canonical/architecture/navigation.md`, `docs/canonical/architecture/README.md` (trạng thái migration). Sửa mọi link docs trỏ tới file đổi tên, kiểm bằng `git ls-files`.

## Tiêu chí hoàn tất

- Mọi file trong `src/app/` và `src/layouts/` theo quy ước tên cây đích, lint kiểm, không còn `ignores` tạm cho chúng.
- URL, guard (đăng nhập, quyền, 403/404), redirect, breadcrumb, menu theo quyền giữ nguyên: `guards.spec.ts`, `cmsRouting.spec.ts`, `layout.spec.ts`, `navigation.spec.ts` xanh; E2E auth/layout do CI chạy.
- Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice). Mục 3: `app/`, `layouts/` không phải module hay integration, ghi "không áp dụng" trong report.
- Lệnh: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run knip`, `npm run docs:check`, `git diff --check`.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Issue 05 gốc (đã tách)](05-runtime-layout-auth.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 02/12/2026 — report

- `git mv` (đổi hoa thường qua tên tạm): `app/router/guards(.spec).ts`, `router.ts`, `routes.ts`, `routeMeta.d.ts`; `app/views/cmsRouting.spec.ts`, `layout.spec.ts`; `layouts/navigation(.spec).ts`. `ForbiddenView.vue`, `NotFoundView.vue`, `AuthLayout.vue`, `DashboardLayout.vue`, `layouts/components/*.vue` giữ tên. Nội dung chỉ đổi đường dẫn import.
- Consumer: `app/runtime.ts` (`@app/router/router`), `app/router/router.ts`, `guards.spec.ts`, `app/views/cmsRouting.spec.ts`, `layouts/components/AppBreadcrumb.vue`, `SidebarNav.vue`, `layouts/navigation.spec.ts`; comment trong `modules/auth/auth.routes.ts`. Không route module nào import `RouteMeta` trực tiếp (khai báo module augmentation).
- `eslint.config.ts`: `layouts` vào `NEW_ROOTS`; xoá `ignores` tạm `src/app/router/**`, `src/app/views/*.spec.ts`; dòng `router routes` chỉ còn `src/app/router/routes.ts`.
- `eslint.config.spec.ts`: ca import của `src/app/router/Routes.ts`, `Guards.ts`, `src/layouts/Navigation.ts` đổi sang đường dẫn mới; thêm ca tên hợp lệ (`app/router/guards.ts`, `routeMeta.d.ts`, `app/views/cmsRouting.spec.ts`, `layouts/navigation.ts`, `layouts/AuthLayout.vue`) và ca báo lỗi (`app/router/Guards.ts`, `layouts/Navigation.ts`), chứng minh lint kiểm hai thư mục.
- Docs: `naming.md` (`NEW_ROOTS` có `layouts/`; cây cũ chỉ còn `features/`, `assets/`; ví dụ "Module thường" đổi sang `CategoryTree.ts`), `project-structure.md` (ví dụ alias `@app/router/router`, chỉ `app/runtime.ts` dùng), `architecture/navigation.md`, `architecture/README.md` (trạng thái migration), `app-capabilities.md`, `module-structure.md`, `module-boundaries.md`; link trong `docs/supporting/research`, `docs/supporting/archive` trỏ file mới. Kiểm bằng `git grep` và `docs:check`.
- Gate mục 3 (public entry): không áp dụng, `app/` và `layouts/` không phải module hay integration.
- Lệnh: `npm run lint`, `typecheck`, `test` (45 file, 390 test; `guards.spec.ts`, `cmsRouting.spec.ts`, `layout.spec.ts`, `navigation.spec.ts` đạt), `build`, `knip`, `docs:check`, `format:check`, `git diff --check` đạt.
