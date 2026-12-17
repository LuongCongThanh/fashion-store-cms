# 01-10-product-editor-reference: Plan

Spec: [01-10-product-editor-reference-spec.md](01-10-product-editor-reference-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC02, AC03, AC04, AC06 | `src/shared/components/form/FormErrorSummary.vue` (mới), `src/shared/form/focusFirstError.ts` (mới), `src/modules/products/lib/components/common/ProductInfoForm.vue`, `src/modules/products/lib/composables/useProductCreate.ts`, `src/modules/products/lib/composables/useProductEditor.ts`, `src/modules/products/lib/components/ProductVariants.vue`, `src/modules/products/lib/components/ProductSalePrices.vue`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json` | `src/modules/products/ProductCreateView.spec.ts` (mới), `src/shared/form/focusFirstError.spec.ts` (mới), `src/modules/products/lib/components/ProductVariants.spec.ts` (mới, review r1), `src/modules/products/lib/components/ProductSalePrices.spec.ts` (mới, review r1) | TC-PEF-003, TC-PEF-004 | — |
| S2 | AC01 | `src/modules/products/ProductEditView.vue` | `src/modules/products/ProductEditView.spec.ts` | TC-PEF-001, TC-PEF-002 | — |
| S3 | AC05 | `DESIGN.md`, `docs/canonical/testing/traceability.md`, `e2e/ProductEditor.spec.ts` (mới) | — | TC-PEF-001..004 chạy chung | S1, S2 |

Phạm vi user yêu cầu (`state.userRequested`): list Product, cây Danh mục, docs. Không thêm code mới cho phần này. S3 chạy lại test sẵn có của nó (`ProductListView.spec.ts`, `CategoryListView.spec.ts`, `e2e/UiAudit.spec.ts`) và kiểm trên trình duyệt.

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/products/ProductEditView.vue`, `docs/canonical/architecture/navigation.md` (dòng tab Product) | Tab đọc `?tab=` (info/variants/images/sale; sale chỉ khi `canView`), đổi tab thì `router.replace` query; giá trị lạ → info | dùng key sẵn có | giữ `LoadingState`/`ErrorState` |
| AC02 | `FormErrorSummary.vue`, `focusFirstError.ts`, `ProductInfoForm.vue`, `src/modules/products/lib/composables/useProductCreate.ts`, `src/modules/products/lib/composables/useProductEditor.ts` (S1, thêm khi code) | Submit → khi `errors` có lỗi: hiện summary (`role="alert"`, tiêu đề đếm lỗi, mỗi lỗi là nút focus field) ở đầu form, focus field lỗi đầu tiên theo thứ tự field; lỗi 422 về sau cũng focus; lỗi không thuộc field nào trên form (ví dụ `slug`) thì focus chính summary (`tabindex="-1"`), cả khi bấm mục đó. Composable: `setErrors({})` của vee-validate không xoá lỗi cũ → đặt từng field về `undefined` trước khi validate, để summary ẩn khi đã sửa | `common.errorSummary` (vi/en, có `{count}`) | summary ẩn khi hết lỗi |
| AC03 | `ProductInfoForm.vue` | Giữ `FormActions` sticky; đảm bảo không bị grid/overflow cắt, ≤ viewport 375px | — | ẩn khi read-only (như cũ) |
| AC04 | `ProductInfoForm.vue`, `src/modules/products/lib/components/ProductVariants.vue`, `src/modules/products/lib/components/ProductSalePrices.vue` (review r1) | Mọi field qua `UFormField` label + `help` (cân nặng: đơn vị gam), lỗi qua `:error`, bỏ class màu lỗi tự viết nếu có; lỗi giá biến thể và lỗi sửa giá KM bọc ô nhập trong `UFormField :error` (giữ hook `data-error`) | `products.weightHelp` (vi/en) | — |
| AC05 | `DESIGN.md` | Thêm dòng **Form** vào Layout > Archetype: section nav (tab, `?tab=`), validation summary + focus lỗi đầu, `FormActions` dính, label/help/error qua `UFormField`, một nút primary | — | — |
| AC06 | `src/modules/products/ProductCreateView.spec.ts` | Component test qua `renderWithPlugins()` | — | — |

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/shared/components/form/FormErrorSummary.vue` (mới) | Category/Promotion/Settings kế thừa archetype Form | File mới, không đổi hành vi cũ | ProductInfoForm |
| `src/shared/form/focusFirstError.ts` (mới) | Như trên | File mới | FormErrorSummary, ProductInfoForm |
| `src/i18n/locales/vi.json`, `en.json` | Key mới | Chỉ thêm key | toàn app |
| `docs/canonical/testing/traceability.md` | Thêm CMS-FORM-02.a và CMS-FORM-02.b (Q7, tách ở review r1) | Chỉ thêm hàng | — |

## 2. Tests per AC

Test design: `.delivery/01-10-product-editor-reference/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `ProductEditView.spec.ts`: `?tab=variants` mở tab biến thể; bấm tab ảnh ghi `?tab=images`; `?tab=sale` không quyền → tab info | TC-PEF-001: mở `?tab=images` hiện panel ảnh; TC-PEF-002: Tab/phím mũi tên đổi tab, URL đổi theo | — | — |
| AC02 | `ProductCreateView.spec.ts`: submit form trống → summary liệt kê lỗi, focus ô Tên; bấm mục trong summary focus đúng field; sửa hết lỗi → summary ẩn; lỗi 422 sau submit cũng focus; 422 với lỗi không thuộc field (`slug`) → summary nhận focus, bấm mục đó cũng focus summary. `focusFirstError.spec.ts`: chọn field đầu theo thứ tự khai báo, bỏ qua lỗi rỗng, không có field → không lỗi | TC-PEF-003: xoá Tên, Lưu → summary hiện, focus ở ô Tên, Enter trên mục summary focus field | — | — |
| AC03 | `ProductCreateView.spec.ts`: nút Lưu nằm trong action bar (footer) của form | TC-PEF-004: viewport 375 và 1280, ở đầu form → nút Lưu nằm trong viewport, Tab tới được | — | — |
| AC04 | `ProductCreateView.spec.ts`: mọi input tìm được bằng label; lỗi gắn với input (`aria-describedby`); help cân nặng hiện. `ProductVariants.spec.ts`: lỗi giá gắn với ô giá qua `UFormField`. `ProductSalePrices.spec.ts`: lỗi sửa gắn với ô kết thúc qua `UFormField` | TC-PEF-003: lỗi đọc được qua label của ô Tên | — | — |
| AC05 | docs:check (step của verify, không có test code) | — | — | — |
| AC06 | `ProductCreateView.spec.ts`: chính là spec form cho summary và focus lỗi đầu (AC02) | TC-PEF-003 | — | — |

AC05 chứng minh bằng `docs:check` và review. Accessibility (thủ công): label, focus, bàn phím trong browser check. Real API: không có AC nào phụ thuộc Backend; không có ghi lên môi trường dùng chung.

## 3. Test data (capability `real-api`)

Không cần: mọi AC là `local`, test giả HTTP qua `axios-mock-adapter` và `e2e/MockApi.ts`.

## 4. Shared-environment writes (approved at G1)

Không có.

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/01-10-product-editor-reference/evidence-map.json`: TC-PEF-001/002 → AC01, TC-PEF-003 → AC02, AC04, TC-PEF-004 → AC03, `ProductCreateView.spec.ts` → AC02, AC04, AC06, `step:script:docs:check` → AC05.
