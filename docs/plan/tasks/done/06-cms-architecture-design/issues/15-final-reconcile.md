# Dọn compatibility và đối chiếu kiến trúc thực tế

Type: task
Status: done
PR: #157
Blocked by: 04d, 08, 09, 10, 11, 12, 13, 14, 16

## Mục tiêu và owner

Toàn repo paths/docs/config/rules/tests/generator references.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Xoá alias `@features` (khi `src/features/` đã rỗng sau 08–14): `tsconfig.app.json`, `internalPattern` của perfectionist, `eslint.config.ts` (rule/feature rows đọc `src/features`), `eslint.config.spec.ts`, comment trong `scripts/GenApi.ts` và docs (`project-structure.md`, `module-boundaries.md`, `GLOSSARY.md`). Xoá alias/path/rule tạm còn lại; rà private import/cycle/dead exports; CONVENTIONS/FE_architecture/README khớp source; không sửa glossary nghiệp vụ thành spec kỹ thuật.

## Đối chiếu coverage API toàn repo

Rà source cuối (direct HTTP, endpoint wrappers, runtime refresh và callers) đối chiếu ngược [checklist operation](../api-contract-checklist.md), không chỉ dùng generated diff. Mọi Backend operation đã phát hành và còn sử dụng phải typed theo method/path/params/query/body/response; không còn unverified/legacy-untyped, kể cả auth đã chuyển trước pilot. Pending chỉ hợp lệ khi có bằng chứng gating/ticket nhu cầu Backend; external storage có adapter contract riêng. Báo denominator và số operation từng trạng thái, evidence typechecking tương ứng; không tính pending/external thành typed.

## Tiêu chí hoàn tất

Không source cũ/mới trùng owner; full lint/format/typecheck/tests/build + critical E2E và contract check; knip theo policy nonblocking hiện hành; report rõ mọi giới hạn. Coverage typed của mọi Backend operation đã phát hành/còn sử dụng phải 100%; không đóng issue nếu chỉ endpoint pilot đạt. Contract-generated diff và typecheck toàn repo xanh không thay kiểm coverage này.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — alias cũ

Theo quyết định ở issue 02: alias cũ được xoá trong slice làm rỗng thư mục (`@test`/`@locales` ở 04, `@features` ở slice nghiệp vụ cuối). Issue này chỉ kiểm tra không còn alias, import hay config nào trỏ tới `@features`, `@locales`, `@test`.

### 01/12/2026 — nới `Blocked by` và nhận việc xoá `@features`

Người dùng đồng ý chạy 08–14 song song sau pilot 07 (xem [spec](../spec.md#delivery)), nên không còn "slice nghiệp vụ cuối" cố định. Issue này chờ 04d và 08–14, và nhận việc xoá alias `@features` (trước đây giao cho slice nghiệp vụ cuối theo quyết định ở issue 02). `@test`, `@locales` đã xoá ở 04a/04b; issue này chỉ kiểm không còn sót.

### 03/12/2026 — report

Người dùng yêu cầu làm tiếp cho xong feature sau issue 13 (03/12/2026).

- **Xoá `@features`:** `tsconfig.app.json` (path), `eslint.config.ts` (bỏ `fs`, `FEATURES`, rule/row feature, `FEATURE_PUBLIC`, `noFeatureComposable`, `integrationForOldEndpoints`, `importNamePattern`; `@features` khỏi `noIntegrationUpward`, `noUpper`, `internalPattern`), `eslint.config.spec.ts` (bỏ ca `@features`, ca "cây cũ giữ quy ước"; ca `vi.mock` dùng `@modules/customers/lib/customers.pending-api`), header của `scripts/GenApi.ts` và `api.generated.ts` (giữ trùng nhau vì CI diff file generated). `src/features/` không còn; `rg '@features|src/features' src scripts eslint.config.ts tsconfig*.json vite.config.ts` rỗng.
- **Tách query khỏi file mutation** (đồng ý ở issue 16): `roles/lib/queries/useRoleQuery.ts` (`useRoleQuery`, `usePermissionGroupsQuery`), `categories/lib/queries/useCategoryDetailQuery.ts` (`useCategoryDetailQuery`); `useRoleMutations.ts`, `useCategoryMutations.ts` chỉ còn mutation. Public entry không đổi. Tên hook `useSaveColorMutation`/`useSaveSizeMutation` giữ nguyên (đồng ý ở issue 16).
- **Docs khớp source:** bỏ banner "Policy hiện hành cho source chưa migrate" ở 8 file `conventions/`, `architecture/`; viết lại `architecture/README.md` (source, 13 module, public entry), `data-flow.md` (§T.1 "Các tầng trong một module", bảng chỗ ở dữ liệu), `feature-structure.md` ("Tổ chức một module"), `module-boundaries.md` ("Ranh giới module"), `naming.md`, `project-structure.md`, `api-errors.md`, `http-session.md`, `testing/runtime.md`, `GLOSSARY.md` (bỏ "endpoint cũ ở features", không đổi nghĩa nghiệp vụ). Tài liệu `research/`, `archive/`, ADR giữ nguyên vì là lịch sử.
- **Private import, cycle, dead export:** lint boundaries đạt; quét import graph 256 file (không tính spec): 0 cycle runtime, 8 cycle chỉ `import type` giữa `integrations/backend/endpoints/*.api.ts` và mapper của nó (endpoint export model, mapper nhận model; theo ADR 0003, bị xoá khi build). `knip` đạt. Ngoài `integrations/backend` và `lib/*.pending-api.ts`, chỉ `app/runtime.ts` tạo HTTP client (composition root).
- **Coverage API** ([checklist operation](../api-contract-checklist.md), Contract Version `openapi-v0.9.0`): denominator 67 dòng = 56 `typed` + 10 `blocked-no-contract` + 1 `external`; 0 `unverified`, 0 `legacy-untyped`, 0 `removed`. Typed / operation Backend đã phát hành và còn dùng: 56/56 = 100% (55 operation, `AdminProductController_findAll_v1` hai consumer), kiểm kiểu bằng ContractClient + `npm run typecheck`. 10 dòng `blocked-no-contract` khớp đúng 10 call site trong `orders`, `inventory`, `customers`, `settings`, `dashboard` `*.pending-api.ts`, route/widget giữ `PendingPermission`; nhu cầu Backend ở [07-mvp-api-integration](../../../todo/07-mvp-api-integration/spec.md). Pending/external không tính vào typed.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (439 pass; giảm so với 13 vì bỏ ca `@features` trong `eslint.config.spec.ts`), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e` (6 pass) đạt.
- **Giới hạn:** C11 của plan cũ không thêm test mới ở issue này (không đổi hành vi). 10 operation `blocked-no-contract` chờ Contract Version mới, ngoài phạm vi migration.
