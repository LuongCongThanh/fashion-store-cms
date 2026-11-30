# Chuyển hạ tầng test sang testing/

Type: task
Status: done
Blocked by: 03

## Mục tiêu và owner

`src/test/**` → `src/testing/**` (`intl`, `numberField`, `pwaRegisterStub`, `render`, `renderFeature`, `select`, `setup`, `factories/{category,user}.factory`), mọi spec import chúng, `vitest.config.ts` (setup file, alias stub PWA).

Tách từ issue 04 (người dùng đồng ý 30/11/2026) vì một PR cho cả issue 04 vượt xa giới hạn ~400 dòng. Không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Chuyển theo inventory và đổi tên camelCase; đổi import của mọi consumer (kể cả `vi.mock`). Xoá alias `@test` (tsconfig, `internalPattern` của perfectionist, rule `noTest`, `TEST_FILES`, docs) vì thư mục đã rỗng (quyết định ở issue 02).

## Tiêu chí hoàn tất

Mọi test chạy bằng setup mới; `src/test/` không còn; không còn import `@test/*`; lint/typecheck/test/build đạt.

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển. File đích lấy đúng cột đích của inventory; sửa link docs trỏ tới file đã chuyển.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. C11 không áp dụng (issue 01).

## Tham chiếu

- [Issue 04 gốc (đã tách)](04-shared-i18n-testing.md)
- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — triển khai (report)

Nhánh `refactor/migration-04a-testing` từ `dev` (`82fa2b3`, sau khi PR #94 merge); commit `56e99d0`, PR #95.

File đổi và lý do:

- `git mv` 9 file `src/test/**` → `src/testing/**` với tên camelCase (`intl`, `numberField`, `pwaRegisterStub`, `render`, `renderFeature`, `select`, `setup`, `factories/{category,user}.factory`); xoá thư mục `src/test`. Import tương đối trong `renderFeature.ts` đổi sang alias `@testing/*`.
- 34 file spec/helper đổi import `@test/*` → `@testing/*` (kể cả `vi.mock`).
- `vitest.config.ts`: setup file và alias stub PWA trỏ `src/testing/`.
- Xoá alias `@test`: `tsconfig.app.json`, `internalPattern` của perfectionist, `noTest`, `TEST_FILES`, block tắt `no-unsafe-*`, message của `noApp`; spec ESLint đổi các ca `src/test/Render.ts`, `@test/Render` sang đường dẫn mới.
- Docs: `project-structure.md` (bảng alias, vòng đời alias cũ, thư mục test), `module-boundaries.md`, `naming.md`, `api-errors.md`, `testing/runtime.md`, `architecture/app-capabilities.md`. Tracker: issue 03 `done` (PR #94), tách issue 04 thành 04a–04d, issue 05 `Blocked by: 04d`, dòng tiến độ trong `docs/plan/README.md`.

Lệnh đã chạy (Node 22.21.1): `npm run lint` đạt (lần đầu 1 lỗi khoảng trắng giữa nhóm import trong `renderFeature.ts`, đã `--fix`); `npm run typecheck` đạt; `npx vitest run --maxWorkers=2` đạt 45 file, 375 test; `npm run build` đạt; `npm run knip` đạt (hint `.css` có sẵn); `npm run format:check` đạt; `npm run docs:check` chỉ còn link Storefront có từ trước. Không chạy E2E vì `e2e/` không dùng `src/test`; CI sẽ chạy.

### 30/11/2026 — sửa theo review PR #95

Review hai trục (chuẩn code, spec). Đã sửa: dòng trống cuối 3 file tracker (`git diff --check`); comment còn trỏ `src/test` trong `src/app/Runtime.ts` và `eslint.config.ts`; block tắt `no-unsafe-*` dựng từ `TEST_FILES` thay vì khai báo lặp; `docs/architecture/README.md` ghi `integrations/backend` và `testing` đã có (dòng này còn sót từ issue 03); bỏ câu lịch sử "đã xoá ở issue 04a" khỏi `module-boundaries.md`, `project-structure.md`; `naming.md` chuyển dòng test factory sang bảng cây đích; `docs/agents/issue-tracker.md` ghi quy ước hậu tố chữ cho sub-ticket; ngày cập nhật của `docs/plan/README.md`.

Gate mục 3 (public entry) không áp dụng: `testing/` không phải module hay integration, chỉ file test được import (`noTest`). Đóng issue 03 nằm trong PR này vì là sổ sách sau khi PR #94 merge.

### 30/11/2026 — đóng issue

PR #95 đã merge vào `dev` (squash `d7aa3c3`), CI xanh toàn bộ (lint, typecheck, test, build, e2e, knip, openapi-contract).
