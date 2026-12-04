# Chuyển HTTP, Generated API và error policy

Type: task
Status: done
Blocked by: 02

## Mục tiêu và owner

shared/lib/api → integrations/backend; generator, CI contract diff, contract-bump workflow/script (cả generated path khi git add và PR body), coverage/ignore/alias và tất cả direct consumers.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Di chuyển transport/generated/error modules theo mapping; đổi imports tất cả consumer trong cùng slice. Giữ Axios/error/refresh adapter behavior. Chưa tách toàn bộ feature API hoặc củng cố typing trong PR path-only này.

## Tiêu chí hoàn tất

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển trong slice.

Generator cho nội dung contract tương đương, không bump Contract Version; CI diff trỏ đúng target; HttpClient/error tests và build/typecheck pass; không sửa generated thủ công.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — triage (grilling)

Chờ PR #93 (issue 02) merge. Người dùng chốt:

1. **Tên file Generated API:** `src/integrations/backend/generated/api.generated.ts`. Sửa cùng PR mọi chỗ trỏ tới `Api.generated.ts`: `scripts/GenApi.ts`, `scripts/contract-bump.sh` (PR body và `git add`), `.github/workflows/ci.yml` (contract diff), coverage exclude trong `vitest.config.ts`, `.prettierignore`, ignores của `eslint.config.ts`. Nội dung sinh ra không đổi, không bump Contract Version.
2. **Public entry của `integrations/backend`** (gate 3), allowlist đường dẫn file như module:
   - mọi nơi: `endpoints/**`, `errors/apiError`, `errors/errorCode`, `permission`;
   - chỉ `app/` và `modules/auth`: `session/session`; file test được dùng type của session;
   - `client/httpClient`: chỉ `endpoints/` và endpoint cũ ở `features/*/api/` (tạm thời tới khi các slice chuyển hết endpoint);
   - còn lại (`mappers/`, `session.store`…) là riêng tư.

Còn mở: `errors/errorPolicy`. Đề xuất ban đầu "chỉ `app/`" không khớp source: `shared/components/feedback/ErrorState.vue` (`messageKeyOf`), `shared/composables/UseNotify.ts` (`isSilent`, `messageKeyOf`) và `shared/lib/query/QueryClient.ts` (đích `app/providers/queryClient.ts`) đang dùng.

### 30/11/2026 — chốt `errorPolicy`

Người dùng đồng ý: `errors/errorPolicy` cho `app/` và `shared/` import, `modules/` thì không (theo thiết kế: policy chỉ phân loại, app/composable quyết định hiển thị; module hiển thị lỗi qua `useNotify` hoặc `ErrorState`). Khi làm issue này, nếu thấy module nào import thẳng `ErrorPolicy` thì báo lại, không tự nới rule.

Triage xong: `ready-for-agent`, vẫn chờ PR #93 (issue 02) merge.

### 30/11/2026 — triển khai (report)

