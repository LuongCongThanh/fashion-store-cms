# 01-10-product-editor-reference: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-10-product-editor-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/10-product-editor-reference.md) — Product editor làm reference cho archetype Form |
| Code | `feature/01-10-product-editor-reference` — commits: `git log --oneline --grep "01-10"` |
| Date | 2026-12-17 |
| Mode | full (slices S1, S2, S3) |
| Results | unit xanh (gate review-r1) · e2e 10/10 · real API 0/0 (không cần) |

## 1. Summary

AC01–AC06 đều PASS bằng unit/component test và E2E route-mock. Trang sửa Product đồng bộ tab với `?tab=`. Form thông tin (tạo và sửa) có validation summary, focus vào lỗi đầu tiên (kể cả lỗi 422 trả về sau), action bar dính trong viewport ở 375px và 1280px, help text qua `UFormField`. `DESIGN.md` có archetype Form. Không cần test real API vì mọi AC là UI local. Browser check trên Backend local (2026-12-17, Admin, Playwright MCP): `?tab=images` mở đúng tab, phím mũi tên/Home đổi tab và URL; xoá Tên rồi Lưu → summary hiện, focus ô Tên, lỗi gắn `aria-describedby`; action bar trong viewport ở 375px và 1280px; vi/en, light/dark; list Product và cây Danh mục hiển thị đúng. Phát hiện: thanh tab lộ scrollbar dọc (xử lý ở review).

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Section navigation cho form dài | `src/modules/products/ProductEditView.spec.ts`, TC-PEF-001, TC-PEF-002 | mock | ✅ | `.delivery/evidence/01-10-product-editor-reference/e2e/AC01/` |
| AC02 | Validation summary, focus lỗi đầu tiên | `src/modules/products/ProductCreateView.spec.ts`, `src/shared/form/focusFirstError.spec.ts`, TC-PEF-003 | mock | ✅ | `.delivery/evidence/01-10-product-editor-reference/e2e/AC02, AC04, AC06/` |
| AC03 | Action bar dính | `src/modules/products/ProductCreateView.spec.ts`, TC-PEF-004 (375px, 1280px) | mock | ✅ | `.delivery/evidence/01-10-product-editor-reference/e2e/AC03/` |
| AC04 | Label/help/error theo DESIGN.md | `src/modules/products/ProductCreateView.spec.ts`, TC-PEF-003 | mock | ✅ | `.delivery/evidence/01-10-product-editor-reference/e2e/AC02, AC04, AC06/` |
| AC05 | Archetype Form trong DESIGN.md | `step:script:docs:check` | — | ✅ | `.delivery/evidence/01-10-product-editor-reference/logs/` |
| AC06 | Spec form: summary focus lỗi đầu | `src/modules/products/ProductCreateView.spec.ts`, TC-PEF-003 | mock | ✅ | `.delivery/evidence/01-10-product-editor-reference/e2e/AC02, AC04, AC06/` |

Evidence index: `.delivery/evidence/01-10-product-editor-reference/INDEX.md`. Look first: `src/modules/products/ProductCreateView.spec.ts` và TC-PEF-003 (summary + focus), TC-PEF-004 (action bar ở 375px).

## 3. External requests

Không có.

## 4. Code review

### 4.1 Standards

Code review: Standards 10 phát hiện + 5 smell; 6 đã sửa ở vòng 1, phần còn lại report hoặc chờ G2.

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | cứng | `ProductEditView.vue:109`, `ProductFilters.vue:42` | Tablist lộ scrollbar dọc (41 > 40px) | DESIGN.md: không vỡ ở 375px | fixed (`overflow-y-hidden`, TC-PEF-001 có regression) |
| S2 | cứng | `CategoryForm.vue:39`, `ProductInfoForm.vue:80` | `space-y-5`, `gap-5` | DESIGN.md Spacing: không dùng `space-y-5`, khối `gap-4` | fixed |
| S3 | cứng | `vi.json`/`en.json` | Key `form.errorSummary.*` không theo `module.scope.key` | naming.md, localization.md | fixed → `common.errorSummary` |
| S4 | cứng | `traceability.md:73` | CMS-FORM-02.a gộp hai hành vi | traceability: không gộp criterion | fixed → 02.a, 02.b |
| S5 | doc | `DESIGN.md` Form | Mâu thuẫn với panel Danh mục | DESIGN.md Layout | fixed (form ngắn được dùng `USlideover`) |
| S6 | cứng | `ProductFilters.vue:37` | Tab đổi URL dùng `UTabs`, chưa có số đếm | DESIGN.md Tab bộ lọc | follow-up (user, G2 2026-12-17) |
| S7 | cứng | `vi.json:274` | Namespace `catalog.*` không là module | naming.md | follow-up (user, G2 2026-12-17) |
| S8 | cứng | `ProductListView.vue:51`, `CategoryTreeToolbar.vue:13` | size/class lặp ở chỗ dùng | ui-components.md | follow-up (user, G2 2026-12-17) |
| S9 | cứng | `ProductTable.vue:63`, `CategoryTree.vue:157` | `text-[13px]` ngoài thang | DESIGN.md Typography | follow-up (user, G2 2026-12-17) |
| S10 | cứng | `ProductListView.vue:40`, `CategoryListView.vue:31` | `[&_h1]` chọc vào `PageHeader`; lề âm lặp | DESIGN.md Page header | follow-up (user, G2 2026-12-17) |
| S11 | smell | `FormErrorSummary.vue` | Shared nhưng mới 1 nơi dùng | project-structure.md ≥ 2 nơi | reported (G1 duyệt shared) |
| S12 | smell | `useProductCreate.ts:43`, `useProductEditor.ts:69`; tab id rải 3 file; `findFieldControl` export thừa; state summary trong form | Duplicated / Primitive Obsession / Speculative Generality / Divergent Change | baseline | reported |

