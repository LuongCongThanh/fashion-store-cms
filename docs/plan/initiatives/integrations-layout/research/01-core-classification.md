# 01. Phân loại phần lõi của `src/integrations/backend/`

Câu hỏi: với từng file ngoài `endpoints/`, `mappers/` trong `src/integrations/backend/`, nó import gì, ai import nó, có biết nghiệp vụ (Vai trò, Quyền, tài khoản) không; xếp vào lõi (`src/shared/api/`) hay vào module (vd `auth`); chỗ nào chuyển sẽ đảo chiều phụ thuộc mà ESLint chặn.

Bằng chứng tĩnh, đọc trên `origin/dev`. Mọi trích dẫn dạng `file:dòng`. Không chạy ESLint hay test.

## 1. Bảng từng file

Ký hiệu: "EP/MP" = file trong `endpoints/`, `mappers/`. "Ngoài" = `src/` ngoài `integrations/`.

| File | Import (nội bộ) | Ai import | Biết nghiệp vụ? | Đề xuất | Rủi ro đảo chiều |
|---|---|---|---|---|---|
| `errors/errorCode.ts` | không | `client/httpClient.ts:10`, `session/session.spec.ts:5`; ngoài: `app/runtime.ts:19`, `modules/auth/lib/composables/useAuth.ts:5` | Không. Chỉ mã lỗi HTTP chung (`errorCode.ts:1-24`). | Lõi: `shared/api/errors/` | Không |
| `errors/apiError.ts` | `./errorCode` (`apiError.ts:1`) | `client/httpClient.ts:9`, `session/session.ts:6`, 3 spec lõi; ngoài: `app/runtime.ts:18`, `shared/form/applyApiErrorToForm.ts:1`, 2 spec shared (`ErrorState.spec.ts:4`, `useNotify.spec.ts:4`), 12 file module (composable `use*Editor`, `useProduct*`, `useInternalAccountCreate`, `useAuth.ts:4`, 3 view auth) | Không. Chỉ `status`, `code`, `fields`, `requestId` (`apiError.ts:4-13`). | Lõi: `shared/api/errors/` | Không. Module import `shared` là đúng chiều. |
| `errors/errorPolicy.ts` | `axios` (`isCancel`, `errorPolicy.ts:2`), `./apiError`, `./errorCode` | Ngoài: `app/providers/queryClient.ts:3`, `app/providers/errorHandling.ts:5`, `shared/components/feedback/ErrorState.vue:7`, `shared/composables/useNotify.ts:5`; spec lõi | Không. Chính sách lỗi chung (retry, route form/toast). Key i18n chỉ là chuỗi `errors.<code>`, nhận `has` từ ngoài, không import `@i18n` (`errorPolicy.ts:14`). | Lõi: `shared/api/errors/` | Không đảo chiều. Nhưng luật "module không đọc policy" (`eslint.config.ts:112`, `integrationForErrorPolicy`) mất nền khi file vào `shared/` (mục 3). |
| `client/httpClient.ts` | `axios`, `vue` (`inject`), `errors/apiError`, `errors/errorCode`, type `generated/api.generated` (`paths`), type `session/session` (`httpClient.ts:3-13`) | `client/contractClient.ts:4`; 8 EP + 5 EP spec; ngoài: `app/runtime.ts:16`; 5 `*.pending-api.ts` (dashboard, customers, settings, inventory, orders) | Không. Gắn `Authorization`, `Accept-Language`, gom refresh 401, chuẩn hoá lỗi (`httpClient.ts:110-125,170-192`). "login/logout" chỉ nằm trong comment (`:62-64`). Nhánh dùng `paths` đang tắt (`HasPaths = false`, `:18`). | Lõi: `shared/api/client/` | Phải đi cùng `session` (import type `Session`, `:13`). Nếu `session` vào `modules/auth` thì lõi import module, bị `noUpper` chặn (`eslint.config.ts:170-173`). |
| `client/contractClient.ts` | type `client/httpClient`, type `generated/api.generated` (`paths`) (`contractClient.ts:4-5`) | 8 EP; spec của nó | Không về Vai trò/Quyền/tài khoản. Chỉ biết tiền tố `/api/v1` (`:10`) và hình dạng `paths` (generic). | Lõi: `shared/api/client/` | Phụ thuộc `generated/`: `generated/` phải ở trong `shared/api/` thì lõi mới không import ngược. |
| `session/session.store.ts` | `pinia`, `vue` (`session.store.ts:1-2`) | chỉ `session/session.ts:7` | Không. Chỉ giữ `accessToken` (`:9`). | Lõi: `shared/api/session/` (nội bộ) | Không |
| `session/session.ts` | `vue` (`inject`), type `pinia`, `errors/apiError`, `session/session.store` (`session.ts:1-7`) | `client/httpClient.ts:13`; 5 EP spec, 2 spec lõi; ngoài: `app/runtime.ts:20,23`, `modules/auth/lib/composables/useAuth.ts:6`, `useAuth.spec.ts:8`, `testing/render.ts:16` | Rất nhẹ. Biết Session = token + refresh single-flight + "401 từ refresh = Hết phiên" (`session.ts:22,62-63`). Không biết Vai trò, Quyền, tài khoản: `callRefresh`, `onAuthFailure`, `clearCache` do runtime truyền (`:28-37`). Có một dòng dọn key cũ `cms.session.storeId` (`:42`). `GLOSSARY.md:7` nói Session khác "thông tin tài khoản" (ở `modules/auth`). | Lõi: `shared/api/session/` (khuyến nghị, mục 4 điểm 2) | Nếu đưa vào `modules/auth`: `client/httpClient.ts:13` (lõi) import module, ESLint chặn; `app/runtime.ts:20` cần thêm entry vào `MODULE_PUBLIC`. |
| `permission.ts` | type `generated/api.generated` (`permission.ts:1`) | EP: `roles.api.ts`, `auth.api.ts`; ngoài: `modules/auth/lib/types/permission.types.ts:1`, `modules/roles/lib/schemas/role.schema.ts:3`, `modules/roles/lib/components/common/PermissionMatrix.vue:9` | Có. Kiểu `Permission` = Quyền (`permission.ts:3-4`; 14 giá trị như `CATALOG_PRODUCT_VIEW`, `ADMINISTRATION_ROLE_VIEW` tại `generated/api.generated.ts:1953`). | Module: `modules/auth/lib/types/permission.types.ts` (đã tồn tại, đã là public entry, `eslint.config.ts:44`) | Không vào `shared/api/` (trái `docs/conventions/project-structure.md:23`). Nếu vào `auth`, `roles/lib` import `@modules/auth/lib/types/permission.types`: được phép (public entry) nhưng là phụ thuộc module sang module. |
| `generated/api.generated.ts` (8304 dòng) | không (file sinh) | `client/httpClient.ts:12`, `client/contractClient.ts:5`, `contractClient.spec.ts:9`, `permission.ts:1`; EP: `vouchers.api.ts`, `products.api.ts`, `salePrices.api.ts`; MP: `product`, `role`, `color`, `size`, `category`, `auth`, `voucher`, `internalAccount` | Có theo nội dung (mọi DTO: `Permission`, `Role`, `Product`...), nhưng là máy sinh, không phải tri thức viết tay (`api.generated.ts:1-4`). | Lõi: `shared/api/generated/` (file sinh dùng chung cho lõi và mọi module) | `noGenerated` (`eslint.config.ts:65-68`) hiện chặn mọi nơi ngoài `integrations/backend` theo đường dẫn cũ; phải viết lại: cho `shared/api/**` và EP/MP trong module import, cấm nơi khác. |
| `client/*.spec.ts`, `errors/errorPolicy.spec.ts`, `session/session.spec.ts` | chỉ file lõi + `axios-mock-adapter`, `pinia` | không ai | Không | Đi cùng file được test, vào `shared/api/...` | Không |

