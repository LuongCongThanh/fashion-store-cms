# 16-customers-view-and-lock: View customers and lock their accounts on the real API — Spec

|  |  |
| --- | --- |
| Ticket | [16-customers-view-and-lock](../../../docs/supporting/plan/tasks/todo/16-customers-view-and-lock.md) |
| Linked docs | Backend 03-user-stories US-1301, US-1302; 08-customer-account §4.1 (`600f5bcd`) |
| API contract | `openapi-v0.22.0`, `/admin/customers*`, `GET /admin/orders` (`.delivery/16-customers-view-and-lock/sources/api-contract.json`) |
| External status | ready: be-demo#101 done (Backend PR #285) |

## 1. What the ticket does

Quản lý shop và Admin tìm, xem và khoá/mở khoá Tài khoản Khách hàng (US-1301, US-1302). Backend lọc, khoá, thu hồi Phiên và ghi lịch sử; CMS thay API giả `customers.pending-api.ts` bằng caller có kiểu, dựng lại danh sách, chi tiết và hộp khoá.

Ticket nâng API Contract `openapi-v0.14.1` → `openapi-v0.22.0` (Q2): `/admin/customers` chỉ có từ bản mới. Blast radius ghi ở plan.

Ngoài phạm vi: lịch sử truy cập (Backend Ticket 36/116), ẩn danh Tài khoản, widget Khách hàng của Dashboard (vẫn pending API), nối API thật cho module `orders` (07-03).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Thay `customers.pending-api.ts` bằng caller có kiểu trong `lib/api/` gọi `GET /admin/customers`, `GET /admin/customers/{id}`, `POST …/disable`, `POST …/enable` | local | Trả DTO theo Contract | `customers.api.ts` + mapper qua ContractClient; xoá pending | `customers/lib/api` | — |
| AC02 | Danh sách: ô tìm theo email hoặc số điện thoại (`q`), lọc theo Trạng thái Tài khoản, phân trang (US-1301 AC1) | local | Tìm, lọc, mới nhất trước | Gửi `q`, `status`, `page`, `limit` từ URL | `CustomerListView` | — |
| AC03 | Chi tiết: họ tên, email, SĐT, trạng thái, ngày tạo, cách đăng nhập, bảng đơn đã gắn (Mã đơn, ngày đặt, trạng thái, Tổng tiền đơn), lý do và thời điểm lần khoá gần nhất (AC2). Bỏ `CustomerAddressList`, `CustomerActivity`; không có form sửa | local | Trả chi tiết; đơn qua `GET /admin/orders?customerId=` | Một trang Detail, không tab | `CustomerDetailView` | — |
| AC04 | Nút "Khoá tài khoản" khi Chờ kích hoạt hoặc Hoạt động: hộp thoại bắt buộc lý do, giải thích bị đăng xuất ngay nhưng vẫn mua như Khách vãng lai (US-1302 AC1–AC4). "Mở khoá" khi Vô hiệu hoá (AC5). Không nút khi Đã ẩn danh (AC6) | local | Đổi trạng thái, thu hồi Phiên, 409 khi sai trạng thái nguồn | Nút theo `status`, hộp lý do, cập nhật chi tiết | `CustomerDetailView` | — |
| AC05 | Quản lý shop và Admin đều dùng được (theo `permissions`) | local | Cấp `ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW/MANAGE` cho cả hai Vai trò | Route theo VIEW, nút theo MANAGE | routes, view | — |
| AC06 | Test: lọc và tìm gửi đúng query; hộp khoá không gửi được khi lý do rỗng; nút đổi theo trạng thái | local | — | Component spec + E2E route-mock | spec files | — |

