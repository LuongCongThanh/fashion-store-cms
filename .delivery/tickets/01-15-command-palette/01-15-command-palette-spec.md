# 01-15-command-palette: 15 — Command palette (⌘K) — Spec

|  |  |
| --- | --- |
| Ticket | [01-15-command-palette](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/15-command-palette.md) |
| Linked docs | [UI/UX hardening spec](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/spec.md) (7834360e06a4eff538e6da15fd68993acccc4c383c70803c3e516fd1d9fc03f5) / — |
| API contract | — |
| External status | ready |

## 1. What the ticket does

Thêm command palette vào app shell để người dùng mở bằng ⌘K/Ctrl+K hoặc nút tìm kiếm, xem các route được phép truy cập, rồi điều hướng tới mục đã chọn. `Navigation.ts` vẫn là nguồn duy nhất của route meta và permission; palette chỉ nhận dữ liệu đã lọc, dịch nhãn bằng i18n và đóng sau khi điều hướng.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Thêm `UDashboardSearch` + `UDashboardSearchButton` vào shell, mở bằng ⌘K/Ctrl+K (`defineShortcuts`) | local | — | Ghép component vào app shell và cung cấp nút mở palette | App shell | — |
| AC02 | Dữ liệu lấy từ `command` meta của route qua `Navigation.ts`, đã lọc theo quyền; không tự đọc route meta trong component | local | — | Map `navigation.commands` sang command palette; component không đọc router route meta trực tiếp | App shell / Navigation | — |
| AC03 | Nhãn đi qua i18n | local | — | Dịch label của command và control palette bằng i18n app | App shell / i18n | — |
| AC04 | Chọn mục → điều hướng bằng router, palette đóng | local | — | Gắn `onSelect` tới router và đóng palette sau khi chọn | App shell / router | — |

To code: AC01–AC04. External: none.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| — | — | Không có API mới hoặc thay đổi | AC01–AC04 |

New errors to handle: none.

## 4. Screens / modules

- App shell: nút tìm kiếm trong header/sidebar shell; palette mở từ nút hoặc shortcut.
- Palette: chỉ hiện command của route có permission; chọn command điều hướng bằng router và đóng.
- Test: `Layout.spec` kiểm mở bằng shortcut, chỉ hiện route có quyền, chọn mục điều hướng.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01–AC04 | Chưa có traceability criterion cho command palette | Dùng criterion hiện có / thêm criterion mới | Thêm criterion mới trong area Navigation tại G1 | <empty = open, asked at G1> | `TICKETS.md` / default: repo traceability rule | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: full. The plan phase will split AC01–AC04 into testable slices.

## 7. Source change history

| Date | Source (old → new version) | AC | Kind (added / changed / removed / wording) | Change (quote) | Impact (slice, file, test) | Found in phase |
| --- | --- | --- | --- | --- | --- | --- |
