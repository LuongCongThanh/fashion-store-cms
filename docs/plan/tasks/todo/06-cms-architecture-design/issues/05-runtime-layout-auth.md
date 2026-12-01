# Chuyển runtime, layout, session và auth

Type: task
Status: superseded
Blocked by: 04c

## Mục tiêu và owner

app/runtime/providers/router, layouts, integrations/backend/session, modules/auth và auth endpoints/queries.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Giữ production/test chung factory. Tách auth endpoint/request từ Vue Query/workflow; auth user/permissions khác token session. Move QueryClient factory app/providers; truyền dependency tránh import ngược app.

## Bàn giao typing sang issue 06

Đối chiếu/cập nhật [checklist operation](../api-contract-checklist.md) cho mọi auth/session endpoint, bao gồm callRefresh trong runtime. Nếu giữ typing cũ ở slice path/runtime này, ghi legacy-untyped sau khi xác nhận contract và bàn giao trực tiếp cho issue 06; không xem auth/session đã đạt Q18 hoặc bỏ sót vì không nằm trong feature API.

## Tiêu chí hoàn tất

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển trong slice.

Auth guards/session/HttpClient/runtime tests, auth/layout E2E và build pass; concurrent 401 một refresh; mạng/5xx không logout oan; logout clear token/cache; URL/redirect/permissions giữ nguyên.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — triage và tách thành 05a–05d

Người dùng đồng ý tách (01/12/2026) vì một PR cho cả issue vượt xa ~400 dòng: riêng việc chuyển `useAuth` sửa 21 consumer. Thay bằng [05a runtime/providers/QueryClient](05a-runtime-providers.md), [05b session](05b-session.md), [05c auth](05c-auth-module.md), [05d layouts/router](05d-layouts-router.md), làm tuần tự theo `Blocked by` vì cả bốn cùng sửa `app/runtime.ts` hoặc import của router.

Câu hỏi triage đã chốt:

- **Blocker:** 04c (`done`, PR #101). 04d độc lập với 05, không chặn và không bị chặn.
- **Vị trí Session:** `src/integrations/backend/session/` (theo inventory). Session và QueryClient không import nhau: runtime truyền phụ thuộc qua tham số (factory QueryClient nhận callback, Session nhận `clearCache`); không file nào ngoài `app/` import `app/`.
- **Typing:** 05 chỉ chuyển chỗ; các dòng auth/session trong [checklist](../api-contract-checklist.md) ghi `legacy-untyped` (05c) và issue 06 typed chúng.
- **Test bắt buộc:** concurrent 401 chỉ một refresh, mạng/5xx không đăng xuất, logout xoá token và cache; thêm ca còn thiếu (05b).
- **Gate:** mục 2–3 của [gate chung](../spec.md#gate-chung-cho-slice) áp dụng cho từng issue con.
