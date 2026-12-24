<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-09-remove-local-handling: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [17-09](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/09-remove-local-handling.md) — bỏ `errorHandling: 'local'` |
| Code | `chore/17-09-remove-local-handling` — commits: `git log --oneline --grep "17-09"` |
| Date | 2026-12-24 |
| Mode | lite (slice S1) |
| Results | unit 246/246 (4 spec của ticket; `npm test` 779/779) · e2e 18/18 (chạy lại hồi quy, không có test mới) · real API 0/0 (không cần) |

## 1. Summary

AC01 và AC03 đạt. AC04 đạt phần code (`InventoryListView.vue`); ADR 0006 và việc chuyển Ticket 17 sang `done/` làm lúc publish.

Không đổi gì người dùng thấy. Luật ESLint cấm mọi lời gọi `x.error(...)` trừ `console` trong `*.vue` và `lib/composables/`, vì selector không lần theo được biến giữ `useNotify()`.

Real API: no real API needed: không gọi endpoint nào có trên Backend, không ghi gì.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Bỏ kiểu và nhánh `local` | `queryClient.spec.ts` TC-ERR-001; `runtime.spec.ts` TC-ERR-002; hồi quy TC-COL-001, TC-SET-001 | mock HTTP; route-mock | ✅ | `.delivery/evidence/17-09-remove-local-handling/INDEX.md` |
| AC03 | ESLint chặn `isApiError` và `useNotify().error` | `eslint.config.spec.ts` TC-LINT-001 đến TC-LINT-004; `npm run lint` xanh trên toàn repo | đoạn code mẫu | ✅ | `.delivery/evidence/17-09-remove-local-handling/INDEX.md` |
| AC04 | ADR 0006 `done`; Ticket 17 sang `done/` | `InventoryListView.spec.ts` TC-INV-001; `docs:check` | mock HTTP | ✅ phần code; phần tài liệu chờ publish | `.delivery/evidence/17-09-remove-local-handling/INDEX.md` |

Evidence index: `.delivery/evidence/17-09-remove-local-handling/INDEX.md`. Look first: `noErrorToast` trong `eslint.config.ts` và nhóm test "view và composable không tự hiển thị lỗi" trong `eslint.config.spec.ts`.

### Verification

- Gate: `.delivery/17-09-remove-local-handling/logs/gate/verify/summary.md`; `.delivery/17-09-remove-local-handling/verification.json`.
- Đỏ trước khi sửa: TC-ERR-001 (0 toast, và `@ts-expect-error` thừa ở typecheck), TC-LINT-001, TC-LINT-002; ở review thêm 7 mẫu TC-LINT-002, cả 7 đỏ trước khi thêm selector.
- Xanh sẵn, đã phá code cho đỏ: TC-LINT-004 (bỏ selector `../` khỏi block mới), TC-LINT-003 (bỏ ngoại lệ spec; bỏ ngoại lệ `console`), TC-ERR-002 (luôn gọi notifier), TC-INV-001 (đóng dialog cả khi lỗi), test lưu tồn thành công (không đóng dialog).
- Lần chạy đỏ: gate `final` đỏ ở e2e (quá thời gian chờ 30 s); chạy lại một worker, không sửa code: 18/18. Gate `verify` lần đầu đỏ ở bước `tests` vì hai test quá 5 s (`CategoryEditView.spec.ts`, `cmsRouting.spec.ts`, ticket không sửa); cả hai xanh ở bước `npm test` của chính gate đó, và e2e xanh với số worker mặc định. Nguyên nhân nhiều khả năng là máy đang chạy nhiều việc, chưa đo.
- E2E của AC03 và AC04: không áp dụng (spec Q7), không tính là bằng chứng.
- `check-test-design`: **đỏ**, xem G1 ở mục 4.6.
- Không chạy: browser check, real API.

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | `da9d051` (`HEAD`, chưa commit) |
| Diffs | `review-standards.diff` (11 file, 317 dòng), `review-spec.diff` (7 file, 208 dòng), chụp trước vòng sửa |
| Mode | `parallel`: hai reviewer mới, độc lập, do phiên chính chạy. `logs/review-standards.md` và `logs/review-spec.md` là báo cáo nguyên văn |
| Standards sources | `docs/canonical/conventions/`, `docs/canonical/testing/`, `.agents/skills/delivery-ticket-cms/TESTS.md` |
| Spec inputs | spec, ADR 0006, `review-test-titles.txt` |
| Mechanical checks | `check-state`, `check-ac-trace`, `check-scope` xanh; `check-test-design` đỏ (G1, mục 4.6) |
| Rounds | 1 vòng, sửa cả 4 finding; gate `review-r1` rồi gate `verify`: kết quả ở `logs/gate/` |

