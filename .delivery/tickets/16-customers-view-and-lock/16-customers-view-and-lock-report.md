# 16-customers-view-and-lock: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [16-customers-view-and-lock](../../../docs/supporting/plan/tasks/todo/16-customers-view-and-lock.md) — View customers and lock their accounts on the real API |
| Code | `feature/16-customers-view-and-lock` — chưa commit, dừng trước G2 |
| Date | 2026-12-22 |
| Mode | full (S1, S2) |
| Results | unit 55/55 (customers + orders) · e2e 3/3 ticket, 59/59 toàn bộ · real API 11/11 · browser thật 25/25 |

## 1. Summary

AC01–AC06 đạt ở unit, component và E2E route-mock. Khách hàng gọi API thật qua ContractClient (Contract nâng `openapi-v0.14.1` → `openapi-v0.22.0`). Danh sách tìm, lọc và phân trang trên URL. Chi tiết không còn tab, lấy đơn qua `GET /admin/orders?customerId=`. Khoá bắt buộc lý do, mở khoá có xác nhận, quyền thật thay cho `customer:read`.

Real API trên Backend local (be-demo `233287fe`): 11/11 bước đạt với Khách hàng thử t16, gồm khoá (W2), `409` khi khoá lại, lọc `DISABLED`, mở khoá (W3), `409` khi mở lại, `400` với lý do rỗng hoặc 501 ký tự. Browser check với Backend thật 25/25. Blocker AC02–AC04 (Backend ngừng) đã gỡ.

`script:contract-diff` so file sinh với index (`git diff --exit-code`), nên chỉ GREEN khi `api.generated.ts` đã stage. Main session stage file đó rồi chạy lại gate `verify`: GREEN cả 13 bước, `check-verification` OK. Sinh lại cho kết quả giống từng byte.

Tiêu chí hoàn tất "khoá một Khách hàng rồi thử đăng nhập storefront" kiểm ở G2 (2026-12-23) bằng Khách hàng thử của Ticket 15, được người dùng duyệt. Kết quả 9/9: khoá thì phiên storefront bị thu hồi (401) và đăng nhập bị từ chối (401); mở khoá thì đăng nhập lại được. Bằng chứng: `.delivery/evidence/16-customers-view-and-lock/real-api/lock-storefront.md`.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Caller có kiểu `/admin/customers*` | `customers.api.spec.ts`, `customer.mapper.spec.ts`, TC-CUS-001 | mock; real | ✅ | INDEX, `evidence/real-api-run.json` |
| AC02 | Tìm `q`, lọc, phân trang | `CustomerListView.spec.ts`, TC-CUS-001 | mock; real | ✅ | INDEX, `evidence/real-api-run.json` |
| AC03 | Chi tiết, đăng nhập, lần khoá, đơn | `CustomerDetailView.spec.ts`, `orders.api.spec.ts`, TC-CUS-002 | mock; real | ✅ | INDEX, `evidence/real-api-run.json` |
| AC04 | Khoá có lý do, mở khoá, `400`/`409` | `customerLock.schema.spec.ts`, `CustomerLockDialog.spec.ts`, `CustomerDetailView.spec.ts`, TC-CUS-003 | mock; real | ✅ | INDEX, `evidence/real-api-run.json` |
| AC05 | Admin và Quản lý shop theo `permissions` | `CustomerDetailView.spec.ts`, TC-CUS-002 (STAFF) | mock; Admin thật | ✅ | INDEX |
| AC06 | Test lọc, lý do rỗng, nút theo trạng thái | các spec trên | — | ✅ | gate `S2`, `verify` |

Evidence index: `.delivery/evidence/16-customers-view-and-lock/INDEX.md` (3 PASS, 0 FAIL). Real API không phải JSON Playwright nên nằm ở `evidence/real-api-run.json`. Look first: ảnh `.playwright-mcp/t16/real/detail-disabled-vi-light-1280.png` (gitignored, ô Người khoá bị che).

### Verification

