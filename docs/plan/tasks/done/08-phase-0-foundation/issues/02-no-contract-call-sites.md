# Phân loại call-site không có contract và làm mới checklist

Type: task
Status: done
Blocked by: none

Work Item: `P0-FND-CMS-NOCON` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

[Checklist operation](../../../done/06-cms-architecture-design/api-contract-checklist.md) và bằng chứng cho 10 call-site không có path trong contract:

| Call-site | Owner hiện tại | Slice 06 |
|---|---|---|
| `GET /orders`, `GET /orders/{id}` | `src/features/orders/api/Orders.api.ts` | 11 |
| `GET /inventory`, `GET /inventory/movements`, `POST /inventory/{id}/adjustments` | `src/features/inventory/api/Inventory.api.ts` | 12 |
| `GET /customers`, `GET /customers/{id}` | `src/features/customers/api/Customers.api.ts` | 13 |
| `GET /settings/store`, `PUT /settings/store` | `src/features/settings/api/Settings.api.ts` | 14 |
| `GET /dashboard/{key}` | `src/features/dashboard/api/Dashboard.api.ts` | 14 |

Chỉ tài liệu và mô tả test; không xoá màn hình, không đổi route, quyền hay hành vi.

## Công việc

1. Xác nhận lại trên source và contract đang pin (sau cms#08/01 là bản mới nhất mà 01 pin; nếu 01 chưa merge thì đối chiếu cả hai bản): không path nào trong `api.generated.ts` khớp 10 call-site trên. Ghi lệnh tìm và kết quả.
2. Đổi 10 dòng sang `blocked-no-contract`. Evidence mỗi dòng: quyền chặn (`PendingPermission` trong `src/shared/lib/api/Permission.ts`, hoặc `src/modules/auth/types/permission.types.ts` nếu cms#06/05c đã merge), route dùng quyền đó (`Orders.routes.ts`, `Inventory.routes.ts`, `Customers.routes.ts`, `Settings.routes.ts`), widget dashboard lọc bằng `can()`, và Ticket nhu cầu Backend: [cms#05/07](../../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) cho cả năm nhóm; thêm be-demo#53 (orders), P2-INV-BE (inventory list và lịch sử), P4-CUS-BE (customers) theo workspace `docs/business-implementation/features.md`. Dòng `POST /inventory/{id}/adjustments` ghi thêm: contract có `POST /admin/inventory/{variantId}/adjust`, cms#07/04 viết lại caller.
3. Giữ module ẩn: không đổi `PendingPermission`, route hay menu. Thêm vào checklist một đoạn ngắn "Module ẩn" nói các module này ẩn tới khi Ticket Feature tương ứng nối API thật.
4. Test của các module này chạy trên mock của endpoint không tồn tại. Đánh dấu chúng không phủ endpoint thật: thêm một dòng comment ở đầu mỗi file spec bị ảnh hưởng (`src/features/{orders,inventory,customers,settings,dashboard}/**/*.spec.ts` và E2E stub tương ứng trong `e2e/`) dạng `// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).`, và liệt kê các file đó trong checklist. Không xoá, không tắt test. Ở `docs/testing/traceability.md`, đánh dấu các dòng của những module này "mock, chưa có endpoint thật" nếu file có dòng cho chúng.
5. Làm mới mọi đường dẫn cũ trong checklist: `src/shared/lib/api/Api.generated.ts` → `src/integrations/backend/generated/api.generated.ts`, `src/shared/lib/api/client/HttpClient.ts` → `src/integrations/backend/client/httpClient.ts`; kiểm từng đường dẫn `src/...` còn lại tồn tại bằng `git ls-files` (phân biệt hoa thường). Đường dẫn của slice chưa chuyển (`src/features/*/api/*.api.ts`) giữ nguyên vì đúng với source hiện tại.
6. Cập nhật dòng `Status:` đầu checklist và đoạn "Xác nhận issue 01" bằng một mục mới có ngày, commit và denominator (67 dòng: 56 có operation, 10 `blocked-no-contract`, 1 external), không sửa đoạn cũ.

## Tiêu chí hoàn tất

- 10 dòng ở `blocked-no-contract` với evidence quyền/route và Ticket Backend; không dòng nào khác đổi trạng thái.
- Mọi đường dẫn trong checklist tồn tại (kiểm phân biệt hoa thường); câu nói Contract Version khớp pin hiện tại.
- Mọi file test của năm module mang dòng đánh dấu, danh sách có trong checklist; `npm run lint`, `npm run test`, `npm run docs:check`, `git diff --check` đạt.
- Slice 11–14 của 06 vẫn chịu trách nhiệm giữ trạng thái này khi chuyển cấu trúc; issue này không đổi mục Coverage của spec 06.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Spec](../spec.md)
- [Checklist operation](../../../done/06-cms-architecture-design/api-contract-checklist.md)
- [Spec 06, Coverage typed API](../../../done/06-cms-architecture-design/spec.md#coverage-typed-api-bắt-buộc)
- [cms#05/07 nhu cầu API Tier 1](../../../todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md)

## Comments

### 02/12/2026 — report

- Contract đang pin `openapi-v0.9.0` (sau cms#08/01). `grep -oE '"/api/v1/(admin/)?(orders|inventory|customers|settings|dashboard)[^"]*"' src/integrations/backend/generated/api.generated.ts`: chỉ có bốn path `/admin/inventory/...` khác path CMS gọi; không path nào khớp 10 call site.
- Checklist: 10 dòng sang `blocked-no-contract`, mỗi dòng có quyền chặn (`PendingPermission`, `src/shared/lib/api/Permission.ts:11`), route (`*.routes.ts` kèm số dòng) hoặc lọc widget `can()` của dashboard, và Ticket Backend (cms#05/07; be-demo#53, P2-INV-BE, P4-CUS-BE); dòng `POST /inventory/{id}/adjustments` ghi contract có `POST /admin/inventory/{variantId}/adjust`, cms#07/04 viết lại caller. Không dòng nào khác đổi trạng thái. Denominator 67 = 56 + 10 + 1.
- Thêm mục "Xác nhận cms#08/02 (02/12/2026)" (module ẩn, danh sách file test), cập nhật dòng `Status:` đầu checklist; đoạn xác nhận cũ giữ nguyên.
- Dòng đánh dấu ở đầu 9 file spec của năm module. E2E không stub endpoint nào của năm module; `docs/testing/traceability.md` không có dòng cho chúng.
- Đường dẫn cũ `src/shared/lib/api/Api.generated.ts` và `src/shared/lib/api/client/HttpClient.ts` đổi sang `src/integrations/backend/...`; mọi đường dẫn `src/...` của checklist có trong `git ls-files` (phân biệt hoa thường).
- `npm run lint`, `npm run test`, `npm run docs:check`, `format:check`, `git diff --check` đạt.
