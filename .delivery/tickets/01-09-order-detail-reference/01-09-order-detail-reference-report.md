# 01-09-order-detail-reference: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-09-order-detail-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/09-order-detail-reference.md) — 09 — Phase 4.3: Order detail làm reference cho archetype Detail |
| Code | `feature/01-09-order-detail-reference` — commits: `git log --oneline --grep "01-09-order-detail-reference"` |
| Date | 2026-12-17 |
| Mode | full (slice S1) |
| Results | unit 16/16 · e2e 4/4 · real API 0/0 (AC02 blocked) |

## 1. Summary

AC01 (header: link quay lại, mã, badge), AC03 (tiến trình `aria-current=step`), AC04 (hai cột, sidebar dính), AC05 (`tabular-nums`, căn phải, SKU mono) và AC06 PASS bằng test component và E2E route-mock. AC02 bị chặn: API Contract v0.14.1 chưa có endpoint admin cho Order (chuyển trạng thái, huỷ, `allowedActions`); header chừa slot ẩn. Review r1 sửa bảng (D1, D2) và thanh tiến trình theo DESIGN.md.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Header: link quay lại, mã, badge, chỗ cho một nút hành động | `src/modules/orders/OrderDetailView.spec.ts`, TC-ODR-001 | route-mock `/orders/o1` | ✅ | `.delivery/evidence/01-09-order-detail-reference/e2e/AC01/tc-odr-001/` |
| AC02 | Một nút hành động tiếp theo; Huỷ trong menu, có xác nhận | — | — | ⏸ blocked: contract chưa có endpoint (recheck 2026-12-17 vẫn không có `/admin/orders`) | Request: mục 3, [gap G1–G3](01-09-order-detail-reference-gap.md) |
| AC03 | Thanh tiến trình trạng thái `aria-current=step` | `src/modules/orders/lib/components/OrderProgress.spec.ts`, TC-ODR-002 | PACKING, CANCELLED | ✅ | `.delivery/evidence/01-09-order-detail-reference/e2e/AC03, AC06/tc-odr-002/` |
| AC04 | `lg:grid-cols-[1fr_22rem]`, sidebar dính | `src/modules/orders/OrderDetailView.spec.ts`, TC-ODR-003 | 30 dòng sản phẩm | ✅ | `.delivery/evidence/01-09-order-detail-reference/e2e/AC04/tc-odr-003/` |
| AC05 | `OrderItems` `tabular-nums`, căn phải, SKU mono | `src/modules/orders/lib/components/OrderItems.spec.ts`, TC-ODR-004 | route-mock | ✅ (D1, D2 sửa ở review r1) | `.delivery/evidence/01-09-order-detail-reference/e2e/AC05/tc-odr-004/` |
| AC06 | Test OrderDetailView: bước hiện tại (nút / huỷ theo AC02) | `src/modules/orders/OrderDetailView.spec.ts`, TC-ODR-002 | route-mock | ✅ phần bước hiện tại; phần nút / huỷ theo AC02 | `.delivery/evidence/01-09-order-detail-reference/e2e/AC03, AC06/tc-odr-002/` |

Evidence index: `.delivery/evidence/01-09-order-detail-reference/INDEX.md`. Look first: `.playwright-mcp/bc-01-09/r1-packing-375.png` (thanh tiến trình và bảng ở 375 px), rồi `e2e/AC05/tc-odr-004/`.

### Checks (verify)

| Command | Result |
| --- | --- |
| `dt slice-gate --label final --trace-no-real` | GATE GREEN: lint, typecheck, tests 158/158, e2e 4/4, i18n, docs, agents, git-policy, build, scope, ac-trace |
| `dt slice-gate --label verify --trace` | GATE GREEN |
| `dt slice-gate --label review-r1 --trace` | GATE GREEN, cùng các bước; tests 160/160, e2e 4/4 |
| format:check | pass |
| `npm test` (toàn bộ) | 537/537, 64 file |
| `npx playwright test` (toàn bộ) | 19/19 |
| Contract diff | không chạy: ticket không đổi API Contract |

Change group: `code` (tính trên working tree; chưa có commit).

### Browser check