### 4.2 Spec

Code review: Spec 4 phát hiện; 2 đã sửa, 2 report.

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `ProductVariants.vue:109`, `ProductSalePrices.vue:196` | Lỗi tự viết `text-error`, không qua `UFormField` | AC04 "… biến thể, giá KM" | fixed (+ 2 spec mới) |
| P2 | possibly wrong | `ProductInfoForm.vue:52` | Lỗi 422 ngoài field (vd `slug`) không được focus | AC02 "focus vào lỗi đầu tiên" | fixed (focus summary, test 422 `slug`) |
| P3 | missing | `e2e/ProductEditor.spec.ts:102` | TC-PEF-004 chỉ kiểm đầu form, chưa kiểm giữa form/trang tạo | AC03 | reported |
| P4 | possibly wrong | `ProductEditView.vue:40` | `?tab=sale` không quyền: hiện info nhưng URL giữ `sale` | AC01 | reported |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `ProductEditView.spec.ts` (6), TC-PEF-001, TC-PEF-002 | có | P4 chưa test |
| AC02 | `ProductCreateView.spec.ts`, `focusFirstError.spec.ts`, TC-PEF-003 | có | nhánh lỗi ngoài field đã có test |
| AC03 | TC-PEF-004 (375, 1280) | một phần | P3; unit chỉ kiểm nút nằm trong footer |
| AC04 | `ProductCreateView.spec.ts`, `ProductVariants.spec.ts`, `ProductSalePrices.spec.ts`, TC-PEF-003 | có | |
| AC05 | `docs:check` | có | |
| AC06 | `ProductCreateView.spec.ts` | có | |

### 4.4 Scope

`check-scope`: OK (planned 8, requested 22, shared 6). Shared mới: `FormErrorSummary.vue`, `focusFirstError.ts`; i18n chỉ thêm key, `products.weightHint` đổi thành `products.weightHelp` (không còn chỗ dùng key cũ). Ngoài plan ban đầu: `useProductCreate.ts`, `useProductEditor.ts` (`setErrors({})` của vee-validate không xoá lỗi cũ, summary không ẩn) và một dòng `navigation.md`; plan đã cập nhật.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-17 | Mang mọi thay đổi chưa commit trên `docs/testing-strategy` vào PR này: list Product (vùng issue 07), cây và panel Danh mục (vùng issue 11), `docs/canonical/*`, `DESIGN.md`, i18n, `e2e/UiAudit.spec.ts`; nhánh tạo từ HEAD `b52f55e` nên PR có cả `d771153` | 22 file trong `state.userRequested` | `ProductListView.spec.ts`, `CategoryListView.spec.ts`, `e2e/UiAudit.spec.ts` xanh; issue 07, 11 giữ status (Q8) |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Console E2E có cảnh báo Vue "inject() can only be used inside setup()"; test không fail, chưa xác định có từ trước hay không | low | dev |
| 3 | Breadcrumb trang sửa Product hiện "Products > Products" thay vì tên Product; layout không đổi trong ticket này (có từ trước) | low | dev |
| 2 | PR trộn việc của issue 07, 11 và tài liệu `docs/testing-strategy` (user chọn), review sẽ lớn | medium | user |

## 6. Data left on shared environments

Không có.

## 7. Re-run

```bash
npx vitest run src/modules/products/ProductCreateView.spec.ts src/modules/products/ProductEditView.spec.ts src/shared/form/focusFirstError.spec.ts src/modules/products/ProductListView.spec.ts src/modules/categories/CategoryListView.spec.ts
npx playwright test e2e/ProductEditor.spec.ts e2e/UiAudit.spec.ts
npm run docs:check
```
