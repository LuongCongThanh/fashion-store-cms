# 07 — Tier 1: what the CMS needs from the API contract

Status: resolved
Spec: `docs/supporting/archive/initiatives/api-restructure/map.md` Tier 1 (C8, C13, C14, C17). Input for the be-demo Tier 1 grill; it lists data and actions the CMS screens need, not the API design.

Sources: `be-demo/docs/business/03-user-stories.md` (US-601, US-602, US-604, US-701, US-702, US-1002), `05-order-lifecycle.md`, `02-actors-permissions.md`.

## inventory (US-701, US-702)

- List per Variant (SKU, Product name, size, color) with: Tồn kho, Giữ hàng, Hàng chờ xuất, Số lượng bán được (Hàng trên kệ is derivable).
- Filters: search SKU / Product name; Số lượng bán được below a threshold the Staff types (default 5, not a setting).
- Nhập kho: quantity per Variant.
- Điều chỉnh tăng/giảm with a required reason from a fixed list; a decrease above Số lượng bán được returns an error carrying the maximum allowed (BR-INV-11) so the form can show it.
- Sổ biến động (InventoryMovement): per row time, Variant, type (nhập / điều chỉnh / giữ / xuất…), signed quantity, reason, reference (Order code when any), actor; filters by Variant, type, date range; paginated.

## orders (US-601, US-602, US-604)

- List filters: status (9 business codes), payment method, date range, search by Order code or phone. The current CMS filters `paymentStatus`, `customerId`, amount range and sort by total are dropped unless the API offers them.
- List row: Order code, placed at, Buyer name + phone, total, status, payment method.
- Detail: Order lines with price snapshot and Voucher allocation (ADR 0012), subtotal / discount / shipping fee / total, Buyer + delivery address, payment method, status history (from → to, time, actor, reason).
- `allowedActions[]` on the admin Order response for the current status and the caller's permissions (C8). Tier 1 actions: confirm (T6), start packing (T8), cancel (T7/T9, reason required). Bulk confirm (US-602 AC2) as one request or one per Order — API decides.
- No Cờ cần xử lý in Tier 1 (C15): every flag type comes from GHN or payment gateways.

## settings (US-1002)

- Admin only: Phí ship dự phòng, ngưỡng miễn phí ship, hạn mức COD; each change recorded in history. The re-plan's flat shipping fee for Tier 1 lives here.
- Store name, description, contact email, phone, address are static Frontend content at MVP (US-1002 AC2): the current CMS "Thông tin cửa hàng" form has no API and is deleted when settings is rewired.

## Permissions

- New `OPERATIONS_*` values for: order view, order manage (actions), inventory view, inventory manage (receipt, adjustment); `ADMINISTRATION_*` for settings. Staff and Admin both get order and inventory permissions (02-actors-permissions); settings is Admin only.

## Acceptance criteria

- be-demo Tier 1 grill has read this file; answers are recorded back here under `## Comments`.

## Comments

2026-12-02: answered by the workspace decision `docs/supporting/plan/initiatives/phase-0-decisions/issues/03-tier1-gaps.md` (grilling with the project owner), recorded in be-demo PR #212. Every need goes into an existing Backend Ticket; nothing is dropped except settings.

- **Nhập kho** is not its own action: it is the reason `RECEIPT` of an Điều chỉnh tồn kho (`POST /admin/inventory/{variantId}/adjust`, `delta > 0`). be-demo#65.
- **Reason list** is fixed: `RECEIPT`, `DAMAGED`, `SAMPLE`, `COUNT_CORRECTION`, `OTHER` (a note is required). be-demo#65.
- **Decrease above Số lượng bán được** still returns a plain 409; the error does not carry the maximum. The form reads `maximumDecrease` from `GET /admin/inventory/{variantId}` before submitting. be-demo#65.
- **Fields:** Tồn kho is `stockQuantity` (not `onShelfQuantity`). Sổ biến động rows carry `type`, the Order code and `actorName`. be-demo#65.
- **Orders:** list columns and detail fields as listed above (price snapshot, Voucher allocation per line, Buyer and address, status history, `allowedActions[]`); bulk confirm is one request that returns a result per Order. be-demo#53.
- **Permissions:** `OPERATIONS_ORDER_VIEW/MANAGE`, `OPERATIONS_INVENTORY_VIEW/MANAGE`, `ADMINISTRATION_SETTINGS_VIEW/MANAGE`. Staff gets the Order and inventory ones by default.
- **Settings** leave Tier 1: they stay in Phase 4 with be-demo#36 (read/update endpoints and change history), together with the CMS Settings screen (cms#06/14).