App route-mock (spec Q6), Vite riêng cổng 4174. Verify: 16 tổ hợp PACKING / CANCELLED × vi / en × sáng / tối × 375 / 1280 px, đạt: link quay lại (`href=/orders`), `h1` ORD-001 + hai badge, đúng một `aria-current=step`, alert `role=status` cho CANCELLED, `aside` dính sau khi cuộn, 375 px một cột không cuộn ngang, SKU mono, tiền phải `tabular-nums`, focus đầu nội dung là link quay lại, không lỗi console / key thô. Review r1 (PACKING 375 / 1280, `.playwright-mcp/bc-01-09/r1-packing-*.png`, gitignored): 7 thanh bằng nhau (39 / 124 px), 4 `bg-primary` + 3 `bg-accented`, nhãn xuống dòng không tràn; `th` Tên/SKU trái, ô `px-3`, chữ SL cách giá 24 px, 375 px SKU mono dưới tên, bảng và trang không cuộn ngang.

## 3. External requests

**[01-09-order-detail-reference / AC02] API Contract v0.14.1 chưa có endpoint admin cho Order nên CMS không hiện được nút hành động tiếp theo và Huỷ.** Trạng thái: waiting (gửi 2026-12-17).

- **AC:** AC02 — "một nút hành động tiếp theo; Huỷ để trong menu, có xác nhận".
- **What fails or is missing:** không có endpoint chi tiết / chuyển trạng thái / huỷ Order cho admin, không có `allowedActions`.
  - Request: không gọi được (contract không có path); recheck `grep -q /admin/orders src/shared/api/generated/api.generated.ts` → exit 1, 2026-12-17.
  - Tried: contract v0.14.1 chỉ có `POST /api/v1/checkout/orders/COD` và enum `OrderStatus`.
- **Impact:** AC02, CMS-ORD-01, CMS-ORD-02 không test được; AC01, AC03–AC06 không bị ảnh hưởng.
- **Needed:** Backend trả lời [gap G1–G3](01-09-order-detail-reference-gap.md): endpoint admin Order (Tier 1), `allowedActions` trong response chi tiết, `reason` bắt buộc khi huỷ.
- **We will then:** cập nhật contract (`npm run gen:api`), làm nút / menu Huỷ theo `allowedActions`, thêm test và chạy lại `npx playwright test e2e/OrderDetail.spec.ts`.

