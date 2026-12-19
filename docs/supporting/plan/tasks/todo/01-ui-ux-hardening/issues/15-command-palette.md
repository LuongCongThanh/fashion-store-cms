# 15 — Command palette (⌘K)

Status: done
PR: #197
Blocked by: 03

Thêm `UDashboardSearch` + `UDashboardSearchButton` vào shell, mở bằng ⌘K/Ctrl+K (`defineShortcuts`), theo cách ghép trong `layouts/default.vue` của template [nuxt-ui-templates/dashboard](https://github.com/nuxt-ui-templates/dashboard).

- Dữ liệu lấy từ `command` meta của route qua `Navigation.ts`, đã lọc theo quyền. Không tự đọc route meta trong component.
- Nhãn đi qua i18n.
- Chọn mục → điều hướng bằng router, palette đóng.

Test: Layout.spec cho mở bằng phím tắt, chỉ hiện route có quyền, chọn mục thì điều hướng.

## Comments

### 2026-12-19 — giao qua delivery-ticket-cms

- Verify gate: `GATE GREEN` (lint, typecheck, unit tests, E2E, i18n, docs check, scope, AC trace, agents check, build, format, git-policy, full test).
- Component `src/app/views/layout.spec.ts`: 13/13; E2E `e2e/CommandPalette.spec.ts`: 4/4.
- Code review: 3 findings (test selector, Meta+K assertion, English control label), đều fixed trong review-r1.
- Traceability: thêm `CMS-NAV-01.a`, trạng thái `Not assessed` tới khi review cuối ghi bằng chứng.

## Kết quả

Giao qua PR #197. Đã làm AC01–AC04: search button, Ctrl/Meta+K, command từ `Navigation.ts` đã lọc permission, label i18n, điều hướng và đóng palette. Component 13/13, E2E 4/4, verify gate green. Chưa chạy manual browser matrix vi/en × sáng/tối × 375/1280.
