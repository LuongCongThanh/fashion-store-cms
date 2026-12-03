# Chuyển các module đã làm sang mẫu `lib/`

Type: task
Status: needs-triage
Blocked by: 10

## Mục tiêu và owner

Áp [ADR 0004](../../../../../adr/0004-module-lib-layout.md) cho các module đã chuyển theo ADR 0001: `accounts`, `auth`, `categories`, `colors`, `products`, `roles`, `sizes`, `vouchers`. Mỗi module có một `lib/`; gốc module chỉ còn `*View.vue`, `*View.spec.ts` và `<module>.routes.ts`.

Không hoàn tác sửa đổi ngoài scope. Không đổi UI, URL, payload API hay hành vi; đây là slice chỉ di chuyển file và đổi tên.

## Công việc

- `git mv` mọi file hỗ trợ vào `lib/`: `components/`, `composables/`, `queries/`, `schemas/`, `types/`, `services/`. File lẻ (ví dụ `auth/safeRedirect.ts`) đặt thẳng ở `lib/`.
- `products`: bỏ các thư mục workflow `product-editor/`, `product-list/`, `images/`, `variants/`, `sale-prices/`; `ProductCreateView.vue` và `ProductListView.vue` (kèm spec) lên gốc module.
- Component được từ 2 màn hình trở lên dùng vào `lib/components/common/` (ví dụ `VoucherStatusBadge.vue`, `ProductStatusBadge.vue`); xác định bằng import thật, không đoán.
- Đổi tên file query theo vai trò: `useVouchers.ts` → `useVouchersQuery.ts`, `useInternalAccounts.ts` → `useInternalAccountsQuery.ts`; rà các module còn lại theo `useXxxQuery.ts` / `useXxxMutations.ts` / `xxxKeys.ts`.
- Cập nhật lint boundary, glob naming, allowlist public entry (đường dẫn mới trong `lib/`), mock trong test, `*.routes.ts`.
- Cập nhật docs owner: `docs/architecture/README.md`, `docs/conventions/feature-structure.md`, `navigation.md` và các tài liệu khác còn mô tả cây cũ.

## Gate chung

Áp dụng đủ bốn mục của [gate chung cho slice](../spec.md#gate-chung-cho-slice). Gate 1 không thêm dòng mới vì không đổi operation; chỉ cập nhật đường dẫn call site trong [checklist operation](../api-contract-checklist.md).

## Tiêu chí hoàn tất

Không còn file hỗ trợ nằm ở gốc module hoặc trong thư mục workflow cũ; lint chặn import vào `lib/` ngoài allowlist; typecheck/lint/build, test, knip, docs:check và E2E affected pass; UI và URL giữ baseline.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [ADR 0004](../../../../../adr/0004-module-lib-layout.md)
- [Spec điều phối](../spec.md)
