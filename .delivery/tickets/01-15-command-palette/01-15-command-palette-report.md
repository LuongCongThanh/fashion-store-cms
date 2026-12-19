# 01-15-command-palette: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [01-15-command-palette](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/15-command-palette.md) — Command palette (⌘K) |
| Code | `feature/01-15-command-palette` — commit `da51bc7`; PR #197 |
| Date | 2026-12-19 |
| Mode | full (S1) |
| Results | unit 13/13 · e2e 4/4 · real API 0/0 |

## 1. Summary

Command palette đã được ghép vào app shell: nút tìm kiếm và Ctrl/Cmd+K mở palette; command lấy từ `Navigation.ts`, lọc theo permission; label đi qua i18n; chọn command điều hướng bằng router và đóng palette. AC01–AC04 đều có bằng chứng component và E2E. Không có AC phụ thuộc API/Backend nên không chạy real-API.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Thêm search button và shortcut mở palette | `src/app/views/layout.spec.ts`, TC-CMD-001 | — | PASS | [E2E AC01](../../evidence/01-15-command-palette/e2e/AC01/tc-cmd-001/) · [unit file](../../evidence/01-15-command-palette/logs/) |
| AC02 | Command từ Navigation, lọc permission | `src/app/views/layout.spec.ts`, TC-CMD-002 | — | PASS | [E2E AC02](../../evidence/01-15-command-palette/e2e/AC02/tc-cmd-002/) |
| AC03 | Label đi qua i18n | `src/app/views/layout.spec.ts`, TC-CMD-003 | — | PASS | [E2E AC03](../../evidence/01-15-command-palette/e2e/AC03/tc-cmd-003/) |
| AC04 | Chọn command điều hướng và đóng palette | `src/app/views/layout.spec.ts`, TC-CMD-004 | — | PASS | [E2E AC04](../../evidence/01-15-command-palette/e2e/AC04/tc-cmd-004/) |

Evidence index: [INDEX.md](../../evidence/01-15-command-palette/INDEX.md). Look first: `TC-CMD-001..004`.

### Verification

Full verify gate: `GATE GREEN`. `npm run lint`, `npm run typecheck`, unit tests, Playwright 4/4, i18n, docs check, scope, AC trace, agents check, build, format, git-policy và full test đều đạt. Không có real-API AC nên không có optional skip.

## 3. External requests

Không có.

## 4. Code review

Review mode: phase 5 mechanical + two parallel review axes (Standards, Spec).

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | Major | `src/app/views/layout.spec.ts:87-92` | Test dùng `textContent` + `data-slot` để tìm command | `docs/canonical/testing/runtime.md`: ưu tiên role, accessible name | Fixed: query `[role="option"]` bằng accessible name và wording contract |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | Missing | `src/app/views/layout.spec.ts:155-169` | AC01 chưa chứng minh Meta+K | AC01 | Fixed: component test bắn Meta và Ctrl |
| 2 | Missing | `e2e/CommandPalette.spec.ts:35` | AC03 chưa chứng minh control label English | AC03 | Fixed: E2E assert textbox `Search` |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | Layout.spec: button + Ctrl+K; TC-CMD-001 | Yes | Mở palette bằng hai trigger |
| AC02 | Layout.spec: permitted/denied; TC-CMD-002 | Yes | Chỉ route có permission |
| AC03 | Layout.spec: vi/en; TC-CMD-003 | Yes | Label đổi theo locale |
| AC04 | Layout.spec: router + close; TC-CMD-004 | Yes | Chọn command điều hướng và đóng |

### 4.4 Scope

`check-scope`: ok. Shared file `src/layouts/navigation.ts` không đổi; `src/i18n/locales/{vi,en}.json` không thêm key.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| — | Không có | — | — |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| — | — | Không ghi dữ liệu shared | — |

## 7. Re-run

```bash
npm test -- src/app/views/layout.spec.ts
npm run test:e2e -- e2e/CommandPalette.spec.ts
npm run lint
npm run typecheck
npm run build
npm run format:check
npm run docs:check
```
