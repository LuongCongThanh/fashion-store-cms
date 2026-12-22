<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-07-products: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [17-07-products](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/07-products.md) — products error display migration |
| Code | `feature/17-07-products` — commits: `git log --oneline --grep "17-07-products"` (chưa commit, target `review`) |
| Date | 2026-12-22 |
| Mode | full (slice S1) |
| Results | unit 681/681 (`npm test`) · e2e 9/9 (`e2e/ProductEditor.spec.ts`) · real API 0/1 (không chạy, xem mục 5) |

## 1. Summary

Cả 5 AC đều pass bằng component/unit test và E2E route-mocked. Module products không còn `errorHandling: 'local'`, `try/catch`, `onError`, `apiMessage`, `applyApiErrorToForm` hay kiểm `status`. Lỗi hiển thị riêng được khai trong `meta.errors` của mutation, còn lại toast mặc định. Upload ảnh đọc lỗi theo từng màu qua `useMutationState` (spec Q1). Shared chỉ thêm hàm thuần `apiErrorState`. Test real-API cho AC02 chưa chạy vì G1 chưa duyệt lượt ghi seed.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Tạo, sửa Sản phẩm: mặc định | `ProductCreateView.spec.ts` (422 có `fields` → 1 toast), `ProductEditView.spec.ts` (PATCH 409 → 1 toast), TC-PEF-005 | mock | ✅ | `.delivery/evidence/17-07-products/e2e/AC01, AC05/tc-pef-005/` |
| AC02 | Biến thể: 409 sku / 409 price theo Biến thể; ngừng/bán lại mặc định | `useProductVariants.spec.ts` (4 case), TC-PEF-006 | mock | ✅ | `.delivery/evidence/17-07-products/e2e/AC02/tc-pef-006/` |
| AC03 | Giá khuyến mãi: 409/400 → form; kết thúc/xoá mặc định | `useProductSalePrices.spec.ts` (5 case), TC-PEF-007 | mock | ✅ | `.delivery/evidence/17-07-products/e2e/AC03/tc-pef-007/` |
| AC04 | Upload ảnh: cancelled / rejected / failed; `ApiError` mạng ở service | `useProductImages.spec.ts` (4 case, gồm upload song song), `storageUpload.service.spec.ts` (3 case), TC-PEF-008 | mock | ✅ | `.delivery/evidence/17-07-products/e2e/AC04/tc-pef-008/` |
| AC05 | Bỏ `try/catch`, `onError` trong composable products | các test trên + case thành công (reset draft, toast `salePrices.created`, mở trang sửa) | mock | ✅ | như AC01–AC04 |

Evidence index: `.delivery/evidence/17-07-products/INDEX.md`. Look first: `useProductImages.ts` (đọc lỗi theo màu) và `useProductVariants.ts` (`priceErrors`).

### Verification

Gate summary: `.delivery/17-07-products/logs/gate/verify/summary.md`, `.delivery/17-07-products/verification.json`. Đều xanh: lint, typecheck, test liên quan, e2e, i18n, docs:check, scope, ac-trace, build, format, git-policy:test, `npm test`. Không chạy: real API AC02 (mục 5) và browser check thủ công `en`/dark (E2E chỉ chạy `vi`, sáng; không có key mới). `npm run lint` toàn repo đỏ vì 4 file rác trong `.playwright-mcp/` (gitignored, có từ trước); lint trên file của ticket sạch. Một lần gate đỏ do `cmsRouting.spec.ts` timeout dưới tải song song: chạy riêng 3/3 pass, gate chạy lại xanh.

## 3. External requests

Không có.

## 4. Code review

Mode `main`: hai lượt Standards và Spec trong cùng session (không spawn worker), nên hai lượt dùng chung ngữ cảnh.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| R1 | smell | `src/modules/products/lib/composables/useProductImages.ts:76` | Mutation upload không còn observer bị dọn sau `gcTime` mặc định 5 phút, lỗi cũ của màu đó biến mất | ADR 0006 (lỗi giữ tới lần gửi sau) | reported |
| R2 | info | `.playwright-mcp/*` | `npm run lint` toàn repo đỏ vì file rác ngoài ticket | conventions/tooling | reported |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | possibly wrong | `src/modules/products/lib/composables/useProductVariants.ts:38` | Lỗi giá chỉ giữ cho lần lưu gần nhất; trước đây giữ cho mọi Biến thể lỗi | AC02 "theo từng Biến thể" | reported (spec Q4) |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `ProductCreateView.spec.ts` (`notifier.error` 1 lần, không summary), `ProductEditView.spec.ts` (1 toast, giữ giá trị), TC-PEF-005 (toast DOM, `aria-invalid` không bật) | yes | Hai test 422 cũ đổi theo ADR 0006 (spec Q3) |
| AC02 | `useProductVariants.spec.ts` (text `SKU đã tồn tại`, `priceErrors` chỉ có Biến thể A), TC-PEF-006 (field + `aria-invalid`, Enter) | yes | — |
| AC03 | `useProductSalePrices.spec.ts` (text conflict/rejected, end 409 → 1 toast), TC-PEF-007 (alert `sale-form`) | yes | — |
| AC04 | `useProductImages.spec.ts` (text + `canRetry`), `storageUpload.service.spec.ts` (`isCancel`, `NETWORK_ERROR`), TC-PEF-008 | yes | — |
| AC05 | case thành công ở cả ba composable spec + `ProductCreateView.spec.ts` (route `/products/p-9/edit`) | yes | — |

### 4.4 Scope

`check-scope`: OK (19 planned, 3 shared). Shared: `src/shared/composables/useApiErrors.ts` (+spec) thêm `apiErrorState`, vì boundary cấm module đọc `errorPolicy`; `useApiErrors` giữ nguyên, consumer của nó chạy trong `npm test`. `docs/canonical/testing/traceability.md`: `CMS-PRD-01.b` → PASS, `CMS-ERROR-01.a` thêm evidence products (vẫn PARTIAL vì còn dashboard, issue 08). `ProductEditView.vue` chỉ đổi `priceErrors.value`.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-22 | Dừng dev server PID 56288 trên cổng 3001 để chạy E2E | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Real API AC02 (POST Biến thể 409 trên local be-demo) chưa chạy: cần duyệt lượt ghi seed Sản phẩm + Biến thể | low | user (G2) |
| 2 | Browser check thủ công `en`/dark chưa làm; E2E chỉ phủ `vi`, sáng | low | user (G2) |
| 3 | R1: lỗi upload mất sau 5 phút nếu không thao tác | low | — |
| 4 | `applyApiErrorToForm` còn được vouchers/settings trên `dev` dùng; xoá ở issue 09 | info | issue 09 |

## 6. Data left on shared environments

Không có.

## 7. Re-run

```bash
npx vitest run src/modules/products src/shared/composables/useApiErrors.spec.ts
npx playwright test e2e/ProductEditor.spec.ts
```
