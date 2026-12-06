---
status: accepted
date: 2026-12-03
implementation: done
supersedes: [0001]
superseded-by: [0005]
---

# Mỗi module một `lib/`, view ở gốc module

## Bối cảnh

[ADR 0001](0001-domain-workflows-and-vue-naming.md) gom file theo workflow khi workflow "đủ lớn". Người dùng duyệt quyết định thay phần đó ngày 03/12/2026.

## Quyết định

Mỗi module trong `src/modules/` có đúng một thư mục `lib/` chứa mọi file hỗ trợ. Gốc module chỉ còn các màn hình (`*View.vue`, `*View.spec.ts`) và `<module>.routes.ts`. Không chia thư mục theo màn hình hay workflow. Cách này chọn để CMS và Storefront dùng chung một quy tắc (Storefront gom file hỗ trợ của một nhóm route vào `_lib/`) và để quy tắc áp được máy móc, không phải phán đoán workflow nào "đủ lớn".

```
modules/<module>/
├── lib/
│   ├── components/
│   │   ├── common/        component được từ 2 màn hình trở lên dùng
│   │   └── *.vue          component chỉ 1 màn hình dùng, để phẳng
│   ├── composables/  queries/  schemas/  types/  services/  stores/
│   └── *.ts               file lẻ, không tạo thư mục riêng cho nó
├── *View.vue  *View.spec.ts
└── <module>.routes.ts
```

- Mọi module đều có `lib/`, kể cả module chỉ có một hoặc hai màn hình. Thư mục con trong `lib/` chỉ tạo khi có file; danh sách trên là các vai trò ADR 0001 (Q16) cho phép, ví dụ store Pinia nội bộ của module nằm ở `lib/stores/` (`auth/lib/stores/auth.store.ts`).
- File route mang đúng tên thư mục module: `modules/accounts/accounts.routes.ts`, không có ngoại lệ.
- `common/` chỉ có trong `lib/components/`. Các thư mục khác của `lib/` vốn đã dùng chung cho mọi màn hình của module.
- "Được từ 2 màn hình trở lên dùng" tính theo màn hình dùng được tới component, kể cả gián tiếp qua component khác, theo import thật. Ví dụ `OrderStatusBadge` vào `common/` vì `OrderDetailView` import trực tiếp và `OrderListView` dùng qua `OrderTable`. Đếm import trực tiếp thì component sẽ đổi chỗ chỉ vì thêm một component trung gian.
- Tên là `lib`, không phải `_lib` như Storefront. Vue khai báo route trong `*.routes.ts`, không đọc cây thư mục, nên tiền tố `_` không có tác dụng; `lib` cũng giữ được quy tắc folder kebab-case của ADR 0001 mà không cần ngoại lệ.
- `lib/components/common/` (dùng chung giữa các màn hình của **một** module) khác với `src/shared/` (Shared module, dùng chung giữa các module và không biết nghiệp vụ). Code trong `common/` chỉ lên `src/shared/` khi một module thứ hai thật sự cần **và** code không chứa tri thức nghiệp vụ; nếu có tri thức nghiệp vụ (ví dụ `ProductStatusBadge` biết trạng thái Product) thì giữ ở module sở hữu và mở qua allowlist public entry.
- `src/shared/` không theo mẫu này: nó không có màn hình hay route, nên giữ cấu trúc của issue 04c (`components/`, `composables/`, `form/`, `formatting/`, `types/`), không thêm `lib/`.
- Ranh giới module giữ nguyên ADR 0003: module khác chỉ import các file trong `lib/` có trong allowlist public entry của ESLint config, ví dụ `@modules/orders/lib/types/order.types.ts`; không có barrel.
- Tên file trong `lib/queries/` theo vai trò: `useXxxQuery.ts`, `useXxxMutations.ts`, `xxxKeys.ts`. File chỉ có một mutation vẫn dùng `useXxxMutations.ts`; file có cả query lẫn mutation tách thành hai file.
- File gọi endpoint chưa có trong API Contract nằm ở `lib/api/<module>.pending-api.ts` ([ADR 0005](0005-backend-code-in-owning-module.md)) (hậu tố `.pending-api` thêm vào `NEW_SUFFIX` của lint), route giữ `PendingPermission`. Khi Backend công bố Contract, file này được thay bằng endpoint trong `lib/api/` và query trong `lib/queries/` (ADR 0005). Nhờ vậy `features/` được xoá hết mà không đổi hành vi hay mất test.

Cây đích của từng file trong `src/` theo quyết định này nằm ở [research cây đích](../../supporting/research/cms-architecture/target-tree/README.md).

## Các phương án đã cân nhắc

- **Gom theo workflow (ADR 0001, pilot products)**: file của một workflow (`product-editor/`, `sale-prices/`...) nằm chung một chỗ, nhưng phải phán đoán workflow nào đủ lớn để tách, và cây của module nhỏ với module lớn khác nhau.
- **Mỗi route một thư mục với đủ thư mục con**: quy tắc máy móc, nhưng sinh nhiều thư mục rỗng; form dùng chung giữa Create và Edit vẫn không thuộc route nào.
- **`lib/` có thư mục con theo màn hình trong `components/`, `composables/`, `queries/`**: gần workflow hơn, nhưng lệch khỏi mẫu Storefront nên mất lợi ích đồng nhất.

## Hệ quả

Với module lớn, file của một workflow bị trải ra nhiều thư mục kỹ thuật: sửa giá khuyến mãi của products chạm `lib/components/`, `lib/composables/`, `lib/queries/`, `lib/schemas/`. Nếu `lib/components/` của một module vượt khoảng 15 file thì xem lại quyết định này.

- Các module đã chuyển theo ADR 0001 (`accounts`, `auth`, `categories`, `colors`, `products`, `roles`, `sizes`, `vouchers`) đã chuyển lại sang mẫu `lib/`, cùng lint boundary, glob, allowlist public entry, mock và docs owner còn mô tả cây workflow (`architecture/README.md`, `conventions/module-structure.md`, `conventions/module-boundaries.md`, `conventions/project-structure.md`, `conventions/naming.md`, `guide.md` của spec migration). Việc này hoàn tất ở issue 16 của [spec migration](../../supporting/plan/tasks/done/06-cms-architecture-design/spec.md).
- Các slice orders, inventory, customers, settings, dashboard hiện dùng mẫu `lib/`. Endpoint chưa có trong API Contract hiện nằm ở `lib/api/<module>.pending-api.ts`, không thành `lib/queries/` hay endpoint trong `integrations/backend` (ADR 0003; [ADR 0005](0005-backend-code-in-owning-module.md) chuyển file vào `lib/api/`); route giữ gating cho tới khi Backend công bố Contract. Barrel `features/orders/UseOrders.ts` bị xoá; `customers` dùng public entry `orders/lib/api/orders.pending-api.ts` và `orders/lib/types/order.types.ts`.

## Trạng thái triển khai

- Source áp dụng mẫu này cho cả 13 module trong `src/modules/`. Tám module ban đầu theo issue 16; các slice 11–14 đi thẳng vào mẫu này.
- Vị trí file pending đổi theo [ADR 0005](0005-backend-code-in-owning-module.md): `lib/<module>.pending-api.ts` thành `lib/api/<module>.pending-api.ts`. Câu ở mục Quyết định đã ghi vị trí mới.