Không finding nào chặn.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | hard | `InventoryListView.spec.ts:103` (TC-INV-001) | Tìm nút và form bằng `data-action`, `data-stock-adjust` | TESTS.md: role và accessible name, trong `[role="dialog"]` | fixed: bấm nút "Điều chỉnh" và "Lưu" theo tên; phá code vẫn đỏ. Hai test cũ giữ nguyên |
| S2 | minor | `api-errors.md:54,75` | Viết query cũng khai được `meta.errors` | ADR 0006:28; `queryMeta` | fixed: chỉ mutation; sửa thêm câu "Nguyên tắc" cùng lỗi |
| S3 | judgement | ADR 0006:4,51; `docs/supporting/plan/README.md:38,88` | Còn ghi `partial`, `full` và trạng thái cũ của Ticket 17 | `docs-structure.md` | reported: sửa ở bước publish, cùng PR |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `eslint.config.ts` (`noErrorToast`) | Lọt `useNotify().error` không gọi, destructure từ `notify`/`notifier`, `notify['error']`, và `n.error` truyền qua biến tên khác | AC03 | fixed ba dạng đầu; dạng cuối còn lại, xem G2 mục 4.6 |
| P2 | missing | `traceability.md:106` | Chưa dẫn test "mã BE trước status" | AC01, CMS-ERROR-01.a | fixed: đã đọc assertion `errorPolicy.spec.ts:92` rồi mới thêm |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `queryClient.spec.ts:17`, `runtime.spec.ts:80` | yes | typecheck giữ phần "không khai lại được" |
| AC03 | `eslint.config.spec.ts:363`, `:387`, `:397`, `:402` | yes, trừ G2 | chạy ESLint thật trên mẫu; `npm run lint` xanh |
| AC04 | `InventoryListView.spec.ts:103` | phần code | phần tài liệu làm lúc publish |

### 4.4 Scope

`check-scope`: SCOPE OK. File dùng chung: `queryClient.ts`, `vueQuery.d.ts` (consumer: `app/runtime.ts` và mọi mutation; `npm test` và typecheck xanh), hai spec của chúng, `traceability.md`.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-24 | Sửa `try/catch` ở màn Tồn kho trong ticket này (spec Q5) | `InventoryListView.vue`, `InventoryListView.spec.ts` | TC-INV-001 |

### 4.6 Review gaps

| # | Gap | Touches (AC id / behavior / safety / none; keep these words) | Recommendation | Decision (user, date: answer; "not asked: reason" only for none) |
| --- | --- | --- | --- | --- |
| G1 | `check-test-design` đỏ: `plan e2e test has no matching manifest layer` ở hai AC không áp dụng E2E. Công cụ đọc câu "Không áp dụng" là một test; để trống ô thì `check-ac-trace` đỏ | none | Sửa ở skill dùng chung | not asked: phiên chính nhận là giới hạn công cụ; check vẫn đỏ, không tính là đạt |
| G2 | `const n = useNotify()` rồi truyền `n.error` làm callback (script hoặc template) không bị ESLint bắt; hiện không có chỗ nào như vậy | AC03 | Chấp nhận: selector không lần theo biến, cấm mọi `.error` sẽ chặn cả `query.error`; giới hạn đã ghi ở `module-boundaries.md` | user, 2026-12-24: chấp nhận |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | Luật lint chặn cả `x.error(...)` không phải notifier trong view và composable; hiện không có chỗ nào như vậy | low | — |
| R2 | Lint không bắt `n.error` truyền qua biến tên khác (G2 mục 4.6) | low | user |
| R3 | Hai check của `dt` mâu thuẫn về ô E2E "không áp dụng" | low | skill dùng chung |
| R4 | Còn làm lúc publish: ADR 0006 dòng 4 và mục "Trạng thái triển khai" (cả link `todo/`); `docs/supporting/plan/README.md` dòng 38 và 88 (`full` thành `done`, `todo/` thành `done/`); chuyển Ticket 17 sang `done/` | — | phiên chính |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | 2026-12-24 | Không gọi Backend | không đổi |

## 7. Re-run

```bash
npx vitest run eslint.config.spec.ts src/app/providers/queryClient.spec.ts src/app/runtime.spec.ts src/modules/inventory/InventoryListView.spec.ts
npx playwright test --workers=1 e2e/ColorAndSize.spec.ts e2e/Vouchers.spec.ts e2e/StoreSettings.spec.ts e2e/ProductEditor.spec.ts e2e/Dashboard.spec.ts
```
