# Tổ chức một module

Mọi nghiệp vụ nằm trong `src/modules/<module>/` theo [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md) (tên, vai trò file) và [ADR 0004](../adr/0004-module-lib-layout.md) (mỗi module một `lib/`). Endpoint, mapper và type trả về của Backend nằm ở `lib/api/` của module sở hữu, lõi gọi Backend ở `shared/api/` ([ADR 0005](../adr/0005-backend-code-in-owning-module.md)).

## Khung module

```text
modules/<module>/
├── lib/
│   ├── api/                   # <entity>.api.ts, <entity>.mapper.ts, <module>.pending-api.ts (ADR 0005)
│   ├── components/
│   │   ├── common/            # component từ 2 màn hình trở lên dùng được tới (kể cả gián tiếp)
│   │   └── <Entity>Table.vue  # component chỉ 1 màn hình dùng, để phẳng
│   ├── composables/           # use<Entity>Editor.ts: logic màn hình, form, thao tác
│   ├── queries/               # use<Entity>Query.ts, use<Entity>Mutations.ts, <entity>Keys.ts
│   ├── schemas/               # <entity>.schema.ts: Zod cho form và tham số danh sách
│   ├── types/                 # <entity>.types.ts: type nội bộ có nhiều consumer
│   ├── services/  stores/     # chỉ khi có lý do
│   └── *.ts                   # file lẻ (helper riêng của module)
├── <Entity>ListView.vue       # màn hình (container), cùng spec của nó
├── <Entity>ListView.spec.ts
└── <module>.routes.ts         # mảng RouteRecordRaw; app/router/routes.ts ghép lại
```

