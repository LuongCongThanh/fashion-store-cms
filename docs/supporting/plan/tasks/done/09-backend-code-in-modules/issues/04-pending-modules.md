# Module chưa có Contract: `pending-api` vào `lib/api/`

Type: task
Status: done
PR: #166
Blocked by: 03

## Mục tiêu

Mọi code gọi Backend của module nằm ở `lib/api/` ([ticket 03 của map](../../../../../archive/initiatives/integrations-layout/issues/03-module-api-shape.md)).

## Công việc

- `git mv modules/<m>/lib/<m>.pending-api.ts modules/<m>/lib/api/` cho `orders`, `inventory`, `customers`, `settings`, `dashboard`; giữ hậu tố `.pending-api`.
- `MODULE_PUBLIC`: `orders/lib/orders.pending-api` → `orders/lib/api/orders.pending-api`.
- Luật ESLint `pending-api` (được dùng `httpClient`, component không import) đổi glob sang `lib/api/*.pending-api.ts`.
- Docs: `docs/canonical/conventions/module-structure.md` (khung module), ADR 0004 dòng nói `pending-api` nằm ở `lib/` và sẽ "thay bằng endpoint trong `integrations/backend`".

## Tiêu chí hoàn tất

Gate chung của [spec](../spec.md). Route vẫn giữ `PendingPermission`; 10 dòng `blocked-no-contract` của checklist trỏ đường mới.

## Comments

### 04/12/2026 — report

- **Chuyển** (`git mv`): `modules/<m>/lib/<m>.pending-api.ts` → `modules/<m>/lib/api/` cho `orders`, `inventory`, `customers`, `settings`, `dashboard`; giữ hậu tố `.pending-api`. Import đổi theo.
- **ESLint:**
  - `MODULE_PUBLIC` của `orders` đổi thành `lib/api/orders.pending-api`;
  - dòng `pending-api` đổi glob sang `lib/api/*.pending-api.ts` và đứng sau dòng `lib/api (DTO ok)`, nên vẫn không dùng được Generated API và chỉ được `client/httpClient`;
  - `moduleTypeOnly` bỏ qua entry `.pending-api`: file này export Vue Query hook, nên `customers` gọi `useOrdersQuery` như một query public (theo [ticket 02 của map](../../../../../archive/initiatives/integrations-layout/issues/02-shared-endpoint-owners.md));
  - spec: đổi đường dẫn, thêm 1 ca (`pending-api` không dùng `contractClient`).
- **Docs:**
  - ADR 0004 (vị trí `pending-api` và thứ thay nó khi có Contract);
  - `module-boundaries.md`, `module-structure.md` (khung, từng module), `architecture/README.md`, `data-flow.md`;
  - checklist: 10 dòng `blocked-no-contract` trỏ đường mới.
- **Coverage API:** 56 `typed`, 10 `blocked-no-contract`, 1 `external`; route vẫn giữ `PendingPermission`.
- **Lệnh:** `npm run lint`, `typecheck`, `test` (462 pass), `knip`, `build`, `docs:check`, `npx prettier --check .`, `git diff --check`, `npm run test:e2e` (6 pass): đạt.

