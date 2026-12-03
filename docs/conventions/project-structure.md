# Cấu trúc source và import alias

## Cây thư mục đầy đủ

Source thực tế là nguồn chuẩn cho inventory; không duy trì bản sao cây file đầy đủ theo Phase scaffold. Các owner hiện tại:

| Vị trí                                           | Trách nhiệm                                     |
| ------------------------------------------------ | ----------------------------------------------- |
| [`src/app`](../../src/app)                       | `runtime.ts` (composition root), `providers/` (`queryClient.ts`, `errorHandling.ts`), `config/` và router |
| [`src/modules`](../../src/modules)               | Nghiệp vụ: màn hình, routes ở gốc module, file hỗ trợ trong `lib/` ([ADR 0004](../adr/0004-module-lib-layout.md)) |
| [`src/integrations`](../../src/integrations)     | Endpoint và mapper của Backend, chuyển dần về `lib/api/` của module ([ADR 0005](../adr/0005-backend-code-in-owning-module.md)) |
| [`src/layouts`](../../src/layouts)               | Shell và navigation suy từ route meta           |
| [`src/shared`](../../src/shared)                 | UI và kỹ thuật dùng chung, không biết nghiệp vụ; `api/` là lõi gọi Backend (HTTP client, session, lỗi API, Generated API) |
| [`src/i18n`](../../src/i18n)                     | Khởi tạo i18n và bản dịch giao diện             |
| [`src/assets`](../../src/assets)                 | Font/ảnh/CSS theo DESIGN                        |
| [`src/testing`](../../src/testing), [`e2e`](../../e2e) | Test helpers và hành trình toàn ứng dụng        |

Thiết kế và lịch sử migration nằm ở [spec 06](../plan/tasks/done/06-cms-architecture-design/spec.md). Cây Phase ban đầu được giữ trong [scaffold plan](../archive/cms-initial-build/README.md), chỉ dùng tra lịch sử.

- `@app/*` chỉ được import từ `main.ts` (và `vite.config.ts` cho `ui.config.ts`, test của chính `app/`, và `src/testing/` để gọi `createAppRuntime()` — D37). Thứ UI cần dùng nằm ngoài `app/`: locale ở `i18n/`, theme và PWA ở `shared/`.
- `layouts/` không import `app/`; `modules/` không import `app/`, `layouts/`.
- `shared/` không import `app/`, `layouts/`, `modules/` — điều kiện để tái sử dụng được (ESLint, [§E](module-boundaries.md)).
- Code đưa vào `shared/` khi có **≥ 2 nơi** dùng thật; trước đó để trong module. Không đưa code nghiệp vụ (biết `Product`, `Order`, endpoint riêng…) vào `shared/` — VD upload ảnh nằm trong `modules/products/lib/services/` vì products là consumer nghiệp vụ hiện tại duy nhất.
- Trạng thái nghiệp vụ dùng chung giữa các module là **một module** có public entry riêng, không phải store của `app/`.
- Trong `shared/`: `form/`, `formatting/` không import `components/`, `composables/`; `components/` không gọi API. Một component kèm composable mở nó (VD `confirm/`) đặt chung một thư mục.
- `shared/utils/`: mỗi file một chủ đề (`Money.ts`, `Slug.ts`), không có `Helpers.ts` gom linh tinh.
- `shared/types/common.types.ts`, `pagination.types.ts` chỉ tạo khi có type dùng chung thật, không tạo file chỉ re-export `api.generated.ts`.
- Cách tổ chức file bản dịch trong `i18n/locales/`: xem [§H](localization.md).

Mục này là bản cho người đọc; bảng `BOUNDARIES` ([§E](module-boundaries.md)) là bản được ESLint kiểm. Mỗi quy tắc import ở đây phải có dòng tương ứng trong `BOUNDARIES` và ít nhất một ca trong `eslint.config.spec.ts` — sửa một bên thì sửa cả bên kia.

---

## Import alias

Mỗi thư mục cấp 1 trong `src/` có một alias (trừ `styles/`, `pwa/` khi chưa có file TypeScript import tới) theo [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md) (chốt 30/11/2026). Alias cũ `@features` đã xoá ở issue 15 khi `src/features/` không còn file. Quy tắc import tương đối (ESLint, [§E](module-boundaries.md)):

- Chỉ được `./` cho file cùng thư mục. Mọi `../` đều bị chặn trong toàn bộ `src/`, kể cả trong cùng module (`layouts/components/AppHeader.vue` → `../AuthLayout.vue` phải viết `@layouts/AuthLayout.vue`).
- Import nội bộ của một module dùng alias của chính nó (`@modules/products/lib/composables/useProductEditor`).
- Còn lại luôn dùng alias.

| Alias         | Trỏ tới          | Ví dụ                                                                                                            |
| ------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `@app/*`      | `src/app/*`      | `@app/router/router` (chỉ `app/runtime.ts`)                                                                      |
| `@assets/*`   | `src/assets/*`   | `@assets/images/Logo.svg`                                                                                        |
| `@layouts/*`  | `src/layouts/*`  | `@layouts/DashboardLayout.vue`                                                                                   |
| `@shared/*`   | `src/shared/*`   | `@shared/components/feedback/ErrorState.vue`, `@shared/form/applyApiErrorToForm` |
| `@modules/*`      | `src/modules/*`      | `@modules/auth/lib/composables/useAuth` (module khác chỉ qua public entry)                     |
| `@integrations/*` | `src/integrations/*` | `@integrations/backend/endpoints/products.api`                                                 |
| `@i18n/*`         | `src/i18n/*`         | `@i18n/i18n`, `@i18n/locales/vi.json`                                        |
| `@testing/*`      | `src/testing/*`      | `@testing/render` (chỉ trong `*.spec.ts` và `src/testing/`)                  |

- Không có alias gốc `@/` — mỗi import cho thấy ngay nó thuộc tầng nào, ESLint kiểm tra chiều phụ thuộc ([§A](#cây-thư-mục-đầy-đủ)) dễ hơn.
- **Nguồn duy nhất là `tsconfig.app.json`** (`paths` dạng `./src/...`, không cần `baseUrl`); Vite/Vitest đọc lại qua `vite-tsconfig-paths` với `loose: true` (thiếu `loose` thì import alias từ file `.vue` không resolve), không khai báo lặp `resolve.alias`.

> Nguồn: [`tsconfig.app.json`](../../tsconfig.app.json) — tài liệu không chép lại code, đọc file.

> Nguồn: [`vite.config.ts`](../../vite.config.ts) — tài liệu không chép lại code, đọc file.

Thứ tự nhóm import (`perfectionist/sort-imports`): built-in → package ngoài → alias nội bộ (`@app`, `@modules`… theo bảng) → tương đối `./ ../` → `import type` cuối mỗi nhóm. Cấu hình `internalPattern` liệt kê đủ alias trong bảng.

---

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../README.md).