To code: AC01–AC06. Traceability: AC03 → CMS-CUS-01.a; AC02, AC04, AC05 → đề xuất CMS-CUS-02.a–c (Q9).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /admin/customers` | mới với CMS | Query `page`, `limit` (≤ 100), `q` (≤ 100), `status` (`UserStatus`); trả `{ data: CustomerSummaryResponseDto[], meta }` | AC02 |
| `GET /admin/customers/{id}` | mới | `CustomerDetailResponseDto`: summary + `hasPassword`, `googleLinked`, `lastDisablement { reason, disabledAt, disabledBy{id,email} } \| null`. Không có đơn | AC03 |
| `POST /admin/customers/{id}/disable` | mới | Body `{ reason }` bắt buộc, ≤ 500; trả chi tiết | AC04 |
| `POST /admin/customers/{id}/enable` | mới | Không body; trả chi tiết | AC04 |
| `GET /admin/orders` | mới với CMS | `customerId`, `page`, `limit`; trả `AdminOrderSummaryDto { id, orderNumber, placedAt, status, total, … }` | AC03 |

New errors to handle: `404` chi tiết → `ErrorState`; `409` disable/enable (trạng thái đã đổi) → toast thao tác, làm mới chi tiết; `400` lý do không hợp lệ → client đã chặn, nếu xảy ra hiện dưới field lý do; `403` → toast mặc định.

## 4. Screens / modules

**Danh sách:** PageHeader → thanh lọc (tìm `q`, chọn Trạng thái: Tất cả / Chờ kích hoạt / Hoạt động / Vô hiệu hoá) → bảng (họ tên hoặc email làm link, email, SĐT, trạng thái badge, ngày tạo) → phân trang. Loading/empty/error như DataTable.

**Chi tiết:** header (quay lại, họ tên hoặc email, badge trạng thái, một nút Khoá/Mở khoá khi có MANAGE) → `lg:grid-cols-[1fr_22rem]`: trái là bảng đơn (khi có `OPERATIONS_ORDER_VIEW`, phân trang, loading/empty/error riêng); phải là thông tin (email, SĐT, ngày tạo, cách đăng nhập) và lần khoá gần nhất (lý do, thời điểm, người khoá) nếu có.

**Hộp khoá:** `UModal`, mô tả hệ quả, `UTextarea` lý do có label, bộ đếm 500, nút xác nhận `error` bị chặn khi lý do trống sau khi trim. Mở khoá dùng `useConfirm`.

Module `orders`: thêm `orders.api.ts` (chỉ list) và query public `useCustomerOrdersQuery` (ADR 0005); không đổi màn hình của `orders`.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | all | Blocker be-demo#101 | chờ / làm | làm | Đã done bên Backend (PR #285) | user, 2026-12-22 | no |
| Q2 | AC01 | `/admin/customers` chỉ có từ `openapi-v0.22.0` | nâng trong ticket / ticket riêng | nâng trong ticket | Nâng lên v0.22.0, sửa typecheck module khác cùng PR | user, 2026-12-22 | no |
| Q3 | AC04 | Ghi lên Backend local để kiểm | ghi / không | ghi | Đăng ký Khách hàng thử `t16-…@example.test`, khoá/mở khoá nó; chỉ localhost:8080 | user, 2026-12-22 | no |
| Q4 | AC03 | Chi tiết không trả đơn (Contract), tài liệu module nói có | Contract / tài liệu | Contract | Đơn lấy từ `GET /admin/orders?customerId=`, caller ở module `orders` | default: API contract over doc; ADR 0005 | no |
| Q5 | AC04 | `UserStatus` không có "Đã ẩn danh" | — | Khoá khi PENDING/ACTIVE, Mở khi DISABLED, giá trị khác không nút | như khuyến nghị | default: owner's output (Contract v0.22.0) | no |
| Q6 | AC05 | Quyền route và nút | PendingPermission / quyền thật | Route `…CUSTOMER_ACCOUNT_VIEW`, nút `…_MANAGE`; giữ `customer:read` cho widget Dashboard | như khuyến nghị | default: http-session.md (Permission) | no |
| Q7 | AC02 | Sắp xếp, cột chi tiêu/số đơn không có ở API | giữ / bỏ | Bỏ: Backend luôn mới nhất trước | bỏ | default: API contract | no |
| Q8 | AC03 | Mã đơn có link tới chi tiết đơn? | link / chữ | Chữ: route đơn còn `order:read` (pending) | chữ | default: AC wording | no |
| Q9 | AC02, AC04–AC06 | Traceability chưa có tiêu chí | thêm CMS-CUS-02.a–c / không | Thêm 3 dòng `Not assessed` | Thêm CMS-CUS-02.a–c vào traceability.md, PARTIAL kèm bằng chứng route-mock | người dùng, qua main session 2026-12-22 | no |
| Q10 | AC01 | Contract mới: `weightGrams`, `ImageResponseDto.colorId` nullable | nới kiểu model / đổi hành vi | Nới kiểu, giữ hành vi | nới kiểu | default: narrowest fix | no |
| Q11 | AC04 | Mailpit tắt: không kích hoạt được Khách hàng thử | chờ / kiểm phần còn lại | Kiểm khoá/mở với Tài khoản Chờ kích hoạt; đăng nhập storefront sau khi khoá chờ Mailpit | continue | default: blocker rule | no |
| Q12 | AC04 | Nút Khoá khi lý do trống | disabled / chặn lúc bấm | Giữ nút bật, lý do trống chặn lúc submit với lỗi tại chỗ | Chặn lúc bấm | người dùng, qua main session 2026-12-22 | no |

New glossary terms: none (Khách hàng, Trạng thái Tài khoản, Khách vãng lai do Backend định nghĩa).
