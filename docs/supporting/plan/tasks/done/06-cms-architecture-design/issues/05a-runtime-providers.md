# Chuyển runtime, providers và QueryClient factory

Type: task
Status: done
Blocked by: 04c

Work Item: `P0-FND-CMS-05A` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Composition root và provider của app, theo cột đích của [inventory](../inventory.md):

| Nguồn | Đích |
|---|---|
| `src/app/Runtime.ts`, `Runtime.spec.ts` | `src/app/runtime.ts`, `runtime.spec.ts` |
| `src/app/config/Env.config.ts`, `Env.config.spec.ts`, `Ui.config.ts` | `src/app/config/env.config.ts`, `env.config.spec.ts`, `ui.config.ts` |
| `src/app/providers/ErrorHandling.ts`, `ErrorHandling.spec.ts` | `src/app/providers/errorHandling.ts`, `errorHandling.spec.ts` |
| `src/shared/lib/query/QueryClient.ts` | `src/app/providers/queryClient.ts` |
| `src/shared/lib/query/VueQuery.d.ts` | `src/app/providers/vueQuery.d.ts` |

Consumer phải sửa cùng PR: `src/main.ts`, `src/testing/render.ts`, `vite.config.ts` và `tsconfig.node.json` (đường dẫn `Ui.config.ts`), `eslint.config.ts`, `eslint.config.spec.ts`.

Tách từ issue 05 (người dùng đồng ý 01/12/2026). Không đổi hành vi; không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

1. `git mv` theo bảng; nội dung chỉ đổi đường dẫn import. Xoá thư mục `src/shared/lib/query/`.
2. `createAppQueryClient` giữ một trách nhiệm: dựng `QueryClient` từ tham số (`onMutationError`, `retry`) và error policy của `integrations/backend`. Không import `@app/runtime`, router hay Session; runtime là nơi duy nhất nối các object (production và test dùng chung factory qua `createAppRuntime(overrides)`).
3. `eslint.config.ts`:
   - Thêm `app` vào `NEW_ROOTS`. `src/app/router/**` và `src/app/views/*.spec.ts` chưa đổi tên: thêm `ignores` tạm cho hai glob này ở block đặt tên cây đích, kèm comment "issue 05d xoá dòng này" (cùng cách 04c làm với `UsePwa.ts`).
   - Dòng `app/runtime` chỉ còn `src/app/runtime.ts`; comment `app/Runtime.ts` đổi theo.
   - Dòng `app/providers` thêm restriction cấm `@app/runtime` (provider không import ngược composition root).
4. `eslint.config.spec.ts`: đổi ca `@app/Runtime` sang `@app/runtime`; thêm ca `src/app/providers/queryClient.ts` import `@app/runtime` bị chặn, và `@integrations/backend/errors/errorPolicy` được phép.
5. Docs (mục 2 của gate): `docs/canonical/conventions/project-structure.md` (cây thư mục: `shared/lib/query` biến mất, `app/providers/queryClient.ts` xuất hiện), `naming.md` (danh sách `NEW_ROOTS`), `module-boundaries.md` (tên `app/runtime.ts`), `ui-components.md` (`ui.config.ts`), `docs/canonical/architecture/http-session.md` mục "Session và composition root", `docs/canonical/architecture/README.md` (trạng thái migration), `GLOSSARY.md` dòng **App runtime** (vị trí thật, bỏ "sau migration"). Sửa mọi link docs trỏ tới file đã đổi tên; kiểm bằng `git ls-files` vì Windows không phân biệt hoa thường (bài học từ 04c).

## Tiêu chí hoàn tất

- Không còn `src/shared/lib/query/`; `src/app/` (trừ `router/`, `views/*.spec.ts` chờ 05d) theo quy ước tên cây đích và lint kiểm.
- Giữ nguyên các ca của `runtime.spec.ts` (Session và locale vào mọi request, về `auth.login` khi refresh hỏng hoặc sau logout, toast lỗi mutation trừ mutation tự xử lý, không toast lỗi query, báo Hết phiên) và `errorHandling.spec.ts`, `env.config.spec.ts`. Không thêm test ngoài ca lint ở bước 4 (C11 không áp dụng, issue 01).
- Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice). Mục 3: `app/` không phải module hay integration; ghi rõ "không áp dụng" trong report như 04c.
- Lệnh: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run knip`, `npm run docs:check`, `git diff --check`; E2E do CI chạy. Dưới ~400 dòng thay đổi không tính rename.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Issue 05 gốc (đã tách)](05-runtime-layout-auth.md)
- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 02/12/2026 — report

- `git mv` theo bảng (đổi hoa thường qua tên tạm, vì hệ thống file không phân biệt hoa thường làm `git mv` thẳng bị bỏ qua): `app/runtime.ts`, `runtime.spec.ts`, `config/env.config.ts`, `env.config.spec.ts`, `ui.config.ts`, `providers/errorHandling.ts`, `errorHandling.spec.ts`, `providers/queryClient.ts`, `providers/vueQuery.d.ts`. `src/shared/lib/query/` không còn. Nội dung chỉ đổi đường dẫn import.
- Consumer: `src/main.ts`, `src/testing/render.ts`, `src/app/runtime.ts` (import env, error handling, query client), `vite.config.ts` và `tsconfig.node.json` (`ui.config.ts`).
- `createAppQueryClient` vốn chỉ import `@tanstack/vue-query` và `errors/errorPolicy`; không import runtime, router hay Session: giữ nguyên.
- `eslint.config.ts`: `app` vào `NEW_ROOTS`, `ignores` tạm cho `src/app/router/**` và `src/app/views/*.spec.ts` (comment "issue 05d xoá"); dòng `app/runtime` chỉ còn `src/app/runtime.ts`; dòng `app/providers` thêm restriction `noRuntime` cấm `@app/runtime`.
- `eslint.config.spec.ts`: ca `@app/Runtime` → `@app/runtime`, đường dẫn file đổi theo; thêm ca `src/app/providers/queryClient.ts` import `@app/runtime` bị chặn (ca `errorPolicy` được phép đã có). Bỏ ca `queryClient` import `@shared/composables/useNotify` bị chặn: ca đó bảo vệ quy tắc tầng của `shared/lib` (không import `shared/composables`); file nay ở `app/providers`, nơi §A cho phép import `shared/`, nên ca không còn mô tả quy tắc nào. Ca "cây cũ giữ quy ước" đổi sang `src/shared/lib/api/Permission.ts` (vẫn ở cây cũ).
- Docs (gate mục 2): `project-structure.md`, `naming.md` (danh sách thư mục cây đích, ví dụ Config), `module-boundaries.md`, `ui-components.md`, `api-errors.md`, `http-session.md`, `data-flow.md`, `docs/canonical/architecture/README.md`, `GLOSSARY.md` (**App runtime**: vị trí thật), `DESIGN.md`; link trong `docs/supporting/research` và `docs/supporting/archive` trỏ file mới. Kiểm bằng `git grep` (phân biệt hoa thường) và `docs:check`.
- Gate mục 3 (public entry): không áp dụng, `app/` không phải module hay integration.
- Các ca của `runtime.spec.ts`, `errorHandling.spec.ts`, `env.config.spec.ts` giữ nguyên. Lệnh: `npm run lint`, `typecheck`, `test`, `build`, `knip`, `docs:check`, `format:check`, `git diff --check` đạt. Khoảng 136 dòng đổi, không tính rename.