- Gate `S1`, `S2` GREEN. Gate `verify`: xem `summary.md`. `script:contract-diff` GREEN sau khi stage file sinh (lý do ở mục 1). `npm run gen:api` hai lần cùng sha256 `b3895c65b26a40c3…`. `check-contract`: `CONTRACT SAME`.
- Full E2E 59/59 sau khi MockApi cấp thêm `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW/MANAGE`, `OPERATIONS_ORDER_VIEW` cho hai Vai trò.
- Browser check route-mock trên `:3103`: 24/24, gồm STAFF thấy nút khoá, label textarea, tên hộp thoại.
- Browser check với Backend thật trên `:3103` (Admin): 25/25. `vi`/sáng và `en`/tối ở 1280px và 375px không tràn trang; khoá qua UI hiện Vô hiệu hoá và lý do; mở khoá có xác nhận; bàn phím (Enter mở hộp, focus vào trong, lý do rỗng báo lỗi tại chỗ, Escape trả focus). Request lỗi duy nhất: `401 /auth/refresh` lúc chưa đăng nhập. STAFF chưa kiểm với Backend thật: không có Tài khoản Staff thử được duyệt.
- Cảnh báo `[Vue warn]: inject() can only be used inside setup()` xuất hiện khi app khởi động, trước khi module customers được tải; nhiều khả năng có từ trước.

## 3. External requests

Không còn. Yêu cầu "Backend local ngừng giữa lúc chạy real API" (AC02–AC04) đã đóng: `health/ready` 200 lúc 22:59, real API và browser check đều xanh.

## 4. Code review

Hai trục `code-review`, mỗi trục một sub-agent riêng, chỉ đọc. Mọi bản sửa đã chạy lại lint, typecheck, test và gate.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | hard | `CustomerOrderTable.vue` | Import badge của `orders` trong `lib/components` | `module-boundaries.md` | Sửa: slot `status` |
| 2 | hard | `orders.api.ts` | Model chép tay từ DTO | `data-flow.md`, ADR 0005 | Sửa: dùng `AdminOrderSummaryDto` |
| 3 | hard | docs | Ví dụ cũ; danh sách mapper có spec; CMS-CUS-02 | các docs đó | Sửa |
| 4 | soft | `CustomerDetailView.spec.ts` | Fixture không lấy kiểu Generated API | `testing/strategy.md` | Giữ: thiếu chung cả repo |
| 5 | soft | `useCustomersQuery.ts` | Mutation cùng file query | `naming.md` | Giữ: tiền lệ `accounts` |
| 6 | soft | `CustomerLockDialog.vue` | Ghép chuỗi help, 500 lặp | `localization.md` | Sửa: `{count}/{max}` |
| 7 | soft | `CustomerDetailView.vue` | Markup lần khoá trong container | `data-flow.md` | Sửa: `CustomerLastDisablement.vue` |
| 8 | soft | `CustomerDetailView.vue` | Schema Zod trong view | `data-flow.md` | Sửa: `customerOrderList.schema.ts` |
| 9 | soft | `CustomerStatusBadge.vue` | Map màu chưa có trong DESIGN.md | `DESIGN.md` | Sửa: thêm dòng Tài khoản, `DISABLED` neutral |
| 10 | smell | nhiều file | JSDoc lệch chỗ; danh sách trạng thái lặp; `id` thừa | — | Sửa (`CUSTOMER_STATUSES`) |
| 11 | smell | `useCustomersQuery.ts`, `CustomerListView.vue` | `onSuccess` giống nhau; `search` → `q` ở view | — | Giữ |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | missing? | `CustomerLockDialog.vue` | Nút không `disabled` khi lý do rỗng; chặn lúc submit | spec §4 "bị chặn khi lý do trống" | Giữ: không gửi được, có test; lỗi hiện rõ hơn |
| 2 | possibly wrong | `CustomerOrderTable.vue` | Ngày đặt nằm dưới mã đơn, không có cột riêng | AC03 | Giữ: 4 cột tràn và ẩn Tổng tiền ở 1280px |
| 3 | out of scope | `useCustomersQuery.ts` | Tải lại chi tiết với mọi lỗi | spec §3 "`409`" | Sửa: chỉ `409`, có test `400` |
| 4 | out of scope | `CustomerDetailView.vue` | Mỗi trang đơn 10; layout một cột khi không có quyền đơn | — | Giữ |
| 5 | plan drift | `eslint.config.ts`, products | 2 public entry; nới kiểu ở `products.api.ts` | plan AC01 | Ghi nhận |
| 6 | possibly wrong | `CustomerFilters.vue` | Tìm > 100 ký tự làm bộ lọc bị bỏ lặng lẽ | spec §3 "`q` (≤ 100)" | Sửa: `maxlength`, có test |
| 7 | possibly wrong | `CustomerStatusBadge.vue` | Trạng thái lạ không có màu, nhãn là key | AC04, Q5 | Sửa: neutral + giá trị thô, có test |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `customers.api.spec.ts`, `customer.mapper.spec.ts`, `orders.api.spec.ts` | Có | real detail ⏸ |
| AC02 | `CustomerListView.spec.ts`, TC-CUS-001 | Có | real lọc ⏸ |
| AC03 | `CustomerDetailView.spec.ts`, TC-CUS-002 | Có | real ⏸ |
| AC04 | schema, dialog, detail spec, TC-CUS-003 | Có | real ⏸ |
| AC05 | detail spec (MANAGE, ORDER_VIEW), TC-CUS-002 | Có | — |
| AC06 | các spec trên | Có | — |

