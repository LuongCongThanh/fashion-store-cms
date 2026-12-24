# 01-13-quality-gates: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-13-quality-gates](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/13-quality-gates.md) — visual regression, a11y, performance budget |
| Code | `chore/01-13-quality-gates` — commits: `git log --oneline --grep "01-13"` |
| Date | 2026-12-24 |
| Mode | full (slices S1…S4) |
| Results | unit 32/32 (2 file test của ticket) · `test:quality` 102/108 · `test:e2e` 72/72 · real API: không cần |

## 1. Summary

Bộ `npm run test:quality` (40 ảnh chuẩn, axe, ngân sách JS) chạy trên bản build production và chỉ báo cáo. Sáu test đỏ là TC-FIX-001 của Product edit: lỗi tràn ngang có thật, user quyết để đỏ tới khi xong Ticket 22. Verify gate còn đỏ ở đúng một bước, `ac-trace`: công cụ không đọc được file PNG khi chưa commit. Workflow chưa từng chạy trên GitHub.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Ảnh chuẩn các màn | `Visual.spec.ts:13`, TC-VIS-001 tới TC-VIS-007; `Baselines.spec.ts:10` | route-mock, image Linux | ✅ (6 ảnh Product edit đang chụp lỗi của Ticket 22) | `.delivery/evidence/01-13-quality-gates/e2e/` |
| AC02 | 375/768/1280, light và dark | TC-VIS-001..007, `scripts/UiQualityGate.spec.ts` | như trên | ✅ | như trên |
| AC03 | Fixture ổn định, không cần Backend | TC-FIX-001 (`Stability.spec.ts:29`–`:33`), `scripts/UiQualityGate.spec.ts:24` | như trên | ❌ một phần: 34 đạt, 6 đỏ ở Product edit (Ticket 22) | `INDEX.md`, các dòng FAIL |
| AC04 | axe | TC-AXE-001 tới TC-AXE-007 (`Accessibility.spec.ts:30`), `scripts/UiQualityGate.spec.ts:72` | như trên | ✅ không có vi phạm mới; vi phạm đã biết chờ Ticket 20 | `.delivery/evidence/01-13-quality-gates/e2e/AC04/` |
| AC05 | Ngân sách JS | TC-BUD-001, `scripts/BundleBudget.spec.ts` | bản build | ✅ | `.delivery/evidence/01-13-quality-gates/e2e/AC05/` |
| AC06 | Chỉ báo cáo | `scripts/UiQualityGate.spec.ts` | — | ✅ về cấu hình; chưa chạy trên GitHub | `INDEX.md` |
| AC07 | Quyết định trong `strategy.md` | `e2e/OrderDetail.spec.ts`, `e2e/ProductEditor.spec.ts`, `docs:check` | — | ✅ | verify log |

Evidence index: `.delivery/evidence/01-13-quality-gates/INDEX.md`. Mỗi mã TC chỉ có một dòng (lần chạy cuối), nên 6 lần đỏ của TC-FIX-001 được tách thành dòng riêng. Hai file unit hiện FAIL với lý do "verify gate not green": công cụ hạ kết quả vì gate đỏ ở `ac-trace`; chính các test đạt 32/32. Look first: `test/visual-snapshots/`.

### Verification

- Gate verify: xanh `lint`, `typecheck`, `tests`, `e2e`, `i18n`, `docs:check`, `scope`, `build`, `format`, `git-policy:test`, `test`; đỏ `ac-trace` ("stream did not contain valid UTF-8"). Để tạm ảnh ra ngoài thì `check-ac-trace` đạt; trong một clone thử, commit ảnh rồi thì cũng đạt.
- Bước `e2e` của gate dùng config chính, config này bỏ qua `e2e/quality/`. Kết quả bộ chất lượng là lần chạy riêng trong image Linux.
- 40 ảnh khớp 200/200 (5 lần) trước review, và 40/40 ở lần chạy cuối sau khi sửa theo review. Trước đó 2 ảnh Product list ở 768px lệch 45–48 pixel ở chữ của cột ghim trong một phần các lần chạy; đã sửa bằng cách dựng lại layout bảng trước khi chụp (`Screens.ts`), không nới ngưỡng.
- Ảnh Product list ở 768px không thấy cột Trạng thái và Cập nhật (nằm sau cột ghim, phải cuộn bảng): thay đổi hai cột này ở 768px không bị ảnh phát hiện.
- Đỏ trước khi sửa theo review: 17 test unit. Cho đỏ bằng vi phạm thật trong bản sao: màu chữ mới (12 test axe), Login dài quá viewport (2), icon lạ (6), thiếu một ảnh (1); đổi màu header bảng thì có annotation nhắc xoá mục.
- Trên Windows: config không chạy 40 test ảnh (`testIgnore`).

## 3. External requests

Không có.

## 4. Code review

| | |
| --- | --- |
| Base | `a27d603` |
| Diffs | `logs/review-standards.diff` (1203 dòng), `logs/review-spec.diff` (948 dòng), chụp trước round 1 |
| Mode | parallel: hai reviewer độc lập, chỉ đọc |
| Standards sources | `docs/canonical/conventions`, `docs/canonical/testing` |
| Spec inputs | spec, plan, ticket; không có API contract liên quan |
| Mechanical checks | check-state, check-test-design, check-scope, knip: OK; check-ac-trace: đỏ khi ảnh chưa commit, OK khi để ảnh ra ngoài |
| Rounds | 1 round; gate `verify` sau khi sửa: đỏ chỉ ở `ac-trace` |