Ghi chú:

- Không file lõi nào import `@modules`, `@app`, `@i18n`, `@layouts` hoặc `@testing`. Lệnh `grep -rnE "from '@(modules|app|i18n|shared|layouts|testing)" src/integrations` chỉ ra 4 dòng, đều ở EP và đều là `@shared/types/pagination.types` (`roles.api.ts:8`, `staff.api.ts:7`, `vouchers.api.ts:8`, `products.api.ts:8`).
- `src/integrations/` chỉ có `backend/` (không có thư mục anh em).
- Phụ thuộc nội bộ của lõi, không có vòng: `errorCode` <- `apiError` <- `errorPolicy`; `httpClient` -> `apiError`, `errorCode`, `Session` (type), `paths`; `contractClient` -> `httpClient`, `paths`; `session` -> `apiError`, `session.store`.
- Vòng duy nhất trong `integrations/` là EP <-> MP (mapper import type từ endpoint, endpoint import mapper; vd `mappers/role.mapper.ts:1` và `endpoints/roles.api.ts:3`). Ngoài câu hỏi này, nhưng hai bên phải chuyển cùng module.

## 2. Đường dẫn trỏ tới `integrations` ngoài `src/integrations/`

| Nơi | Dòng | Nội dung |
|---|---|---|
| `scripts/GenApi.ts` | 1, 9, 13 | Comment đích sinh; `OUTPUT = ../src/integrations/backend/generated/api.generated.ts` (`:9`); `HEADER` ghi "DTO chỉ được import trong integrations/backend/ (ADR 0003)" (`:13`; header này cũng nằm trong chính file sinh, `api.generated.ts:3`). |
| `package.json` | 27 | `"gen:api": "tsx scripts/GenApi.ts"`; không chứa đường dẫn `integrations`. |
| `.github/workflows/ci.yml` | 82 | `git diff --exit-code src/integrations/backend/generated/api.generated.ts` |
| `vitest.config.ts` | 24 | `coverage.exclude` có `src/integrations/backend/generated/api.generated.ts` |
| `.prettierignore` | 7 | `src/integrations/backend/generated/api.generated.ts` |
| `tsconfig.app.json` | 19 | alias `"@integrations/*": ["./src/integrations/*"]`; alias `@shared/*` đã có (`:23`). |
| `vite.config.ts` | không có | Không trỏ tới `integrations`. Alias lấy từ tsconfig qua `tsconfigPaths({ loose: true })` (`vite.config.ts:16`); chỉ import `./src/app/config/ui.config.ts` (`:13`). Xoá alias trong `tsconfig.app.json` là đủ cho Vite. |
| `eslint.config.ts` | 66, 82, 85-104, 115-122, 253-256, 342, 371 | `noGenerated`, thông báo `noIntegrationUpward`, `INTEGRATION_PUBLIC` và `integrationBoundary*`, `BACKEND_CALLS`, hai dòng `BOUNDARIES` `integrations`, ignore `generated/**` (`:342`), `perfectionist` `internalPattern` có `integrations` (`:371`). |
| `eslint.config.spec.ts` | 71 dòng chứa `integrations` (vd 33, 39-43, 55, 65-69, 96-107) | Bảng ca đúng/sai theo đường dẫn cũ; phải viết lại theo đường dẫn mới. |
| `src/testing/` | `render.ts:15` (type `CurrentUser` từ `endpoints/auth.api`), `render.ts:16` (type `SessionSnapshot` từ `session/session`), `factories/user.factory.ts:3` (type `CurrentUser`) | Chỉ 3 import, đều `import type`. `testing/` không import `errors/*`, `client/*`, `permission`. Nó còn import `@app/runtime` (`render.ts:12`) và `@modules/auth/lib/composables/useAuth` (`renderFeature.ts:7`). |
| Tài liệu | `docs/conventions/module-boundaries.md:12-14`, `project-structure.md:13`, `docs/architecture/http-session.md:5-25`, `GLOSSARY.md:7`, `docs/architecture/data-flow.md`, `docs/conventions/api-errors.md`, `feature-structure.md`, `docs/adr/0003-backend-api-boundary.md` | Cần cập nhật khi chuyển; không đánh giá ở đây. |

