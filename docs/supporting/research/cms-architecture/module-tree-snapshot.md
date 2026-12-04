# Ảnh chụp cây module CMS ngày 03/12/2026

> **Ảnh chụp research ngày 03/12/2026 (nhãn được rà soát 04/12/2026), không phải inventory hiện hành.** Ghi hiện trạng `src/` tại commit 83f1adc trước khi chuyển sang mẫu `lib/`; danh sách `integrations/` bên dưới chỉ phản ánh cây ở commit đó. Không dùng làm mô tả source hiện tại. Tham khảo [ADR 0004](../../../canonical/adr/0004-module-lib-layout.md), [ADR 0005](../../../canonical/adr/0005-backend-code-in-owning-module.md), [kiến trúc hiện hành](../../../canonical/architecture/README.md) và [conventions hiện hành](../../../canonical/conventions/README.md). Cây đầy đủ ở thời điểm đó đọc bằng `git ls-tree -r --name-only <commit> src`.

## Thư mục cấp 1 của `src/`

`app/`, `assets/`, `features/`, `i18n/`, `integrations/`, `layouts/`, `modules/`, `pwa/`, `shared/`, `styles/`, `testing/`, cùng `App.vue`, `env.d.ts`, `main.ts`.

Còn ở cây cũ `features/`: `customers`, `dashboard`, `inventory`, `orders`, `settings` (issue 11–14).

## Module đã chuyển theo ADR 0001

Số file theo thư mục con. "Gốc" gồm view, spec của view, `*.routes.ts` và file lẻ.

| Module       | Gốc | Thư mục con                                                                                                                  |
| ------------ | --- | ---------------------------------------------------------------------------------------------------------------------------- |
| `accounts`   | 6   | `components` 3, `composables` 2, `queries` 1, `schemas` 1                                                                    |
| `auth`       | 9   | `components` 1, `composables` 2, `queries` 1, `schemas` 2, `stores` 1, `types` 1                                             |
| `categories` | 6   | `components` 3, `composables` 1, `queries` 3, `schemas` 2                                                                    |
| `colors`     | 4   | `components` 2, `composables` 1, `queries` 2, `schemas` 1                                                                    |
| `products`   | 3   | `components` 1, `queries` 2, `schemas` 1, `types` 1; workflow `product-list` 6, `product-editor` 5, `images` 5, `sale-prices` 5, `variants` 3 |
| `roles`      | 7   | `components` 3, `composables` 1, `queries` 2, `schemas` 1                                                                    |
| `sizes`      | 4   | `components` 2, `composables` 1, `queries` 2, `schemas` 1                                                                    |
| `vouchers`   | 5   | `components` 4, `composables` 1, `queries` 1, `schemas` 1                                                                    |

Điểm lệch so với ADR 0004, issue 16 xử lý:

- Chỉ `products` có thư mục workflow; module khác đã gần mẫu `lib/`, chỉ thiếu tầng `lib/`.
- File lẻ ở gốc module: `auth/safeRedirect.ts` (+ spec).
- Store duy nhất trong module: `auth/stores/auth.store.ts`.
- Tên route lệch tên module: `accounts/internalAccounts.routes.ts`.
- Tên query chưa theo vai trò: `vouchers/queries/useVouchers.ts`, `accounts/queries/useInternalAccounts.ts`, `colors/queries/useSaveColorMutation.ts`, `sizes/queries/useSaveSizeMutation.ts`, `products/sale-prices/queries/useSalePrices.ts` (gồm cả query lẫn mutation).

Vị trí đích của từng file: [cây đích](target-tree/README.md).

## `src/shared/`

`components/` 28 file, `composables/` 7, `form/` 1, `formatting/` 3, `types/` 1 (`pagination.types.ts`). Khớp cấu trúc issue 04c; ADR 0004 không áp `lib/` cho `shared/`.

## Quyền sở hữu theo ADR 0004

File hỗ trợ của module nằm trong `lib/`; component dùng ở từ 2 màn hình trở lên nằm ở `lib/components/common/`. `shared/` giữ UI và kỹ thuật dùng lại giữa các module, không biết nghiệp vụ. Request, mapping và Generated API nằm ở `integrations/backend`. Router tổng ghép `<module>.routes.ts`; mỗi route khai báo URL, quyền và view lazy-load.

## Ưu tiên

Issue 16 chuyển 8 module trên sang `lib/` trước, `products` là phần lớn nhất. Sau đó các slice 11–14 đi thẳng vào mẫu `lib/`, theo thứ tự ở [spec Ticket 06](../../plan/tasks/done/06-cms-architecture-design/spec.md).