## 4. Code review

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| D1 | hard | `OrderItems.vue:16-37` | Ô không padding; 375 px SL dính giá | DESIGN Spacing, Ưu tiên cột `sm` | fixed: `px-3 py-1.5`, khung cuộn ngang, dưới `sm` SKU dưới tên; TC-ODR-004 đo |
| D2 | hard | `OrderItems.vue:19-20` | `th` Tên/SKU căn giữa | DESIGN Bảng nghiệp vụ | fixed: `scope="col"` `text-left`, `thead bg-elevated text-xs text-muted`; unit + E2E |
| S#1 | hard | `OrderProgress.vue:38-66` | Bước không bằng nhau, không thanh | DESIGN Thanh tiến trình | fixed: `auto-cols-fr`, thanh `bg-primary` / `bg-accented`; unit |
| S#2 | hard | `OrderProgress.vue:57` | Nhãn bước sau `text-dimmed` | Bề mặt/chữ | fixed: `text-muted`; hiện tại `text-highlighted` |
| S#4 | judgement | `OrderItems.vue:20` | Header SKU chuỗi cứng | localization.md | fixed: `products.sku` |
| S#6 | smell | `OrderProgress.vue:15` | `STEPS` chép `ORDER_STATUSES` | Duplicated Code | fixed: lọc trừ trạng thái kết thúc |
| S#12 | judgement | `strategy.md:3` | Ghi mọi dòng `Not assessed` | cập nhật tài liệu cùng thay đổi | fixed; plan mục 1 |
| S#3 | judgement | `OrderProgress.vue` | Icon `text-success` | màu chữ | reported: icon đã bỏ |
| S#5 | smell | `OrderProgress.vue:12` | `TERMINAL` lặp màu `OrderStatusBadge` | Duplicated Code | reported: gộp khi rollout Detail |
| S#7, S#8 | smell | `OrderDetailView.vue:44-50` | Slot `actions` rỗng; `-mt-4` | Speculative Generality, coupling | reported: giữ chỗ AC02; giữ theo chỉ đạo |
| S#9 | smell | `e2e/OrderDetail.spec.ts:43-58` | Chép `/me` của `MockApi.ts` | Duplicated Code | reported: spec Q6 |
| S#10, S#11 | judgement | các spec orders | Assert class Tailwind; `orderDto()` chưa kiểu | runtime.md, strategy.md | reported: hành vi có E2E; pending-api |
| O1 | pre-existing | topbar / layout | Breadcrumb lặp, hai `h1`, không `main` | a11y | reported: ticket khác |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| Spec#1 | possibly wrong | `traceability.md:41` | CMS-UI-04 PASS, Q4 ghi Not assessed | Q4 | fixed (doc): Q4 ghi lý do lên PASS |
| Spec#2 | missing | `traceability.md:18-19` | CMS-ORD-01/02 chưa ghi BLOCKED | spec dòng 31 | reported: cột Test chỉ `Not assessed` / `PASS`; BLOCKED ở mục 3 |
| Spec#3 | out of scope | `OrderSummary.vue:12-15` | Lưới, `dt text-muted` | AC05 | reported: lưới cần cho căn phải |
| Spec#4 | possibly wrong | `OrderDetailView.vue:32` | `to="/orders"` cứng | AC01 | fixed: route `orders.list`; `renderFeature` thêm `routes?` |
| Spec#5 | possibly wrong | `OrderDetailView.vue:48` | Badge dưới title | AC01 | reported: `PageHeader` không có slot cạnh title |
| Spec AC05 | missing test | `OrderSummary.vue` | Chưa test `tabular-nums` tổng tiền | AC05 | fixed: unit + TC-ODR-004 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `OrderDetailView.spec.ts#shows a header with a back link…`, TC-ODR-001 | yes | Link dùng route đặt tên; bấm link tới `/orders` |
| AC02 | — | blocked | Mục 3, gap G1–G3 |
| AC03 | `OrderProgress.spec.ts` (6 case), `OrderDetailView.spec.ts`, TC-ODR-002 | yes | Luồng chính, thanh, trạng thái kết thúc |
| AC04 | TC-ODR-003, `OrderDetailView.spec.ts#puts customer…` | yes | Hành vi do E2E chứng minh; unit chỉ cấu trúc |
| AC05 | `OrderItems.spec.ts` (3 case), `OrderDetailView.spec.ts`, TC-ODR-004 | yes | Computed style: mono, căn, `tabular-nums`, 375 px |
| AC06 | `OrderDetailView.spec.ts`, TC-ODR-002 | yes (phần bước hiện tại) | Phần nút / huỷ theo AC02 |

### 4.4 Scope

`check-scope` ok (planned 10, shared 3). Shared: `vi.json`, `en.json` (thêm key), `traceability.md` (CMS-UI-04 PASS). Thêm ở review r1 (plan mục 1): `strategy.md` (dòng 3), `renderFeature.ts` (tuỳ chọn `routes?`; 29 lời gọi cũ không đổi).

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-17 | G2: giữ SKU dưới tên ở dưới `sm` | `OrderItems.vue` | TC-ODR-004 |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| O1 | Breadcrumb topbar lặp, hai `h1`, không có `main`: có từ trước | low | ticket khác |
| O2 | Thanh `bg-primary` (đỏ hồng, gần màu lỗi) theo DESIGN.md: xem lại khi rollout Detail | low | design |
| B1 | AC02 blocked (mục 3); CMS-ORD-01/02 `Not assessed` | — | Backend |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | — | Không gọi môi trường dùng chung | — |

## 7. Re-run

```bash
K=.delivery/01-09-order-detail-reference
npx vitest run src/modules/orders/OrderDetailView.spec.ts src/modules/orders/lib/components/ --reporter=default --reporter=json --outputFile.json=$K/logs/unit.json
PLAYWRIGHT_JSON_OUTPUT_NAME=$K/logs/e2e.json npx playwright test --reporter=list,json e2e/OrderDetail.spec.ts
dt collect-evidence --key 01-09-order-detail-reference --results $K/logs/e2e.json --results $K/logs/unit.json
```
