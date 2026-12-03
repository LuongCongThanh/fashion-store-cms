# Module chưa có Contract: `pending-api` vào `lib/api/`

Type: task
Status: ready-for-agent
Blocked by: 03

## Mục tiêu

Mọi code gọi Backend của module nằm ở `lib/api/` ([ticket 03 của map](../../../../../archive/initiatives/integrations-layout/issues/03-module-api-shape.md)).

## Công việc

- `git mv modules/<m>/lib/<m>.pending-api.ts modules/<m>/lib/api/` cho `orders`, `inventory`, `customers`, `settings`, `dashboard`; giữ hậu tố `.pending-api`.
- `MODULE_PUBLIC`: `orders/lib/orders.pending-api` → `orders/lib/api/orders.pending-api`.
- Luật ESLint `pending-api` (được dùng `httpClient`, component không import) đổi glob sang `lib/api/*.pending-api.ts`.
- Docs: `docs/conventions/feature-structure.md` (khung module), ADR 0004 dòng nói `pending-api` nằm ở `lib/` và sẽ "thay bằng endpoint trong `integrations/backend`".

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). Route vẫn giữ `PendingPermission`; 10 dòng `blocked-no-contract` của checklist trỏ đường mới.