Báo cáo gốc: `logs/review-standards.md`, `logs/review-spec.md`. Không có finding chặn.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | minor | `playwright.quality.config.ts:12` | Retry che lần đỏ sai | strategy.md | fixed: `retries: 0`, giữ trace khi đỏ, có test |
| S2 | minor | `playwright.quality.config.ts:15` | Test ảnh xanh mà không so ngoài Linux | TESTS.md | fixed: `testIgnore` ngoài Linux; `test.skip` bị `check-staged` cấm |
| S3 | minor | `Stability.spec.ts:6` | `hiddenBelow` bỏ sót trang Login | TESTS.md | fixed: đo cả khung cuộn của trang |
| S4 | minor | `runtime.md:52` | Icon lạ không đỏ; thiếu ngoại lệ iconify | documentation.md | fixed: vào `leaks`; ghi ngoại lệ tới Ticket 21 |
| S5 | minor | `Screens.ts:50`, `:60`, `:100` | Selector nội bộ | TESTS.md | fixed: role `row`, text "Hết" |
| S6 | minor | `strategy.md:66` | Thừa dấu cách, câu bị tách | documentation.md | fixed |
| S7 | judgement | `ui-quality.yml` | Lỗi mới lẫn với 6 test đỏ đã biết | — | fixed: `SummaryReporter.ts` ghi tên test đỏ |
| S8 | judgement | `KnownViolations.ts:32` | Đếm số lượng để lọt vi phạm mới | — | fixed: xem P2 |
| S9 | judgement | `UiQualityGate.spec.ts:86` | Thiếu ảnh làm đỏ job bắt buộc | strategy.md | fixed: chuyển sang `Baselines.spec.ts` |
| S10 | judgement | `Budget.spec.ts:15` | Bảng ghi hai lần khi retry | — | fixed: hết retry |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `KnownViolations.ts:14` | Không ghi việc nâng 2 lên 18 | AC04 | fixed: không còn số lượng; lịch sử ghi trong ticket |
| P2 | possibly wrong | `KnownViolations.ts:33` | Đếm che vi phạm mới | AC04 | fixed: so theo cặp màu; cặp đã hết có annotation |
| P3 | possibly wrong | `playwright.quality.config.ts` | Retry che lần đỏ sai | AC06 | fixed: như S1 |
| P4 | possibly wrong | `product-list-768-*.png` | Không thấy hai cột | AC02 | reported: ghi ở mục 2 và ticket |
| P5 | missing | `INDEX.md` | FAIL của hai file unit chưa giải thích | — | fixed: giải thích ở mục 2 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | `Visual.spec.ts:13`, `Baselines.spec.ts:10` | yes | — |
| AC02 | `UiQualityGate.spec.ts:142`, `:149` | yes | — |
| AC03 | `Stability.spec.ts:29`–`:33` | yes | 6 đỏ ở Product edit |
| AC04 | `Accessibility.spec.ts:30`, `UiQualityGate.spec.ts:72` | yes | Phần tử mới dùng đúng cặp màu đã biết thì không đỏ |
| AC05 | `Budget.spec.ts:17`, `BundleBudget.spec.ts:53` | yes | — |
| AC06 | `UiQualityGate.spec.ts:161`, `:167`, `:181` | yes | Chỉ kiểm cấu hình |
| AC07 | `UiQualityGate.spec.ts:162`, `:163` | yes | Phần chữ kiểm bằng đọc |

### 4.4 Scope

SCOPE OK. File dùng chung: `traceability.md` (chỉ hai dòng CMS-UI-07). Không đổi `src/`.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| 2026-12-24 | Để TC-FIX-001 đỏ ở Product edit, sửa ở ticket riêng | Ticket 22 | TC-FIX-001 |

### 4.6 Review gaps

| # | Gap | Touches (AC id / behavior / safety / none; keep these words) | Recommendation | Decision (user, date: answer; "not asked: reason" only for none) |
| --- | --- | --- | --- | --- |
| 1 | Workflow chưa chạy trên GitHub | AC06 | Xem lần chạy đầu trên PR | user, G2 2026-12-24: ship, xem lần chạy đầu trên PR |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Workflow `ui-quality.yml` chưa chạy trên GitHub | trung bình | phiên chính, sau khi mở PR |
| 2 | Cổng chưa có người phụ trách (user, G2 2026-12-24: để sau) | thấp | user |
| 3 | Kế hoạch giao, chưa làm: user duyệt ship → commit tại máy → chạy lại verify gate (chờ `ac-trace` xanh) → chỉ push khi gate xanh | trung bình | phiên chính |
| 4 | PR đổi giao diện phải tạo lại ảnh trong image Linux | thấp | người mở PR |

## 6. Data left on shared environments

Không có.

## 7. Re-run

```bash
docker run --rm --ipc=host -v "${PWD}:/work" -v /work/node_modules -w /work mcr.microsoft.com/playwright:v1.66.0-noble sh -c "npm ci --ignore-scripts && npm run test:quality"
npx vitest run scripts/UiQualityGate.spec.ts scripts/BundleBudget.spec.ts
npm run test:e2e
```
