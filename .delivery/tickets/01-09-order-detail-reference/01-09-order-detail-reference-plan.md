# 01-09-order-detail-reference: Plan

Spec: [01-09-order-detail-reference-spec.md](01-09-order-detail-reference-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC03, AC04, AC05, AC06 | `src/modules/orders/OrderDetailView.vue`, `src/modules/orders/lib/components/OrderProgress.vue`, `src/modules/orders/lib/components/OrderItems.vue`, `src/modules/orders/lib/components/OrderSummary.vue` | `src/modules/orders/OrderDetailView.spec.ts`, `src/modules/orders/lib/components/OrderProgress.spec.ts`, `src/modules/orders/lib/components/OrderItems.spec.ts` | TC-ODR-001..004 | — |

Một màn, 5 AC cần code → một slice. AC02 là `external` (blocked, `continue`), không có slice.

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/orders/OrderDetailView.vue` | Trên `PageHeader`: link quay lại (`UButton` variant link, icon `i-lucide-arrow-left`, `to` = route `orders.list`). Title = mã đơn; badge trạng thái + thanh toán đặt cạnh title. Slot `actions` có comment chỗ cho nút tiếp theo và menu Huỷ, render rỗng (C8, spec Q1) | `orders.backToList` | Giữ `LoadingState` / `ErrorState` như cũ |
| AC03 | `src/modules/orders/lib/components/OrderProgress.vue` (mới), `src/modules/orders/OrderDetailView.vue` | `<ol>` có `aria-label`, 7 bước `PENDING_PAYMENT → COMPLETED`; bước tính từ `ORDER_STATUSES` trừ trạng thái kết thúc; các bước rộng bằng nhau, mỗi bước có thanh: đã qua và hiện tại `bg-primary`, bước sau `bg-accented` (DESIGN.md Thanh tiến trình trạng thái); nhãn bước sau `text-muted`, bước hiện tại `aria-current="step"` và nhãn đậm. Ở 375 px nhãn xuống dòng, không cuộn ngang. Trạng thái `CANCELLED` / `RETURNED_TO_SENDER` → không render `<ol>`, hiện `UAlert` (color error / neutral) nêu trạng thái kết thúc | `orders.progress`, `orders.terminal.CANCELLED`, `orders.terminal.RETURNED_TO_SENDER` | — |
| AC04 | `src/modules/orders/OrderDetailView.vue` | Lưới `grid gap-6 lg:grid-cols-[1fr_22rem]`: cột trái sản phẩm + tổng tiền; `<aside>` phải `lg:sticky lg:top-4 lg:self-start` chứa khách, giao hàng, thanh toán, lịch sử. Dưới `lg` xếp một cột, không cuộn ngang | — | — |
| AC05 | `src/modules/orders/lib/components/OrderItems.vue`, `src/modules/orders/lib/components/OrderSummary.vue` | Bảng theo DESIGN.md Bảng nghiệp vụ (mẫu `ProductVariants.vue`): khung `rounded-lg` cuộn ngang, `thead bg-elevated text-xs text-muted`, `th scope="col"` `text-left font-medium`, ô compact `px-3 py-1.5`, header SKU dùng key `products.sku`; dưới `sm` cột SKU ẩn và SKU mono hiện dưới tên (DESIGN.md Ưu tiên cột ở `sm`, cột Sản phẩm); SKU `font-mono` + `break-all`; header và ô SL, giá căn phải `tabular-nums`; `OrderSummary` `dd` căn phải `tabular-nums` (hallmark #6) | — | Giữ `EmptyState` khi không có sản phẩm |
| AC06 | `src/modules/orders/OrderDetailView.spec.ts`, `src/modules/orders/lib/components/OrderProgress.spec.ts`, `src/modules/orders/lib/components/OrderItems.spec.ts` | Spec cho bước hiện tại, nhánh alert, header; phần nút tiếp theo / huỷ chuyển theo blocker AC02 | — | — |
| — | `e2e/OrderDetail.spec.ts` (mới) | TC-ODR-001..004 với `mockApi` handle `/orders/o1` | — | — |

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/i18n/locales/vi.json`, `src/i18n/locales/en.json` | Chuỗi mới phải có ở cả hai locale | Chỉ thêm key `orders.backToList`, `orders.progress`, `orders.terminal.*`; không đổi key cũ | Toàn app |
| `docs/canonical/testing/traceability.md` | Đề xuất CMS-UI-04 (spec Q4) | Thêm một hàng `Not assessed`, lên `PASS` ở verify khi có bằng chứng chạy; không đổi hàng khác | Tài liệu |
| `docs/canonical/testing/strategy.md` | Review r1 (Standards #12): dòng 3 ghi mọi dòng traceability là `Not assessed`, sai sau khi CMS-UI-04 lên `PASS` | Chỉ sửa mệnh đề đó ở dòng 3 | Tài liệu |
| `src/testing/renderFeature.ts` | Review r1 (Spec #4): link quay lại dùng route đặt tên `orders.list`, router test cần có route đó | Thêm tuỳ chọn `routes?` (mặc định rỗng), 29 lời gọi cũ không đổi | Test của các module dùng `renderFeature` |

Không đổi `e2e/MockApi.ts`: `handle` sẵn có đủ để trả dữ liệu đơn; `/me` có `order:read` mock riêng trong `e2e/OrderDetail.spec.ts` (spec Q6).

Lệch so với bản G1 (S1):

- (Đã gỡ ở review r1) Link quay lại từng dùng `to="/orders"`; nay dùng `:to="{ name: 'orders.list' }"` như plan, test đăng ký route qua tuỳ chọn `routes` của `renderFeature`.
- Alert trạng thái kết thúc là `UAlert` `role="status"`: trạng thái tĩnh có sẵn khi mở trang, không phải thông báo khẩn.
- Badge đặt dưới title, cùng trong một `<header>`: `PageHeader` (shared) chỉ nhận title, không có slot cạnh title.

## 2. Tests per AC

Test design: `.delivery/01-09-order-detail-reference/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/orders/OrderDetailView.spec.ts`: header có link quay lại tới danh sách đơn, mã đơn, badge trạng thái và thanh toán; không có nút hành động khi đơn không có `allowedActions` | TC-ODR-001: bấm link quay lại → URL `/orders` | — | — |
| AC02 | — | — | — | Blocked: chưa có endpoint (gap G1–G3); viết khi Backend local có endpoint |
| AC03 | `src/modules/orders/lib/components/OrderProgress.spec.ts`: PLACED → bước "Chờ xác nhận" có `aria-current=step`, bước trước có dấu đã qua; PENDING_PAYMENT → bước đầu; COMPLETED → bước cuối; CANCELLED / RETURNED_TO_SENDER → không có danh sách bước, có alert trạng thái | TC-ODR-002: đơn PACKING → bước "Đang đóng gói" có `aria-current=step`; đơn CANCELLED → alert, không có thanh tiến trình | — | — |
| AC04 | `src/modules/orders/OrderDetailView.spec.ts`: khách, giao hàng, thanh toán, lịch sử nằm trong `aside`; sản phẩm và tổng tiền ở cột chính | TC-ODR-003: 1280 px → `aside` bên phải cột chính và vẫn trong viewport sau khi cuộn; 375 px → một cột, không cuộn ngang | — | — |
| AC05 | `src/modules/orders/lib/components/OrderItems.spec.ts`: ô SKU có `font-mono`; ô SL và giá căn phải `tabular-nums` | TC-ODR-004: ô SKU dùng font monospace; header Tên/SKU căn trái; cột giá và tổng tiền căn phải `tabular-nums`; ở 375 px chữ SL và chữ giá cách nhau ≥ 8 px, SKU mono hiện dưới tên | — | — |
| AC06 | `src/modules/orders/OrderDetailView.spec.ts`: spec màn cho bước hiện tại và nhánh alert | TC-ODR-002 | — | — |

Browser check chạy qua E2E này (route-mock, `/me` riêng có `order:read`): Backend thật không bao giờ cấp `order:read` (PendingPermission) nên màn đơn hàng luôn 403 trên Backend thật.

Accessibility (thủ công): thứ tự focus header, `aria-current`, alert đọc được trong browser check. Real API: không có endpoint để gọi; không ghi lên môi trường dùng chung.

## 3. Test data (capability `real-api`)

Không có: contract chưa có endpoint đơn hàng admin (blocker AC02). Browser check dùng dữ liệu tạm của `orders.pending-api.ts` nếu Backend local trả được, không thì dùng E2E route-mock.

## 4. Shared-environment writes (approved at G1)

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| — | Không có | — | — | — |

## 5. External requests

[01-09-order-detail-reference-gap.md](01-09-order-detail-reference-gap.md): G1 endpoint admin Order, G2 `allowedActions`, G3 lý do huỷ. Gửi Backend (be-demo, Tier 1).

## 6. Test → evidence map

`.delivery/01-09-order-detail-reference/evidence-map.json`: TC-ODR-001 → AC01, TC-ODR-002 → AC03, AC06, TC-ODR-003 → AC04, TC-ODR-004 → AC05, kèm các spec unit theo đường dẫn đầy đủ.
