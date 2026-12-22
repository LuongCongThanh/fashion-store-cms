<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-07-products: Products error display migration — Spec

|  |  |
| --- | --- |
| Ticket | [17-07-products](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/07-products.md) |
| Linked docs | Parent spec (SHA-256 `f23636f3`) / ADR 0006 (SHA-256 `70e6b017`) |
| API contract | [OpenAPI v0.14.1](https://github.com/LuongCongThanh/be-demo/releases/download/openapi-v0.14.1/openapi.json), `^/api/v1/admin/(products\|sale-prices)(/.*)?$` (14 paths, 24 schemas) |
| External status | Backend contract available; no contract change requested |

## 1. What the ticket does

Module products chuyển sang error policy (ADR 0006): mỗi mutation khai báo lỗi cần hiển thị riêng trong `meta.errors`, còn lại toast theo mặc định. Tạo/sửa Sản phẩm không khai gì (422 có `fields` cũng toast). Biến thể khai 409 cho SKU và giá; Giá khuyến mãi khai 409/400 thành lỗi form; upload ảnh khai trạng thái `cancelled` / `rejected` / `failed`. Composable bỏ `try/catch`, `onError`, `apiMessage` và kiểm `status`; service upload trả `ApiError` mạng thay `StorageUploadError`. Không đổi API hay giao diện.

Ngoài phạm vi: thay đổi Backend, xoá `applyApiErrorToForm` và `errorHandling: 'local'` khỏi lõi (issue 09), các mutation đã dùng mặc định (publish, archive, unarchive Sản phẩm, ảnh chính, xoá ảnh).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Tạo, sửa Sản phẩm: mặc định | local | POST/PATCH trả 400/404/409 | Bỏ `errorHandling: 'local'` và `applyApiErrorToForm`; mọi lỗi lưu là một toast mặc định | Product create/edit; CMS-ERROR-01.a | — |
| AC02 | Biến thể: tạo `409 → field sku`; đổi giá `409 → field price (salePrices.priceBelowSale)` theo từng Biến thể; ngừng/bán lại dùng mặc định | local | POST 409 SKU trùng; PATCH 409 giá ≤ Giá khuyến mãi | Khai báo 409 trên hai mutation; lỗi giá hiện ở đúng Biến thể vừa lưu; archive/unarchive toast | Edit → tab Biến thể; CMS-PRD-01.b, CMS-ERROR-01.a | — |
| AC03 | Giá khuyến mãi: `409 → form salePrices.conflict`, `400 → form salePrices.rejected`; kết thúc/xoá dùng mặc định. Bỏ `apiMessage` | local | POST/PATCH trả 409/400 | Khai báo trên mutation tạo và sửa; form tạo hiện alert, dòng đang sửa hiện lỗi ở chỗ cũ; end/delete toast | Edit → tab Giá khuyến mãi; CMS-ERROR-01.a | — |
| AC04 | Upload ảnh: `aborted → state cancelled`, `422 → state rejected`, `network`/`default → state failed`; `StorageUploadError` đổi thành `ApiError` mạng ở service | local | POST images 422/503; kho ảnh trả lỗi | Khai báo trên mutation upload; service reject `CanceledError` khi huỷ, `ApiError(0, NETWORK_ERROR)` khi kho ảnh lỗi | Edit → tab Ảnh; CMS-ERROR-01.a | — |
| AC05 | Bỏ `try/catch`, `onError` trong các composable của products (còn kiểm `status === 422` khi upload) | local | — | `mutate` + `onSuccess`; validation, reset form, toast thành công và điều hướng giữ nguyên | 5 composable products; CMS-ERROR-01.a | — |

To code: AC01–AC05. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `POST /api/v1/admin/products`, `PATCH /api/v1/admin/products/{id}` | Existing; no change | 400/404/409 → default toast | AC01 |
| `POST /api/v1/admin/products/{id}/variants` | Existing; no change | 409 SKU already exists → field `sku` | AC02 |
| `PATCH /api/v1/admin/products/{id}/variants/{variantId}` | Existing; no change | 409 price at or below a sale price → field `price` of that Variant | AC02 |
| `POST .../variants/{variantId}/archive`, `.../unarchive` | Existing; no change | No 409 in the contract → default toast | AC02 |
| `POST /api/v1/admin/products/{productId}/sale-prices`, `PATCH /api/v1/admin/sale-prices/{id}` | Existing; no change | 409 → form `salePrices.conflict`; 400 → form `salePrices.rejected` | AC03 |
| `POST /api/v1/admin/sale-prices/{id}/end`, `DELETE /api/v1/admin/sale-prices/{id}` | Existing; no change | 409 → default toast | AC03 |
| `POST .../images/presign`, storage POST, `POST /api/v1/admin/products/{id}/images` | Existing; no change | 422 → state `rejected`; 503, 400, network → state `failed`; cancel → state `cancelled` | AC04 |

New errors to handle: none new; existing statuses move from composables to `meta.errors`.

## 4. Screens / modules

- Product create: thành công vẫn reset form và sang trang sửa; lỗi API là một toast, form giữ dữ liệu.
- Product edit, tab info: lưu thành công vẫn `common.saved`; lỗi là một toast.
- Tab Biến thể: SKU trùng hiện dưới ô SKU, không toast; giá bị 409 hiện dưới ô giá của Biến thể đó; lần lưu sau xoá lỗi.
- Tab Giá khuyến mãi: 409/400 khi tạo hiện alert `sale-form`; khi sửa hiện ở ô kết thúc của dòng đang sửa; lỗi khác toast.
- Tab Ảnh: huỷ → "Đã hủy tải ảnh" + Thử lại; 422 → "Ảnh bị từ chối", không Thử lại; lỗi khác → "Không thể tải ảnh lên" + Thử lại; không toast.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC04, AC05 | One upload mutation serves every color; how to keep each color's error with concurrent uploads? | `useMutationState` per color / block concurrent uploads | `useMutationState` by mutation key, per-color display read from the policy tag; no UI change | Per-color upload error read with useMutationState by mutation key; the policy tag decides; no UI change. | User at G1, 2026-12-22 | no |
| Q2 | AC01–AC05 | Which OpenAPI version is the baseline? | Configured v0.14.1 / other | Configured v0.14.1 scoped to products and sale prices | Use configured OpenAPI v0.14.1 scoped to products and sale prices. | default: sibling answer 17-06 Q2; delivery.config.json | no |
| Q3 | AC01 | A 422 with `fields` on product save: map to fields or toast? | Keep `applyApiErrorToForm` / default toast | Default toast; update the two outdated 422 summary tests | Drop `applyApiErrorToForm` here; 422 with `fields` is one toast; outdated 422 tests updated. | default: sibling answer 17-06 Q3; ADR 0006 | no |
| Q4 | AC02 | Per-Variant price error with one shared update mutation? | Split mutations / read `variables.variantId` | Keep one mutation; show the field error on the Variant in `variables` | One update mutation; price error shown on the Variant of the last call, cleared by the next save. | default: OpenAPI v0.14.1 (archive has no 409); ADR 0006 | no |
| Q5 | AC03 | Where does a sale price edit error appear? | Form alert / existing edit slot | Existing edit slot (`sale-edit`), fed by the `form` rule | Edit 409/400 use the `form` rule and render in the existing `sale-edit` slot. | default: narrowest change; ticket AC03 | no |
| Q6 | AC04 | How does a storage abort reach `aborted`? | axios `CanceledError` / custom check | Reject with axios `CanceledError`, which `isSilent` already recognizes | Storage abort rejects with `CanceledError`; storage failure with `ApiError(0, NETWORK_ERROR)`. | default: errorPolicy.ts `isSilent`; ticket AC04 | no |
| Q7 | AC03 | How do E2E tests reach the sale price tab that mock ADMIN cannot see? | Per-spec `/me` override / change `MockApi.ts` | Per-spec `/me` override; keep `MockApi.ts` unchanged | Each E2E spec overrides /me with the permissions it needs; MockApi.ts stays unchanged. | default: sibling answer 17-06 Q4 | no |
| Q8 | AC01–AC05 | Update ADR 0006 implementation status now? | Now / last Ticket 17 issue | Defer to the last Ticket 17 issue | Leave ADR 0006 status unchanged; update it once when Ticket 17 closes. | default: sibling answer 17-06 Q5 | no |

New glossary terms: none.

## 7. Source change history

| Date | Source (old → new version) | AC | Kind (added / changed / removed / wording) | Change (quote) | Impact (slice, file, test) | Found in phase |
| --- | --- | --- | --- | --- | --- | --- |