Nhánh `refactor/migration-03-backend-foundation` từ `dev` (`9d58a8f`, sau khi PR #93 merge). Chưa commit/push.

File đổi và lý do:

- `git mv` sang `src/integrations/backend/`: `generated/api.generated.ts`, `client/httpClient(.spec).ts`, `errors/apiError.ts`, `errors/errorCode.ts`, `errors/errorPolicy(.spec).ts`. Import tương đối trong các file này đổi theo tên mới.
- Tách `Permission.ts`: `Permission` → `integrations/backend/permission.ts`; `PendingPermission`, `RequiredPermission` ở lại `shared/lib/api/Permission.ts` cho tới issue 05 (4 consumer `RequiredPermission` giữ đường dẫn cũ).
- 54 file consumer đổi import (kể cả `vi.mock`), `eslint --fix` sắp lại thứ tự import.
- Generator/CI: `scripts/GenApi.ts` (output và banner), `scripts/contract-bump.sh` (PR body, `git add`), `ci.yml` (contract diff), coverage exclude `vitest.config.ts`, `.prettierignore`, ignores `eslint.config.ts`.
- `eslint.config.ts`: allowlist `INTEGRATION_PUBLIC` và quyền riêng theo quyết định triage; file test miễn (`TEST_EXEMPT`); allowlist không chặn trùng `generated/` (do `noGenerated` quyết định). Bỏ rule chết `noDto` và dòng `shared/lib/api (DTO ok)`; `noHttpInSharedUi` chỉ còn đường dẫn mới. Thêm dòng `app` riêng.
- `eslint.config.spec.ts`: sửa ca cũ theo đường dẫn mới; 24 ca allowlist integration; test allowlist trỏ tới file có thật.
- Docs: `module-boundaries.md` (allowlist integration, bảng interface), `api-errors.md`, `data-flow.md`, `http-session.md`, `docs/canonical/architecture/README.md`, `naming.md`, `project-structure.md`, `testing/strategy.md`, `GLOSSARY.md` (vị trí Generated API). Sửa đích 2 link trong `docs/supporting/archive` và `docs/supporting/research` trỏ tới file đã chuyển.

Lệch so với quyết định triage: `app/` được dùng `client/httpClient` (triage chỉ ghi `endpoints/` và endpoint cũ). `app/Runtime.ts` tạo HTTP client bằng `createHttpClient`, đúng thiết kế đã duyệt (Q13/Q17: runtime nối HTTP/session). `errorPolicy` khớp triage: chỉ `app/` và `shared/` dùng, không module nào import thẳng.

Lệnh đã chạy (Node 22.21.1):

- `npm run lint` đạt; `npm run typecheck` đạt (lần đầu lỗi vì import tương đối còn tên cũ `./ApiError`, đã sửa); `npm run build` đạt; `npm run knip` đạt (hint `.css` có sẵn); `npm run format:check` đạt.
- `npm run gen:api` (OPENAPI_URL `openapi-v0.7.0`): nội dung type giống hệt, chỉ khác dòng banner do generator in; giữ bản sinh ra, không sửa tay, không bump Contract Version.
- `npm test`: hai lần chạy mặc định có 8 rồi 4 test timeout 5s ở các file khác nhau (`CmsRouting`, `OrderListView`, `ProductListView`…); chạy riêng 7 file đó đạt 176/176. Chạy cùng lệnh trên `dev` (`9d58a8f`, worktree tạm) cũng timeout 2 test, nên đây là timeout do máy tải nặng, có sẵn. `npx vitest run --maxWorkers=2`: đạt 45 file, 368 test.
- `npm run docs:check`: chỉ còn link Storefront có từ trước.
- Không chạy E2E vì không đổi UI hay luồng; CI sẽ chạy.

C11: không áp dụng (issue 01); không thêm test ngoài ca ranh giới mà gate 3 cần.

### 30/11/2026 — sửa theo review PR #94

Review hai trục (chuẩn code, spec). Đã sửa:

- Thu hẹp quyền riêng cho đúng nơi dùng thật: `client/httpClient` + `session/session` chỉ cho `app/Runtime.ts`; `errors/errorPolicy` cho `app/providers/` và `shared/`; router và phần còn lại của `app/` chỉ dùng `INTEGRATION_PUBLIC`.
- File test không còn được miễn toàn bộ: mỗi rule integration có bản test (`TEST_VARIANT`) chỉ thêm `session/session`, đúng quyết định triage. Hiện không file test nào import phần riêng khác.
- Quyền riêng của module khai báo theo bảng `MODULE_INTEGRATION_EXTRA` thay cho so sánh `module === 'auth'`. `INTEGRATION_PUBLIC` là đường dẫn literal được escape (kết thúc `/` là cả thư mục).
- Docs: GLOSSARY (DTO import ở đâu), `data-flow.md` (`noGenerated` thay `noDto`), `docs/canonical/architecture/README.md` (Permission tách hai file), `naming.md`, `api-errors.md`, `module-boundaries.md` (tên file mới, quyền riêng, ánh xạ allowlist ↔ public symbols).

Người dùng xác nhận 30/11/2026: `app/Runtime.ts` được dùng `client/httpClient` dù triage ghi "chỉ `endpoints/` và endpoint cũ". Runtime phải gọi `createHttpClient`; thiết kế đã duyệt (ADR 0002, Q13/Q17) đặt việc nối HTTP/session ở runtime.

Ghi nhận, không sửa trong issue này:

- Phụ thuộc vòng tạm thời `integrations/backend/client/httpClient.ts` → `shared/lib/session/Session` → `integrations/backend/errors/apiError`; hết khi issue 05 chuyển session vào `integrations/backend/session`.
- `docs/canonical/testing/strategy.md` bảo test lấy kiểu fake data từ Generated API, nhưng `noGenerated` vẫn áp cho file test (có sẵn từ thời `noDto`). Cần quyết định riêng nếu muốn đổi.
- Đổi `Status: done` của issue 02 nằm trong PR này (sổ sách sau khi PR #93 merge).

### 30/11/2026 — đóng issue

PR #94 đã merge vào `dev` (squash `82fa2b3`), CI xanh toàn bộ (lint, typecheck, test, build, e2e, knip, openapi-contract).