Spec phụ thuộc lõi: `endpoints/{catalogOptions,products,staffRoles,vouchers,auth}.api.spec.ts` dựng `createSession` + `createHttpClient` (vd `catalogOptions.api.spec.ts:6-7,16-22`); 3 spec lõi; ngoài có `ErrorState.spec.ts:4`, `useNotify.spec.ts:4`, `useAuth.spec.ts:8`. Khi EP chuyển vào `modules/<x>/lib/`, các spec EP đổi import sang `@shared/api/...`: hướng modules -> shared, hợp lệ.

## 3. Chỗ ESLint chặn hoặc mất tác dụng khi chuyển

Hiện trạng: `BOUNDARIES` có dòng `integrations` cấm lõi import `app/layouts/modules/shared UI` (`eslint.config.ts:253-257`), và `INTEGRATION_PUBLIC` (`:90`) quyết định ai thấy file nào (`:97-122`). Dòng `shared` cấm `@app`, `@layouts`, `@modules` (`noUpper`, `:170-173`).

1. Chiều bị chặn (lỗi ESLint thật) nếu chọn sai: file trong `shared/api/` import `@modules/**` hay `@app/**` vi phạm `noUpper`. Xảy ra nếu `session` vào `modules/auth` (vì `httpClient.ts:13` import `Session`), hoặc nếu `permission` vào `modules/auth` mà một file lõi còn dùng nó (hiện không file lõi nào dùng). Với phân loại ở mục 1, không file lõi nào bị `noUpper` chặn.
2. Luật đang có sẽ mất im lặng (không bị chặn, mà không còn ai chặn):
   - Allowlist `INTEGRATION_PUBLIC` (`:90`): hiện module chỉ được `endpoints/`, `errors/apiError`, `errors/errorCode`, `permission`; không được `client/*`, `session/*`, `errors/errorPolicy` (trừ ngoại lệ `:92`, `:116-117` và `moduleRows`, `:197-216`). Khi file nằm ở `@shared/*`, dòng `shared` không chặn module dùng chúng. Cần viết lại thành pattern `@shared/api/{client,session,errors/errorPolicy}/**`.
   - `noHttpInSharedUi` (`:187`) dùng `BACKEND_CALLS` trỏ `@integrations/backend/{client,endpoints,session}` (`:115-122`): phải đổi sang `@shared/api/client|session`. `modulePresentationalBackend` (`:133-137`) cũng dùng `BACKEND_CALLS`.
   - `noGenerated` (`:65-68`): đổi đường dẫn và mở riêng cho EP/MP.
   - `noIntegrationUpward` (`:70-83`) cấm lõi import `@shared/components`, `@shared/composables`. Dòng `shared` hiện không cấm `shared/api` import UI dùng chung; cần dòng `shared/api/**` kiểu `libIsBottom` (`:174-178`).
