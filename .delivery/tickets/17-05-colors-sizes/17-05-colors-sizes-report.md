<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-05-colors-sizes: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [17-05-colors-sizes](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/05-colors-sizes.md) — 17-05 colors and sizes error display migration |
| Code | `feature/17-05-colors-sizes` — commits: `git log --oneline --grep "17-05"` |
| Date | 2026-12-21 |
| Mode | lite |
| Results | unit 12/12 · e2e 2/2 · real API 0/0 (không cần) |

## 1. Summary

AC01–AC03 đều PASS, không AC nào bị chặn. POST trùng code của Color và Size hiện lỗi trên field `code` (không toast); PATCH 409 và lỗi chưa khai báo hiện đúng một toast mặc định; hai editor không còn `try/catch` cục bộ. Trong verify phát hiện spec E2E mock cứng `/api/v1/...` nên sẽ đỏ với `VITE_API_BASE_URL=/api` của Playwright config (CI); đã sửa route theo đuôi path, assertion giữ nguyên.

Real API: no real API needed: lite mode và AC01–AC03 đều là hành vi local của UI (khai báo lỗi trên mutation, hiển thị qua `useApiErrors`); không có AC `display` hay `external`. Không ghi dữ liệu lên môi trường nào.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Màu: POST 409 → field `code` (`colors.codeTaken`) | `e2e/ColorAndSize.spec.ts` TC-COL-001; `ColorEditView.spec.ts` (PATCH 409 → toast) | route-mock 409 | ✅ | `.delivery/evidence/17-05-colors-sizes/e2e/AC01/` |
| AC02 | Size: POST 409 → field `code` (`sizes.codeTaken`) | `e2e/ColorAndSize.spec.ts` TC-SIZ-001; `SizeEditView.spec.ts` (PATCH 409 → toast) | route-mock 409 | ✅ | `.delivery/evidence/17-05-colors-sizes/e2e/AC02/` |
| AC03 | Bỏ `try/catch` trong `useColorEditor`, `useSizeEditor` | `ColorEditView.spec.ts`, `SizeEditView.spec.ts` (409 trên field không toast; lỗi chưa khai báo → 1 toast; lưu thành công về list; validation không gửi POST) | mock HTTP | ✅ | `.delivery/evidence/17-05-colors-sizes/e2e/AC03/` |

Evidence index: `.delivery/evidence/17-05-colors-sizes/INDEX.md`. Look first: `e2e/ColorAndSize.spec.ts:11` (route mock đã sửa).

### Verification

- Gate: `.delivery/17-05-colors-sizes/logs/gate/verify/summary.md` — GATE GREEN (lint, typecheck, tests, e2e, i18n, docs:check, scope, ac-trace, agents:check, build, format, git-policy:test, test); `.delivery/17-05-colors-sizes/verification.json`.
- Assertion: `ColorEditView.spec.ts` và `SizeEditView.spec.ts` (409 field, 500 toast, PATCH 409 toast, lưu thành công, validation); `e2e/ColorAndSize.spec.ts:26`, `:42`.
- Round review-r1: `.delivery/17-05-colors-sizes/logs/gate/review-r1/summary.md` — GATE GREEN; verify chạy lại GREEN, `check-verification` OK, evidence 12/12 PASS.
- E2E chạy trên vite sạch với env của `playwright.config.ts` (`VITE_API_BASE_URL=/api`), vì dev server 3001 có sẵn giữ khóa Vite.
- Browser check (route-mock ADMIN, Backend local tắt): Color và Size create × `vi`/`en` × sáng/tối, 8/8 — submit bằng bàn phím (Tab tới Lưu, Enter), field `code` có `aria-invalid` và accessible description là lỗi, đúng 1 POST, không toast, mọi control hiển thị có tên. Ảnh ở `.playwright-mcp/17-05-*.png` (không commit). Không có denied role vì quyền không đổi.
- Evidence map: khóa unit đổi từ `file#title` sang tên test để `collect-evidence` khớp.
- Không có skip hay exception được chấp nhận.

## 3. External requests

Không có.

## 4. Code review

Mode `parallel`: hai worker Explore (chỉ đọc) chạy song song; Standards đọc `logs/review-standards.diff`, Spec đọc `logs/review-spec.diff` và `logs/review-test-titles.txt`. Báo cáo: `logs/review-standards.md`, `logs/review-spec.md`. Một vòng sửa (review-r1).

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | major | `docs/canonical/adr/0006-declarative-error-display.md:51` | Mục trạng thái vẫn ghi colors, sizes "Chưa có" | strategy.md: không mâu thuẫn canonical docs | reported: ADR là source của ticket; 17-03, 17-04 cũng chưa cập nhật; hỏi ở G2 |
| S2 | minor | `traceability.md:90` | Lời văn tiếng Anh, dấu ngăn `;` | CLAUDE.md: tài liệu viết tiếng Việt | fixed |
| S3 | minor | `traceability.md:90` | Cột Tầng `U, C` nhưng có bằng chứng E2E | traceability.md | reported: đổi Tầng là đổi criterion, ngoài ticket |
| S4 | minor | `ColorEditView.spec.ts`, `SizeEditView.spec.ts` (mock 409) | Body 409 khác envelope Backend | runtime.md | fixed: `{ statusCode, message, requestId }` |
| S5–S7 | smell | specs, editors | Selector `input[name]`; E2E hai locale khác nhau; lặp pattern colors/sizes | runtime.md, strategy.md | reported: theo pattern file sẵn có; E2E theo Q3 |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| P1 | missing | `useColorEditor.ts:53-58`, `useSizeEditor.ts:53-58` | Lưu thành công (reset + về list) không có test | AC03 "preserving … success navigation" | fixed: test mới, đã thử bỏ `router.push` thì test đỏ |
| P2 | missing | cùng file, `:47-51` | Nhánh validation không có test | AC03 "preserving validation" | fixed: test mới, không gửi POST |
| P3 | possibly wrong | `e2e/ColorAndSize.spec.ts` | E2E không assert không có toast | AC01, AC02 | fixed: region toast 0 item; probe 500 xác nhận locator thấy toast |
| P4 | missing | `e2e/ColorAndSize.spec.ts` | Ma trận vi/en, sáng/tối, bàn phím không nằm trong E2E | spec §6 | reported: browser check 8/8 phủ (mục 2) |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | TC-COL-001; Color 409 field, PATCH 409 toast | yes | text + accessible description + 0 toast |
| AC02 | TC-SIZ-001; Size 409 field, PATCH 409 toast | yes | như AC01 |
| AC03 | 500 → 1 toast, thành công → list, validation (Color, Size) | yes | quan sát DOM, notifier, router, HTTP history |

### 4.4 Scope

`check-scope`: SCOPE OK (planned 7, requested 0, shared 1). File shared: `docs/canonical/testing/traceability.md` (G1 duyệt; không có consumer runtime). Không có file ngoài plan.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |

Không có.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | Gotcha chờ ghi ở retro: mock E2E không hardcode `/api/v1` (Playwright dùng `VITE_API_BASE_URL=/api`); vite sót trên cổng 4174 được `reuseExistingServer` dùng lại và che lỗi | thấp | agent, phase done |
| R2 | Nút Lưu nằm ngoài `<form>` nên Enter trong ô nhập không submit (có từ trước, ngoài phạm vi; Tab tới Lưu vẫn dùng được) | thấp | user quyết định ticket riêng |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |

Không có.

## 7. Re-run

```bash
npx vitest run src/modules/colors/ColorEditView.spec.ts src/modules/sizes/SizeEditView.spec.ts
npx playwright test e2e/ColorAndSize.spec.ts
```