Thư mục con trong `lib/` chỉ tạo khi có file. Module khác chỉ import file có trong allowlist `MODULE_PUBLIC` ([ranh giới module](module-boundaries.md#ranh-giới-module)); không có barrel hay file re-export.

Component mẫu (presentational: props in, emits out, không gọi query/store/router):

```vue
<script setup lang="ts">
import type { Order } from '@modules/orders/lib/types/order.types'

const props = defineProps<{ items: Order[]; loading?: boolean }>()
const emit = defineEmits<{ select: [id: string] }>()
</script>

<template>
  <UTable :data="props.items" :loading="props.loading" />
</template>
```

Spec mẫu (`<File>.spec.ts`, cạnh file nó kiểm): `describe` theo tên module, `it` mô tả hành vi bằng tiếng Anh (`it('redirects to login when unauthenticated')`).

## Thứ tự phụ thuộc

`View → lib/components` (props/emits) và `View → lib/composables → lib/queries → lib/api → shared/api/client` ([§T.1](../architecture/data-flow.md)). Ngoại lệ là service của module (VD `useAuth` giữ phiên): service được gọi `lib/api` trực tiếp khi việc đó phải đi cùng state của phiên. Mutation cần việc của service thì nhận hàm của service qua tham số (VD `useLoginMutation(useAuth().login)`), để `lib/queries` vẫn không import `lib/composables`. Service có thể chạy ngoài `setup()` (router guard), nên không tạo `useQuery`/`useMutation` bên trong. `lib/components` chỉ lấy type, schema và `@shared/components`; `import type` model từ endpoint được phép. Map trạng thái → màu (`<Entity>StatusBadge.vue`) đặt trong `lib/components/` ([§L.4](ui-components.md)).

**Module tối thiểu** = một view + `<module>.routes.ts`; mọi thư mục khác thêm khi cần. Tách `composables/` khi logic màn hình đủ dày hoặc có từ 2 view dùng.

## Từng module

Đọc inventory trực tiếp ở [`src/modules`](../../../src/modules). Danh sách dưới đây không phải danh sách file bắt buộc:

- `products` đã chuyển sang `src/modules/products` (issue 06/07, chuyển sang `lib/` ở issue 16); endpoint ở `modules/products/lib/api/products.api.ts`, `salePrices.api.ts`.
- `categories`, `sizes`, `colors` đã chuyển sang `src/modules/` (issue 08); endpoint ở `lib/api/` của từng module (`categories.api.ts`, `colors.api.ts`, `sizes.api.ts`; tách từ `productOptions.api.ts` ở task 09).
- `accounts` quản lý Internal account qua [`accounts.api.ts`](../../../src/modules/accounts/lib/api/accounts.api.ts) với các thao tác xem, mời (tạo), sửa họ tên và email, gửi lại Lời mời, bật và tắt tài khoản. `src/modules/` không còn module `roles` hay thao tác gán Vai trò. `MODULE_PUBLIC` trong [ESLint](../../../eslint.config.ts) vẫn liệt kê các đường dẫn `roles` cũ.
- `vouchers` đã chuyển sang `src/modules/vouchers` (issue 10); endpoint `modules/vouchers/lib/api/vouchers.api.ts`.
- `orders` đã chuyển sang `src/modules/orders` (issue 11). Chưa có API Contract nên gọi Backend qua `lib/api/orders.pending-api.ts`, route chặn bằng `PendingPermission` (`order:read`); public entry `lib/api/orders.pending-api`, `lib/types/order.types` cho `dashboard`; `lib/components/common/OrderStatusBadge.vue` cho view của `dashboard` và `customers`. Riêng đơn theo Khách hàng đã nối Contract (ticket 16): `lib/api/orders.api.ts` gọi `GET /admin/orders?customerId=`, public entry `lib/queries/useCustomerOrdersQuery` và `lib/api/orders.api` (chỉ kiểu) cho `customers` (map màu trạng thái ở lại badge của orders).
- `inventory` đã chuyển sang `src/modules/inventory` (issue 12). Chưa có API Contract nên gọi Backend qua `lib/api/inventory.pending-api.ts`, route chặn bằng `PendingPermission` (`inventory:read`, `inventory:write`); public entry `lib/api/inventory.pending-api`, `lib/types/inventory.types` cho `dashboard`.
- `customers` đã chuyển sang `src/modules/customers` (issue 13) và nối API Contract (ticket 16): `lib/api/customers.api.ts` gọi `/admin/customers*` qua ContractClient, route chặn bằng `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW`; dùng `orders` qua public entry `orders/lib/queries/useCustomerOrdersQuery`, `orders/lib/api/orders.api` (chỉ kiểu) và `orders/lib/components/common/OrderStatusBadge.vue`; không có public entry riêng.
- `settings`, `dashboard` đã chuyển sang `src/modules/` (issue 14). Chưa có API Contract nên gọi Backend qua `lib/api/settings.pending-api.ts`, `lib/api/dashboard.pending-api.ts` (widget `products` và ô Sản phẩm nháp đọc số qua query public `useProductCountQuery`, `useProductStatusCountQuery` của products; đơn, tồn kho qua query public của `orders`, `inventory`); route và widget giữ `PendingPermission`; không có public entry.
- `orders` (trừ đơn theo Khách hàng), `inventory`, `dashboard`, `settings` chưa tích hợp API thật: việc thay `.pending-api.ts` bằng endpoint theo Contract nằm ở [task 07-mvp-api-integration](../../supporting/plan/tasks/todo/07-mvp-api-integration/spec.md). Không suy từ sự tồn tại của UI rằng đã tích hợp đầy đủ.
- `auth` sở hữu thông tin tài khoản/quyền; token lifecycle ở Session, nối bằng runtime ([§M](../architecture/http-session.md)).

Không tạo `MediaLibraryView`, StoreScope, Promotions hoặc Users theo cây scaffold cũ. URL hiện tại ở [navigation-flow](../architecture/navigation.md). Lịch sử migration và mapping từng file ở [spec 06](../../supporting/plan/tasks/done/06-cms-architecture-design/spec.md).

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../../README.md).
