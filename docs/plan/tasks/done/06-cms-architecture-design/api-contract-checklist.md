# Checklist coverage API Contract của CMS

Status: initial-inventory — đã liệt kê mọi call site trong source tại `4f44bb7` và operation ứng viên ở Contract Version đã pin; chưa triển khai typed boundary. Issue 01 xác nhận lại ngày 30/11/2026 tại `39bef9b` (xem [mục xác nhận](#xác-nhận-issue-01-30112026)); cms#08/02 đổi 10 dòng không có path sang `blocked-no-contract` ngày 02/12/2026 (xem [mục cms#08/02](#xác-nhận-cms0802-02122026)).

## Phạm vi và cách hoàn thiện

Issue 01 phải xác nhận lại **mọi Backend operation đang được source CMS gọi hoặc hỗ trợ**, không chỉ endpoint pilot. Bao gồm login/logout/refresh ở runtime, API trong mọi module, helper gọi HTTP và consumer trực tiếp. Chuẩn hoá method + contract path (kể cả prefix/baseURL/path params) sau khi đối chiếu generated `paths`; lưu mọi call site/owner, không chỉ grep string. Source đang gated vẫn phải có dòng và bằng chứng gating.

Bảng đã phủ mọi call site đọc được bằng khảo sát tĩnh; issue 01 refresh trên source mới nhất và bổ sung evidence trước khi đóng. Không bỏ một operation khỏi bảng chỉ vì đã chuyển folder hoặc không có DTO import.

## Trạng thái

- `unverified`: chưa đối chiếu contract/call sites, không đạt gate.
- `legacy-untyped`: operation đã có contract nhưng còn path/body/response tự do hoặc ép kiểu che thiếu checking; chỉ được tồn tại trong slice chưa đến lượt, không đạt gate cuối.
- `typed`: method/path/path params/query/body/success response được nối với operation generated; có evidence signature/call sites và kiểm kiểu tương ứng, không chỉ annotation return type hoặc `as DTO`.
- `blocked-no-contract`: chưa có operation trong contract đã pin và chức năng vẫn bị chặn đúng policy; có call site/gate và ticket nhu cầu Backend, không được tính vào tổng typed.
- `external`: request ngoài Backend (ví dụ byte upload lên storage); ghi owner/adapter/test riêng, không ép vào generated Backend hoặc tính là typed Backend.
- `removed`: call site bị bỏ có lý do hợp lệ trong scope đã duyệt và evidence không còn consumer; không dùng để che chức năng đang cần giữ.

Nếu contract readiness không rõ thì giữ `unverified`; không tự phân `blocked-no-contract` từ việc thiếu generated type. Source migration không tự bump Contract Version hoặc mở tính năng pending.

## Bảng operation

Quét `src/features/*/api/*.api.ts`, `src/app/Runtime.ts` và helper path trên `4f44bb7`, đối chiếu `paths` trong `src/integrations/backend/generated/api.generated.ts` (Contract Version `openapi-v0.9.0` theo `OPENAPI_URL`, pin ở cms#08/01 ngày 2026-12-02; bảng quét ban đầu làm trên `openapi-v0.7.0`). Tổng: 67 dòng = 56 call site có operation ứng viên (55 operation khác nhau, `AdminProductController_findAll_v1` có hai consumer), 10 call site không có path ở contract đã pin, 1 request external.

Cột operation ứng viên chỉ khớp method + path trong generated; chưa chứng minh query/body/response của caller đúng, nên mọi dòng Backend vẫn `unverified`. Dòng "không có path ở v0.7.0" **không** tự chuyển `blocked-no-contract`: slice phụ trách phải xác nhận route/menu gating rồi mới đổi trạng thái. Path đã chuẩn hoá về dạng contract bỏ prefix `/api/v1`.

| Method + path source hiện tại | Owner/call site | Generated operation ứng viên (openapi-v0.9.0) | Ghi chú checking hiện tại | Trạng thái | Slice |
|---|---|---|---|---|---|
| POST /auth/login | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.login | AuthController_login_v1 | Body `LoginDto`, response `LoginResponseDto` qua ContractClient; giữ skipAuth | typed | 06 |
| GET /auth/me | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.me | AuthController_getMe_v1 | Response `MeResponseDto` qua ContractClient; giữ AbortSignal | typed | 06 |
| POST /auth/forgot-password | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.forgotPassword | AuthController_forgotPassword_v1 | Body `ForgotPasswordDto`, response `MessageResponseDto` (bỏ qua); giữ skipAuth, không tiết lộ email | typed | 06 |
| POST /auth/reset-password | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.resetPassword | AuthController_resetPassword_v1 | Body `ResetPasswordDto` (= `ResetPasswordPayload`), response `MessageResponseDto`; giữ skipAuth | typed | 06 |
| POST /auth/logout | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.logout | AuthController_logout_v1 | Không body, response `MessageResponseDto`; giữ noRefresh, best-effort cleanup | typed | 06 |
| POST /auth/refresh | src/integrations/backend/endpoints/auth.api.ts:createAuthApi.refresh (runtime nối vào `callRefresh` của Session) | AuthController_refresh_v1 | Không body, response `RefreshResponseDto`; giữ single-flight ở Session, skipAuth | typed | 06 |
| GET /admin/products | src/integrations/backend/endpoints/products.api.ts:createProductsApi.list (lib/queries/useProductsQuery) | AdminProductController_findAll_v1 | Query `page`, `limit`, `q`, `categoryId`, `status`; response `PaginatedProductResponseDto` qua ContractClient | typed | 07 |
| GET /admin/products/{id} | src/integrations/backend/endpoints/products.api.ts:createProductsApi.detail (lib/queries/useProductQuery) | AdminProductController_findOne_v1 | Path `id`; response `ProductDetailResponseDto`; giữ signal | typed | 07 |
| POST /admin/products | src/integrations/backend/endpoints/products.api.ts:createProductsApi.create (lib/queries/useProductMutations) | AdminProductController_create_v1 | Body `CreateProductDto`, response `ProductResponseDto` | typed | 07 |
| PATCH /admin/products/{id} | src/integrations/backend/endpoints/products.api.ts:createProductsApi.update (useUpdateProductMutation, useProductStatusMutation) | AdminProductController_update_v1 | Path `id`, body `UpdateProductDto` | typed | 07 |
| POST /admin/products/{id}/archive | src/integrations/backend/endpoints/products.api.ts:createProductsApi.archive (useProductStatusMutation) | AdminProductController_archive_v1 | Path `id`, không body (trước gửi `{}`) | typed | 07 |
| POST /admin/products/{id}/unarchive | src/integrations/backend/endpoints/products.api.ts:createProductsApi.unarchive (useUnarchiveProductMutation) | AdminProductController_unarchive_v1 | Path `id`, không body (trước gửi `{}`) | typed | 07 |
| POST /admin/products/{id}/variants | src/integrations/backend/endpoints/products.api.ts:createProductsApi.createVariant (lib/queries/useVariantMutations) | AdminProductController_createVariant_v1 | Path `id`, body `CreateVariantDto` | typed | 07 |
| PATCH /admin/products/{id}/variants/{variantId} | src/integrations/backend/endpoints/products.api.ts:createProductsApi.updateVariant (useUpdateVariantMutation) | AdminProductController_updateVariant_v1 | Path `id`, `variantId`, body `UpdateVariantDto` | typed | 07 |
| POST /admin/products/{id}/variants/{variantId}/archive | src/integrations/backend/endpoints/products.api.ts:createProductsApi.archiveVariant (useUpdateVariantMutation) | AdminProductController_archiveVariant_v1 | Path cố định theo contract, không ghép động; không body | typed | 07 |
| POST /admin/products/{id}/variants/{variantId}/unarchive | src/integrations/backend/endpoints/products.api.ts:createProductsApi.unarchiveVariant (useUpdateVariantMutation) | AdminProductController_unarchiveVariant_v1 | Path cố định theo contract, không ghép động; không body | typed | 07 |
| POST /admin/products/{id}/images/presign | src/integrations/backend/endpoints/products.api.ts:createProductsApi.presignImage (lib/queries/useProductImageMutations) | AdminProductController_presignImage_v1 | Body `PresignImageDto`, response `PresignedImageUploadResponseDto`; giữ signal | typed | 07 |
| POST /admin/products/{id}/images | src/integrations/backend/endpoints/products.api.ts:createProductsApi.createImage (useUploadProductImageMutation) | AdminProductController_createImage_v1 | Body `CreateImageDto`, response `ImageResponseDto` (201); giữ signal/cancel | typed | 07 |
| PATCH /admin/products/{id}/images/{imageId} | src/integrations/backend/endpoints/products.api.ts:createProductsApi.updateImage (useUpdateProductImageMutation) | AdminProductController_updateImage_v1 | Path `id`, `imageId`, body `UpdateImageDto` | typed | 07 |
| DELETE /admin/products/{id}/images/{imageId} | src/integrations/backend/endpoints/products.api.ts:createProductsApi.removeImage (useRemoveProductImageMutation) | AdminProductController_removeImage_v1 | Path `id`, `imageId`; 204 | typed | 07 |
| GET /admin/products/{productId}/sale-prices | src/integrations/backend/endpoints/salePrices.api.ts:createSalePricesApi.list (lib/queries/useSalePricesQuery) | AdminSalePriceController_list_v1 | Path `productId`; response `SalePriceResponseDto[]` | typed | 07 |
| POST /admin/products/{productId}/sale-prices | src/integrations/backend/endpoints/salePrices.api.ts:createSalePricesApi.create (useCreateSalePriceMutation) | AdminSalePriceController_create_v1 | Body `CreateSalePriceDto`, response mảng (201) | typed | 07 |
| PATCH /admin/sale-prices/{id} | src/integrations/backend/endpoints/salePrices.api.ts:createSalePricesApi.update (useUpdateSalePriceMutation) | AdminSalePriceController_update_v1 | Path `id`, body `UpdateSalePriceDto` | typed | 07 |
| POST /admin/sale-prices/{id}/end | src/integrations/backend/endpoints/salePrices.api.ts:createSalePricesApi.end (useEndSalePriceMutation) | AdminSalePriceController_end_v1 | Path `id`, không body | typed | 07 |
| DELETE /admin/sale-prices/{id} | src/integrations/backend/endpoints/salePrices.api.ts:createSalePricesApi.remove (useDeleteSalePriceMutation) | AdminSalePriceController_remove_v1 | Path `id` | typed | 07 |
| GET /admin/categories | src/integrations/backend/endpoints/categories.api.ts:createCategoriesApi.listAll (categories/queries/useCategoriesQuery) | AdminCategoryController_findAll_v1 | Query `page`, `limit` (đọc hết trang, 100/trang); response `PaginatedCategoryResponseDto` | typed | 08 |
| GET /admin/categories/{id} | src/integrations/backend/endpoints/categories.api.ts:createCategoriesApi.detail (useCategoryDetailQuery) | AdminCategoryController_findOne_v1 | Path `id`; response `CategoryResponseDto`; giữ signal | typed | 08 |
| POST /admin/categories | src/integrations/backend/endpoints/categories.api.ts:createCategoriesApi.create (useSaveCategoryMutation) | AdminCategoryController_create_v1 | Body `CreateCategoryDto` | typed | 08 |
| PATCH /admin/categories/{id} | src/integrations/backend/endpoints/categories.api.ts:createCategoriesApi.update (useMoveCategoryMutation, useSaveCategoryMutation) | AdminCategoryController_update_v1 | Path `id`, body `UpdateCategoryDto`; hai call site | typed | 08 |
| DELETE /admin/categories/{id} | src/integrations/backend/endpoints/categories.api.ts:createCategoriesApi.remove (useDeleteCategoryMutation) | AdminCategoryController_remove_v1 | Path `id`; 409 khi còn con hoặc Sản phẩm | typed | 08 |
| GET /admin/sizes | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.listSizes (sizes/queries/useSizesQuery) | AdminProductOptionController_listSizes_v1 | Response `SizeResponseDto[]` | typed | 08 |
| POST /admin/sizes | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.createSize (useSaveSizeMutation) | AdminProductOptionController_createSize_v1 | Body `CreateSizeDto` (`sortOrder` bắt buộc) | typed | 08 |
| PATCH /admin/sizes/{id} | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.updateSize (useSaveSizeMutation) | AdminProductOptionController_updateSize_v1 | Path `id`, body `UpdateSizeDto` | typed | 08 |
| GET /admin/colors | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.listColors (colors/queries/useColorsQuery) | AdminProductOptionController_listColors_v1 | Response `ColorResponseDto[]` | typed | 08 |
| POST /admin/colors | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.createColor (useSaveColorMutation) | AdminProductOptionController_createColor_v1 | Body `CreateColorDto` | typed | 08 |
| PATCH /admin/colors/{id} | src/integrations/backend/endpoints/productOptions.api.ts:createProductOptionsApi.updateColor (useSaveColorMutation) | AdminProductOptionController_updateColor_v1 | Path `id`, body `UpdateColorDto` | typed | 08 |
| GET /admin/staff | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.list (accounts/queries/useInternalAccounts) | AdminStaffController_findAll_v1 | Query `page`, `limit`; response `PaginatedStaffResponseDto` | typed | 09 |
| GET /admin/staff/{id} | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.detail (useInternalAccountQuery) | AdminStaffController_findOne_v1 | Path `id`; response `StaffResponseDto` | typed | 09 |
| POST /admin/staff | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.create (useCreateInternalAccountMutation) | AdminStaffController_create_v1 | Body `CreateStaffDto`, response `StaffResponseDto` | typed | 09 |
| PATCH /admin/staff/{id} | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.rename (useRenameInternalAccountMutation) | AdminStaffController_rename_v1 | Path `id`, body `UpdateStaffDto` | typed | 09 |
| POST /admin/staff/{id}/enable | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.enable (useSetInternalAccountStatusMutation) | AdminStaffController_enable_v1 | Path cố định theo contract, không ghép động | typed | 09 |
| POST /admin/staff/{id}/disable | src/integrations/backend/endpoints/staff.api.ts:createStaffApi.disable (useSetInternalAccountStatusMutation) | AdminStaffController_disable_v1 | Path cố định theo contract, không ghép động | typed | 09 |
| PUT /admin/internal-accounts/{accountId}/roles/{roleId} | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.assignToAccount (useToggleInternalAccountRoleMutation) | AdminRoleController_assignRole_v1 | Path `accountId`, `roleId`; PUT không body | typed | 09 |
| DELETE /admin/internal-accounts/{accountId}/roles/{roleId} | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.removeFromAccount (useToggleInternalAccountRoleMutation) | AdminRoleController_removeRoleFromAccount_v1 | Path `accountId`, `roleId` | typed | 09 |
| GET /admin/roles | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.list (roles/queries/useRolesQuery) | AdminRoleController_findAllRoles_v1 | Query `page`, `limit`; response `PaginatedRoleResponseDto` | typed | 09 |
| GET /admin/permissions | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.permissions (usePermissionGroupsQuery) | AdminRoleController_listPermissions_v1 | Response `PermissionGroupResponseDto[]` dùng nguyên dạng | typed | 09 |
| GET /admin/roles/{id} | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.detail (useRoleQuery) | AdminRoleController_findOneRole_v1 | Path `id`; response `RoleResponseDto` | typed | 09 |
| POST /admin/roles | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.create (useSaveRoleMutation) | AdminRoleController_createRole_v1 | Body `CreateRoleDto` | typed | 09 |
| PATCH /admin/roles/{id} | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.update (useSaveRoleMutation) | AdminRoleController_updateRole_v1 | Path `id`, body `UpdateRoleDto` | typed | 09 |
| DELETE /admin/roles/{id} | src/integrations/backend/endpoints/roles.api.ts:createRolesApi.remove (useDeleteRoleMutation) | AdminRoleController_removeRole_v1 | Path `id` | typed | 09 |
| GET /admin/vouchers | src/integrations/backend/endpoints/vouchers.api.ts:createVouchersApi.list (vouchers/queries/useVouchers) | AdminVoucherController_findAll_v1 | Query `page`, `limit`, `q`, `status`; response `PaginatedVoucherResponseDto` | typed | 10 |
| GET /admin/vouchers/{id} | src/integrations/backend/endpoints/vouchers.api.ts:createVouchersApi.detail (useVoucherQuery) | AdminVoucherController_findOne_v1 | Path `id`; response `VoucherResponseDto` | typed | 10 |
| POST /admin/vouchers | src/integrations/backend/endpoints/vouchers.api.ts:createVouchersApi.create (useSaveVoucherMutation) | AdminVoucherController_create_v1 | Body `CreateVoucherDto` (có `code`) | typed | 10 |
| PATCH /admin/vouchers/{id} | src/integrations/backend/endpoints/vouchers.api.ts:createVouchersApi.update (useSaveVoucherMutation) | AdminVoucherController_update_v1 | Path `id`, body `UpdateVoucherDto` | typed | 10 |
| DELETE /admin/vouchers/{id} | src/integrations/backend/endpoints/vouchers.api.ts:createVouchersApi.remove (useDeleteVoucherMutation) | AdminVoucherController_remove_v1 | Path `id`; 409 khi đã dùng | typed | 10 |
| GET /orders | src/modules/orders/lib/orders.pending-api.ts:useOrdersQuery | — (không có path ở v0.9.0) | Chặn bằng `order:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/orders/orders.routes.ts:9`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), be-demo#53 | blocked-no-contract | 11 |
| GET /orders/{id} | orders.pending-api.ts:useOrderQuery | — (không có path ở v0.9.0) | Chặn bằng `order:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/orders/orders.routes.ts:18`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), be-demo#53 | blocked-no-contract | 11 |
| GET /inventory | src/modules/inventory/lib/inventory.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `inventory:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/inventory/inventory.routes.ts:9`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), P2-INV-BE | blocked-no-contract | 12 |
| GET /inventory/movements | inventory.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `inventory:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/inventory/inventory.routes.ts:18`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), P2-INV-BE | blocked-no-contract | 12 |
| POST /inventory/{id}/adjustments | inventory.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `inventory:write` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)); contract có `POST /admin/inventory/{variantId}/adjust`, cms#07/04 viết lại caller; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) | blocked-no-contract | 12 |
| GET /customers | src/modules/customers/lib/customers.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `customer:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/customers/customers.routes.ts:8`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), P4-CUS-BE | blocked-no-contract | 13 |
| GET /customers/{id} | customers.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `customer:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/customers/customers.routes.ts:18`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md), P4-CUS-BE | blocked-no-contract | 13 |
| GET /settings/store | src/modules/settings/lib/settings.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `settings:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/settings/settings.routes.ts:8`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) | blocked-no-contract | 14 |
| PUT /settings/store | settings.pending-api.ts | — (không có path ở v0.9.0) | Chặn bằng `settings:write` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)), route `src/modules/settings/settings.routes.ts:18`; Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) | blocked-no-contract | 14 |
| GET /admin/products (dashboard) | src/modules/dashboard/lib/dashboard.pending-api.ts:useDashboardQuery → src/integrations/backend/endpoints/products.api.ts:createProductsApi.list | AdminProductController_findAll_v1 | Widget `products` đọc `meta.total` qua endpoint typed (`page` 1, `pageSize` 1) | typed | 14 |
| GET /dashboard/{key} | dashboard.pending-api.ts:useDashboardQuery | — (không có path ở v0.9.0) | Widget lọc bằng `can(widget.permission)` (`src/modules/dashboard/DashboardView.vue`); mọi widget gọi path này cần `order:read`, `customer:read` hoặc `inventory:read` (`PendingPermission` (`src/modules/auth/lib/types/permission.types.ts:10`)); Backend: [cms#05/07](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) | blocked-no-contract | 14 |
| POST {signed.uploadUrl} (storage) | src/modules/products/lib/services/storageUpload.service.ts:postToStorage (XHR presigned POST) | — external | Byte upload, progress/cancel; không gắn auth Backend | external | 07 |

Issue 01 xác nhận lại bảng trên source mới nhất (call site mới, wrapper, consumer trực tiếp), bổ sung evidence gating cho các dòng không có path, rồi chốt denominator. Mỗi slice 06–14 chỉ đóng khi mọi dòng có cột Slice trùng số issue đạt trạng thái đích.

## Xác nhận issue 01 (30/11/2026)

**Call site.** `git log 4f44bb7..39bef9b -- src` rỗng. Quét lại mọi lời gọi `http.get|post|put|patch|delete`, `fetch(`, `XMLHttpRequest` và `axios` trong source production: chỉ có trong `src/features/*/api/*.api.ts`, `src/app/Runtime.ts:60` (refresh) và transport `src/integrations/backend/client/httpClient.ts`. Không có `fetch` hoặc wrapper HTTP nào khác. Mọi call site khớp các dòng trong bảng. **Denominator chốt: 67 dòng** (56 có operation ứng viên, 10 chưa có path, 1 external).

**Contract.** `OPENAPI_URL` vẫn pin `openapi-v0.7.0`; tag mới nhất ở `be-demo` cũng là `openapi-v0.7.0`. `Api.generated.ts` không có path nào cho `/orders`, `/inventory`, `/customers`, `/settings`, `/dashboard` (kể cả dạng `/admin/…`).

**Contract `openapi-v0.9.0` (cms#08/01, 2026-12-02).** 10 dòng không có path vẫn không có path ở bản này: không có `/orders`, `/customers`, `/settings`, `/dashboard` (kể cả `/admin/…`). Inventory phía Staff có ở `/api/v1/admin/inventory/{variantId}` (`/adjust`, `/counts`) và `/admin/inventory/counts/{countId}/confirm`, khác path CMS đang gọi; nối các path này thuộc cms#07/04.

**Evidence gating cho 10 dòng chưa có path.** Các màn hình này vẫn có route và lệnh menu, nhưng bị chặn bằng quyền:

- `src/shared/lib/api/Permission.ts` định nghĩa `PendingPermission` (`order:read|write`, `inventory:read|write`, `customer:read`, `settings:read|write`). API không cấp các chuỗi này (không có trong enum `Permission` generated và không có trong source `be-demo`), nên `can()` luôn trả false: route ẩn khỏi menu và guard trả 403.
- Route dùng các quyền đó: `Orders.routes.ts` (`order:read`), `Inventory.routes.ts` (`inventory:read`), `Customers.routes.ts` (`customer:read`), `Settings.routes.ts` (`settings:read`, `settings:write`).
- Dashboard: `DashboardView.vue:33–64` lọc widget bằng `can(widget.permission)`. Mọi widget gọi `GET /dashboard/{key}` đều cần `order:read`, `customer:read` hoặc `inventory:read`. Chỉ widget `products` (quyền `CATALOG_PRODUCT_VIEW`) hiện thật, và nó gọi `GET /admin/products`, không gọi `/dashboard/products`.

Với evidence trên, slice 11–14 có thể đổi 10 dòng này sang `blocked-no-contract` sau khi gắn ticket nhu cầu Backend (đang ở [issue 07 của tái cấu trúc API](../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md)). Issue 01 giữ chúng ở `unverified`, đúng quy tắc "không tự phân `blocked-no-contract`".

## Gate theo slice và toàn bộ migration

1. Issue 05 được phép giữ typing cũ trong thời gian chuyển runtime/auth, nhưng phải ghi trạng thái đúng và giao lại toàn bộ auth/session call sites cho issue 06.
2. Issue 06 proof cách nối typing, sau đó **retrofit mọi operation đã phát hành của auth/session đã chuyển ở 05**, bao gồm runtime refresh; chỉ đóng khi các dòng đó typed hoặc có evidence blocked-no-contract/removed hợp lệ. Contract gap không được che bằng cast.
3. Issue 07–14 phải đưa mọi operation Backend đã phát hành thuộc slice về typed trước khi đóng; cập nhật bảng và rà direct HTTP/casts trong source slice, kể cả wrapper và consumer chưa đổi tên. Không giới hạn vào một endpoint mẫu.
4. Kiểm compile-time request hợp lệ/sai tại typed boundary cho các nhóm signature liên quan (method/path/required params/query/body/success response, bodyless 204); không viết nhiều test trùng chỉ để đủ một test cho mỗi dòng. Runtime tests vẫn chứng minh refresh/errors/cancellation và mapper/form behavior riêng.
5. Issue 15 đối chiếu ngược source cuối với bảng: **100% operation Backend đã phát hành và còn được CMS sử dụng phải typed**. Không còn unverified/legacy-untyped; blocked-no-contract có evidence gating/ticket; external có adapter contract riêng. Báo số operation theo trạng thái và evidence, không suy coverage từ typecheck xanh hoặc generated diff không đổi.

`npm run gen:api` + generated diff chỉ chứng minh file contract đồng bộ, không chứng minh tất cả caller dùng typed boundary. `as DTO`, generic tuỳ ý do caller chọn hoặc disable typechecking không phải evidence đạt yêu cầu.

Tham khảo [spec delivery](spec.md), [thiết kế đã duyệt](guide.md), [issue 06](issues/06-typed-endpoint-proof.md), [issue 15](issues/15-final-reconcile.md).

## Xác nhận cms#08/02 (02/12/2026)

Tại `ec1b64c` (`dev`), Contract Version `openapi-v0.9.0`. Lệnh tìm: `grep -oE '"/api/v1/(admin/)?(orders|inventory|customers|settings|dashboard)[^"]*"' src/integrations/backend/generated/api.generated.ts`: không có `/orders`, `/customers`, `/settings`, `/dashboard`; chỉ có `/api/v1/admin/inventory/{variantId}` (`/adjust`, `/counts`) và `/admin/inventory/counts/{countId}/confirm`, khác path CMS đang gọi. Không path nào khớp 10 call site.

**Denominator: 67 dòng** = 56 có operation ứng viên, 10 `blocked-no-contract`, 1 `external`. Không dòng nào khác đổi trạng thái.

**Module ẩn.** Orders, Inventory, Customers, Store Settings và các widget dashboard ngoài `products` ẩn tới khi Ticket Feature tương ứng nối API thật (cms#07/03, cms#07/04 và các Ticket Phase 4): route và menu cần một `PendingPermission` mà API không bao giờ cấp, nên `can()` luôn trả false. Issue này không đổi `PendingPermission`, route hay menu.

**Test chạy trên mock của endpoint không tồn tại.** Mỗi file dưới đây có dòng đầu `// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).`; không file nào bị xoá hay tắt. E2E (`e2e/Smoke.spec.ts`, `e2e/UiAudit.spec.ts`) không stub endpoint nào của năm module. `docs/testing/traceability.md` không có dòng cho các module này.

- `src/modules/customers/CustomerDetailView.spec.ts`
- `src/modules/customers/CustomerListView.spec.ts`
- `src/modules/dashboard/lib/components/StatCard.spec.ts`
- `src/modules/dashboard/DashboardView.spec.ts`
- `src/modules/inventory/InventoryListView.spec.ts`
- `src/modules/inventory/InventoryMovementListView.spec.ts`
- `src/features/orders/views/OrderDetailView.spec.ts`
- `src/features/orders/views/OrderListView.spec.ts`
- `src/modules/settings/StoreSettingsView.spec.ts`