### 4.4 Scope

`check-scope`: `SCOPE OK` (planned 45, shared 5). File dùng chung đã đổi:

- `api.generated.ts`;
- `e2e/MockApi.ts`;
- locale;
- `eslint.config.ts`;
- `DESIGN.md`;
- docs canonical.

Module `products` chỉ nới kiểu. Đã xoá `customers.pending-api.ts`, `customer.types.ts`, `CustomerAddressList.vue`, `CustomerActivity.vue`.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-22 | Sửa theo review Spec #3, #6, #7 và Standards #1–3, #6–10 | customers, `orders.api.ts`, locale, `DESIGN.md`, docs | `CustomerListView.spec.ts`, `CustomerDetailView.spec.ts`, `orders.api.spec.ts` |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Chưa kiểm với Backend thật: STAFF (chỉ route-mock 24/24). Storefront từ chối và thu hồi phiên khi khoá: đã kiểm ở G2, 9/9 | low | — |
| 2 | `script:contract-diff` cần `api.generated.ts` đã stage; đã stage và gate `verify` GREEN | resolved | main session |
| 3 | Blast radius nâng Contract: chỉ `products` (`colorId`, `weightGrams` nullable). `/cart*` bị gỡ và `admin/inventory/*` đổi, CMS không dùng. Không đổi hành vi | low | — |
| 4 | Có thể xung đột merge với ticket 14, 17-08 ở `MockApi.ts`, locale, docs | low | main session |
| 5 | CMS-CUS-02.a–c đã thêm, `PARTIAL` theo quyết định người dùng; nay có thêm bằng chứng real API | low | người dùng |
| 6 | Breadcrumb chi tiết "Khách hàng > Khách hàng" (có sẵn) | low | — |
| 7 | `check-staged` chặn `.env.development`, `.env.example` theo mẫu `.env.*` (secretPaths). Hai file đã được git theo dõi, diff chỉ đổi `OPENAPI_URL` công khai; người dùng duyệt commit cả hai ở ship (2026-12-23). Phần còn lại qua `check-staged` | low | — |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| Khách hàng thử `t16-<base36>@example.test` (Backend local) | 2026-12-22 | W1 đăng ký, kích hoạt qua Mailpit; W2 khoá và W3 mở khoá 4 lượt (1 API, 3 UI) | ACTIVE; lần khoá gần nhất "Kiểm thử T16 qua giao diện" |
| Khách hàng thử `t15-customer-1797955179613@example.test` (Backend local, của Ticket 15) | 2026-12-23 | đăng nhập storefront, khoá, thử đăng nhập, mở khoá (người dùng duyệt ở G2) | ACTIVE |

## 7. Re-run

```bash
npx vitest run src/modules/customers src/modules/orders
npx playwright test e2e/Customers.spec.ts
"$DT" slice-gate --key 16-customers-view-and-lock --label verify --trace --specs e2e/Customers.spec.ts
npm run gen:api && git diff --exit-code src/shared/api/generated   # sau khi stage
```