3. Ngoại lệ cho test và runtime (`TEST_INTEGRATION_EXTRA`, `integrationForRuntime`, `MODULE_INTEGRATION_EXTRA.auth`) nhắm tới `session/session` và `client/httpClient`; phải chuyển sang pattern mới.
4. `shared/` đã import `errorPolicy` và `apiError` qua biên (`ErrorState.vue:7`, `useNotify.ts:5`, `applyApiErrorToForm.ts:1`); sau khi chuyển thành nội bộ `shared`, ngoại lệ `integrationForErrorPolicy` không còn cần.
5. `docs/conventions/project-structure.md:13,23`: `shared/` "không biết nghiệp vụ". Lõi ở mục 1 đạt; `permission.ts` thì không, nên không vào `shared/api/`.

## 4. Điểm mở, cần người quyết

1. `Permission` về đâu. Đề xuất `modules/auth/lib/types/permission.types.ts` (đã là public entry). Hệ quả: `roles/lib` import `@modules/auth/...` (module sang module qua public entry). Phương án khác: để `auth` và `roles` cùng lấy `components['schemas']['Permission']` từ `generated` (cần mở `noGenerated` cho cả `lib/types`, không khuyến nghị).
2. `session/` vào lõi hay `modules/auth`. Đề xuất lõi (chỉ biết token và callback, `session.ts:28-37`; `httpClient` cần nó). Nếu muốn thuộc `auth`: phải thay `import type { Session }` ở `httpClient.ts:13` bằng interface nhỏ định nghĩa trong lõi và thêm `session/session` vào `MODULE_PUBLIC` cho `app/runtime.ts`; phạm vi lớn hơn.
3. `generated/` vào `shared/api/generated/`. Cần luật `noGenerated` mới (lõi + EP/MP trong module), nên phải chốt thư mục đích của EP/MP trong `lib/` (tên chưa có trong `MODULE_LIB_DIRS`, `eslint.config.ts:38`) để viết glob.
4. Giữ luật "module không import `errorPolicy`/`client`/`session`" hay bỏ. Giữ thì cần pattern mới (mục 3.2); bỏ thì ghi ADR vì đổi `docs/conventions/module-boundaries.md:13` và ADR 0003.
5. `Paginated` đang ở `@shared/types/pagination.types` (4 EP import): giữ nguyên hay gộp vào `shared/api/`.
6. Xoá hẳn alias `@integrations/*` (`tsconfig.app.json:19`) và bỏ `integrations` khỏi `internalPattern` (`eslint.config.ts:371`).
7. `scripts/GenApi.ts:9,13` và `ci.yml:82` phải đổi cùng PR chuyển file sinh, cùng với `vitest.config.ts:24`, `.prettierignore:7`, `eslint.config.ts:342`.
8. Tài liệu phải sửa khi chuyển: `GLOSSARY.md:7` (Session ở `integrations/backend/session/`), `docs/architecture/http-session.md`, `module-boundaries.md`, `project-structure.md`.
