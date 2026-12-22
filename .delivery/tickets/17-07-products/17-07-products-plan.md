<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-07-products: Plan

Spec: [17-07-products-spec.md](17-07-products-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

Một module, 5 AC → một slice.

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC03, AC04, AC05 | `src/modules/products/lib/queries/*Mutations.ts`, `src/modules/products/lib/composables/useProduct*.ts`, `src/modules/products/lib/services/storageUpload.service.ts` | `ProductCreateView.spec.ts`, `ProductEditView.spec.ts`, `useProductVariants.spec.ts`, `useProductSalePrices.spec.ts`, `useProductImages.spec.ts`, `storageUpload.service.spec.ts` | TC-PEF-005..008 | — |

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/products/lib/queries/useProductMutations.ts`; `src/modules/products/lib/composables/useProductCreate.ts`; `src/modules/products/lib/composables/useProductEditor.ts` | Bỏ `errorHandling: 'local'` ở create/update; bỏ `applyApiErrorToForm` và `notify.error` | Không key mới | Lỗi lưu: một toast mặc định, form giữ dữ liệu |
| AC02 | `src/modules/products/lib/queries/useVariantMutations.ts`; `src/modules/products/lib/composables/useProductVariants.ts`; `src/modules/products/ProductEditView.vue` (`priceErrors` thành computed) | Create: `errors: { 409: { field: 'sku', message: 'products.skuTaken' } }`; update: `409 → field price (salePrices.priceBelowSale)`; lỗi giá gắn vào `update.variables.variantId` (spec Q4); `errors`/`priceErrors` gộp lỗi client và `useApiErrors` | Dùng lại `products.skuTaken`, `salePrices.priceBelowSale` | Archive/unarchive lỗi: toast mặc định |
| AC03 | `src/modules/products/lib/queries/useSalePriceMutations.ts`; `src/modules/products/lib/composables/useProductSalePrices.ts` | Create và update: `409 → form salePrices.conflict`, `400 → form salePrices.rejected`; end/delete bỏ `local`; bỏ `apiMessage`; `errors.form` và `editError` lấy từ `useApiErrors` (spec Q5) | Dùng lại `salePrices.conflict`, `salePrices.rejected` | End/delete lỗi: toast mặc định |
| AC04 | `src/modules/products/lib/queries/useProductImageMutations.ts`; `src/modules/products/lib/queries/productKeys.ts`; `src/modules/products/lib/services/storageUpload.service.ts`; `src/modules/products/lib/composables/useProductImages.ts` | Upload: `mutationKey` + `errors: { aborted: { state: 'cancelled' }, 422: { state: 'rejected' }, network: { state: 'failed' }, default: { state: 'failed' } }`; service reject `CanceledError` / `ApiError(0, NETWORK_ERROR)` (spec Q6); xoá `StorageUploadError`; trạng thái lỗi từng màu đọc qua `useMutationState` (spec Q1) | Dùng lại `media.cancelled`, `media.rejected`, `media.failed` | `rejected` không có Thử lại; `cancelled`/`failed` có |
| AC05 | 5 composable trên; `docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/07-products.md` (status, kết quả); `docs/supporting/plan/tasks/todo/17-declarative-error-handling/spec.md` (`pr:`) | `mutateAsync` + `try/catch` → `mutate` + `onSuccess`; bỏ `onError` ở `setArchived`, `endNow`, `removeUpcoming`; validation, reset, toast thành công, điều hướng giữ nguyên | — | — |

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/shared/composables/useApiErrors.ts`; `src/shared/composables/useApiErrors.spec.ts` | Luật boundary cấm module đọc `errorPolicy`; ảnh theo màu cần đọc trạng thái của từng mutation trong `useMutationState` (spec Q1) | Thêm hàm thuần `apiErrorState`; `useApiErrors` không đổi | `useApiErrors`: accounts, auth, categories, colors, sizes (không đổi); `apiErrorState`: chỉ `useProductImages` |
| `docs/canonical/testing/traceability.md` | Ghi evidence products vào `CMS-ERROR-01.a` và `CMS-PRD-01.b` sau khi test pass | ID và câu chữ giữ nguyên | Không có consumer runtime |

## 2. Tests per AC

Test design: `.delivery/17-07-products/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/products/ProductCreateView.spec.ts`: create 422 with fields shows one default toast and no field error (thay hai test 422 cũ); `src/modules/products/ProductEditView.spec.ts`: update 409 shows one default toast | TC-PEF-005: a failed product save shows one toast and keeps the edits | — | — |
| AC02 | `src/modules/products/lib/composables/useProductVariants.spec.ts`: POST 409 shows `products.skuTaken` on sku without a toast; PATCH 409 shows `priceBelowSale` only on the Variant saved; archive 500 shows one toast | TC-PEF-006: duplicate SKU appears on the SKU field | — | POST variant 409 on local BE (nếu chạy) |
| AC03 | `src/modules/products/lib/composables/useProductSalePrices.spec.ts`: create 409 → form `conflict`, 400 → form `rejected`, no toast; edit 409 → `editError`; end 409 shows one toast | TC-PEF-007: an overlapping sale price shows the form alert | — | — |
| AC04 | `src/modules/products/lib/composables/useProductImages.spec.ts`: 422 → `media.rejected` without retry; storage failure → `media.failed` with retry; cancel → `media.cancelled` with retry; no toast; a failed color keeps its error while another color uploads; `src/modules/products/lib/services/storageUpload.service.spec.ts`: storage HTTP error and network error reject `ApiError` NETWORK_ERROR, abort rejects `CanceledError` | TC-PEF-008: a rejected image shows the rejected message without retry | — | — |
| AC05 | `useProductVariants.spec.ts`: add success resets the draft; `useProductSalePrices.spec.ts`: create success toasts `salePrices.created`, edit success closes the row; `ProductCreateView.spec.ts`: success opens the edit page | TC-PEF-005, TC-PEF-006 | — | — |

A11y/keyboard: E2E kiểm lỗi field gắn `aria-describedby`/`aria-invalid` ở SKU và ảnh; submit bằng Enter ở form Biến thể.

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC02 | POST variant với SKU đã có | Một Sản phẩm DRAFT có một Biến thể | seed trên local BE | Chỉ local be-demo; bỏ qua nếu BE không chạy |

## 4. Shared-environment writes (approved at G1)

Không có. Chỉ ghi lên local be-demo.

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/17-07-products/evidence-map.json`: TC-PEF-005 → AC01, AC05; TC-PEF-006 → AC02; TC-PEF-007 → AC03; TC-PEF-008 → AC04.

Browser check (route-mocked, `/me` override cho Giá khuyến mãi): bốn luồng lỗi trên trang sửa, `vi` và `en`, sáng/tối, bàn phím.
