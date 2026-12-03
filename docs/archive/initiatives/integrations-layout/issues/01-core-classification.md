# Phân loại phần lõi: session, permission, errors, generated

Type: research
Status: resolved
Blocked by:

## Question

Với từng file ngoài `endpoints/`, `mappers/` trong `src/integrations/backend/` (`client/*`, `errors/*`, `session/*`, `permission.ts`, `generated/*`): nó import gì, ai import nó, nó có biết nghiệp vụ (Vai trò, Quyền, tài khoản) không? Từ đó xếp mỗi file vào **lõi** (`src/shared/api/`, không biết nghiệp vụ, không import module) hay **thuộc module** (vd `auth`), và nêu chỗ nào nếu chuyển sẽ đảo chiều phụ thuộc (`shared` → `modules`, `app`) mà ESLint chặn. Ghi cả `scripts/GenApi.ts`, `src/testing/` và `vite.config.ts` có trỏ tới đường dẫn nào.

## Answer

03/12/2026, quét tĩnh. Chi tiết (import, người import, bằng chứng file:dòng) ở [ghi chép research](https://github.com/LuongCongThanh/fashion-store-cms/blob/docs/integrations-core-classification/docs/archive/initiatives/integrations-layout/research/01-core-classification.md), nằm trên nhánh `docs/integrations-core-classification` (không merge).

- **Lõi → `src/shared/api/`:** `client/httpClient`, `client/contractClient`, `errors/apiError`, `errors/errorCode`, `errors/errorPolicy`, `session/session`, `session/session.store` (+ spec). Không file nào import `@modules`, `@app`, `@i18n`, `@layouts`, `@testing`; không biết Vai trò, Quyền, tài khoản. `session` chỉ biết token/refresh, phần còn lại do runtime truyền qua callback; `httpClient` import type `Session` nên hai file đi cùng nhau.
- **`generated/api.generated.ts` → `src/shared/api/generated/`:** lõi và endpoint/mapper của mọi module dùng chung.
- **`permission.ts` biết nghiệp vụ** (kiểu Quyền từ Contract) → đề xuất về `modules/auth/lib/types/permission.types.ts`, vốn đã là public entry; không đưa vào `shared/`.
- **ESLint:** nếu `session` vào `auth` thì lõi import module, bị `noUpper` chặn. Phải viết lại `INTEGRATION_PUBLIC`, `BACKEND_CALLS`, `noGenerated`, luật lõi không import `shared/components`, `shared/composables` và ngoại lệ runtime/test/auth; `eslint.config.spec.ts` có 71 dòng nhắc `integrations`.
- **Đường dẫn ngoài `src/`:**
  - `scripts/GenApi.ts:9,13`
  - `.github/workflows/ci.yml:82`
  - `vitest.config.ts:24`
  - `.prettierignore:7`
  - `tsconfig.app.json:19` (alias `@integrations/*`)
  - `eslint.config.ts:342,371`
  - `vite.config.ts` không trỏ tới. `src/testing/` chỉ có 3 `import type`.

Điểm mở đã chuyển:

- `Permission` về `auth`, `session` ở lõi, giữ hay bỏ luật "module không import `client`/`session`/`errorPolicy`", `Paginated` ở `@shared/types`: [ticket 04](04-boundaries-and-dto.md).
- Tên thư mục endpoint trong `lib/`: [ticket 03](03-module-api-shape.md).
- Đổi `GenApi.ts`, CI, `vitest.config.ts`, `.prettierignore`, alias và docs cùng PR chuyển file: phần "Not yet specified" của map.
