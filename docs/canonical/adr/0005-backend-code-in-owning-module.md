---
status: accepted
date: 2026-12-03
implementation: partial
supersedes: [0001, 0002, 0003, 0004]
superseded-by: []
---

# Code gọi Backend nằm ở module sở hữu, phần lõi ở `shared/api`

## Bối cảnh

Kết quả của map [integrations-layout](../../supporting/archive/initiatives/integrations-layout/map.md); người dùng duyệt ngày 03/12/2026. Thay phần **vị trí code** của [ADR 0003](0003-backend-api-boundary.md) (kéo theo vị trí `integrations/backend` ở ADR 0001, Session ở ADR 0002 và file pending ở ADR 0004). Phần còn lại của ADR 0003 vẫn giữ: type đi theo owner, mapper chỉ tạo khi DTO lệch model, ContractClient gõ theo `paths`. (Ghi chú 07/12/2026: bản trước ghi "DTO không ra khỏi tầng gọi Backend", lệch [ADR 0001](0001-domain-workflows-and-vue-naming.md) mục §T.3 và [ADR 0003](0003-backend-api-boundary.md) "type đi theo owner, không khai báo trùng DTO chỉ để đủ tầng". Endpoint vẫn export type lấy thẳng từ Contract, ví dụ `CreateColorBody` trong `colors.api.ts`.)

## Quyết định

CMS bỏ thư mục `src/integrations`. Code gọi Backend được đặt theo người dùng nó, như màn hình ([ADR 0004](0004-module-lib-layout.md)); ADR của Storefront được giữ làm bối cảnh lịch sử ([ADR 0004](https://github.com/LuongCongThanh/store/blob/dev/docs/canonical/adr/0004-backend-code-shared-or-module.md), [ADR 0005](https://github.com/LuongCongThanh/store/blob/dev/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md)):

```text
src/shared/api/                  # lõi, không biết nghiệp vụ
├── client/                      # httpClient, contractClient
├── errors/                      # apiError, errorCode, errorPolicy
├── session/                     # session, session.store
└── generated/api.generated.ts   # do scripts/GenApi.ts sinh

src/modules/<m>/lib/api/         # code gọi Backend của module
├── <entity>.api.ts              # endpoint typed, export model trả về
├── <entity>.mapper.ts           # chỉ khi DTO lệch model, có spec
└── <m>.pending-api.ts           # endpoint chưa có trong Contract; route giữ PendingPermission
```

- **Lõi** là code mọi lời gọi đều cần và không biết Vai trò, Quyền, tài khoản. `session` ở lõi vì `httpClient` cần kiểu `Session`; nghiệp vụ đăng nhập do runtime truyền vào qua callback. Kiểu `Permission` biết nghiệp vụ nên về `modules/auth/lib/types/permission.types.ts`.
- **Endpoint thuộc module có tài nguyên trong path.** `/admin/categories` thuộc `categories`; `/admin/colors`, `/admin/sizes` tách ra `colors`, `sizes`; `/admin/internal-accounts/{accountId}/roles/{roleId}` thuộc `accounts` (gộp với `/admin/staff` thành `accounts.api.ts`).
- **Module khác chỉ dùng type hoặc query public** của module sở hữu, không gọi endpoint của module khác. Ví dụ `products` dùng `import type { Category }` và `useCategoriesQuery`; `dashboard` dùng một query đếm Sản phẩm mà `products` mở ra. ESLint chặn import giá trị bằng `@typescript-eslint/no-restricted-imports` (`allowTypeImports`).
- **Model trả về export từ `<entity>.api.ts`**, không có transport schema Zod như Storefront: CMS không parse response lúc chạy, type lấy thẳng từ Contract. `lib/schemas/` vẫn là Zod cho form và tham số danh sách.
- **Ranh giới ESLint:**
  - `generated` và `client/httpClient` chỉ được import trong `shared/api/**` và `modules/*/lib/api/**`; `app/runtime.ts` vẫn tạo client.
  - Module chỉ lấy `apiError`, `errorCode` từ lõi; `session` chỉ cho `app` và `auth`.
  - `shared/api` không import `app/`, `layouts/`, `modules/`, `shared/components`, `shared/composables`.
- **Không có Endpoint list chung hay fake Backend dùng chung làm nguồn sự thật nghiệp vụ.** CMS vẫn giả phản hồi Backend tại HTTP transport trong component/integration test và route-mock trong Playwright E2E. Các mock bám Contract Version đã pin; chúng không chứng minh authorization hay persistence của Backend. ContractClient đã báo lỗi `tsc` khi path mất nên CMS không cần thêm Endpoint list để giữ đồng bộ.

## Các phương án đã cân nhắc

- **Giữ `src/integrations/backend` làm một ranh giới (ADR 0003).** Nâng Contract Version chỉ sửa một thư mục, nhưng đó là một "shared" thứ hai với luật riêng, và endpoint chỉ một module dùng nằm xa module đó.
- **Chép nguyên Storefront: endpoint nhiều module dùng ở `shared/api/`.** Trái quy tắc `shared/` không chứa nghiệp vụ ([project-structure](../conventions/project-structure.md)); `categories.api`, `roles.api` sẽ nằm ở `shared/`.
- **Endpoint list chung như ADR 0005 của Storefront.** Thêm một file phải giữ đồng bộ mà không bắt thêm lỗi nào `tsc` chưa bắt.

## Hệ quả

- Nâng Contract Version chạm `shared/api/generated/` và `lib/api/` của các module có endpoint đổi; `tsc` chỉ ra từng chỗ qua kiểu `paths`.
- Một endpoint nhiều module cần gọi thật (không chỉ dùng type) phải chọn một module sở hữu và mở query public; nếu thành chuyện thường gặp thì xem lại quyết định này.
- Triển khai: [task 09](../../supporting/plan/tasks/done/09-backend-code-in-modules/spec.md).

## Trạng thái triển khai

- Cây `src/shared/api/` và `lib/api/` của 13 module đã theo ADR này; `src/integrations` không còn (task 09). ESLint thực thi ranh giới (`noGenerated`, `noApiCoreUpward`, `MODULE_API_CORE_EXTRA` trong `eslint.config.ts`).
- **Chưa đủ:** luật "mapper có spec" mới có ở `auth` (`auth.mapper.spec.ts`) và `customers` (`customer.mapper.spec.ts`, ticket 16). Bảy mapper chưa có spec, theo dõi ở [issue 05 của Ticket 11](../../supporting/plan/tasks/todo/11-docs-normalization/issues/05-mapper-tests.md). Không coi bảy mapper đó là đã có test.
- Kiểu `Permission` khai báo ở `modules/auth/lib/api/auth.api.ts` (lấy từ Generated API); `modules/auth/lib/types/permission.types.ts` giữ `PendingPermission` và `RequiredPermission`.
