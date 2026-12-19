# 01-15-command-palette: Plan

Spec: [01-15-command-palette-spec.md](01-15-command-palette-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01–AC04 | `src/layouts/components/AppShell.vue`, `src/layouts/components/AppHeader.vue`, `src/app/views/layout.spec.ts`, `e2e/CommandPalette.spec.ts` (new) | `src/app/views/layout.spec.ts` | TC-CMD-001..004 | — |

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/layouts/components/AppShell.vue`; `src/layouts/components/AppHeader.vue` | Ghép `UDashboardSearch` vào shell và `UDashboardSearchButton` vào header; `UDashboardSearch` tự mở bằng `defineShortcuts` (`meta_k`), nút mở cùng palette | `common.search` (đã có) | — |
| AC02 | `src/layouts/components/AppShell.vue` | `useNavigation()` cung cấp `commands`; map từng command sang item palette, chỉ route có permission đã lọc; không đọc route meta trong component | route title keys đã có (`nav.*`, `products.*`, …) | command rỗng → palette không có mục |
| AC03 | `src/layouts/components/AppShell.vue` | Mọi label palette đi qua `useI18n()`; dùng `common.search` cho control và titleKey của command cho mục | `common.search`, route title keys đã có | — |
| AC04 | `src/layouts/components/AppShell.vue`; `docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/15-command-palette.md`; `docs/supporting/plan/tasks/todo/01-ui-ux-hardening/spec.md` | Item `onSelect` gọi `router.push(path)`; `UDashboardSearch` đóng palette sau khi chọn; cập nhật status ticket trong delivery | — | — |

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/layouts/navigation.ts` | Nguồn duy nhất của command route và permission; ticket không sửa nó, chỉ dùng output hiện có | Không đổi; `buildNavigation().commands` giữ contract hiện tại | Sidebar, breadcrumb, app shell |
| `src/i18n/locales/{vi,en}.json` | Không thêm key: dùng `common.search` và route title keys đã có | Không đổi | toàn app |
| `docs/canonical/testing/traceability.md` | Chưa có criterion command palette; G1 xác nhận row mới | Thêm một row `Not assessed` | — |

## 2. Tests per AC

Test design: `.delivery/01-15-command-palette/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `src/app/views/layout.spec.ts`: nút và Cmd/Ctrl+K mở cùng palette | TC-CMD-001: nút và shortcut mở palette | — | — |
| AC02 | `src/app/views/layout.spec.ts`: route có permission hiện command, route thiếu permission ẩn | TC-CMD-002: chỉ command được phép hiện | — | — |
| AC03 | `src/app/views/layout.spec.ts`: command/control dùng label vi và en | TC-CMD-003: label palette đổi theo locale | — | — |
| AC04 | `src/app/views/layout.spec.ts`: chọn command điều hướng router và palette đóng | TC-CMD-004: chọn command → URL mới, palette đóng | — | — |

A11y (manual): Tab tới nút search, shortcut mở palette, Escape đóng, focus trả về trigger; command item có accessible name. Browser check: vi/en × sáng/tối × 375/1280, route-mock.

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| — | Không có real-API dependency | — | — | — |

## 4. Shared-environment writes (approved at G1)

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| — | Không ghi gì | — | — | — |

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/01-15-command-palette/evidence-map.json`: TC-CMD-001 → AC01, TC-CMD-002 → AC02, TC-CMD-003 → AC03, TC-CMD-004 → AC04; component cases bổ sung cùng AC.
