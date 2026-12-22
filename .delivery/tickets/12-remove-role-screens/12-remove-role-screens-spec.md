# 12-remove-role-screens: Gỡ màn hình Vai trò tuỳ biến, dùng hai Vai trò cố định — Spec

|  |  |
| --- | --- |
| Ticket | [12-remove-role-screens](../../../docs/supporting/plan/tasks/todo/12-remove-role-screens.md) |
| Linked docs | ADR 0022 của Backend (chỉ tham khảo, không snapshot: mọi AC đã giao) |
| API contract | openapi-v0.14.1 (không đổi trong lần giao này) |
| External status | ready (be-demo#94 đã có trong Contract đang pin) |

## 1. What the ticket does

Backend chỉ còn hai Vai trò cố định (Admin, Quản lý shop) và bỏ mọi route Vai trò. CMS gỡ module `roles`, `InternalAccountRoles.vue`, hiện Vai trò là nhãn cố định và giữ menu theo `permissions` Backend trả về.

**Đã giao trước:** toàn bộ 6 mục `Phạm vi` và 2 mục đầu của `Tiêu chí hoàn tất` đã có trên `dev` qua commit `570bc86` (#185). Lần giao này là delta không có code: chỉ chạy lại verify gate (lint, typecheck, test, docs:check) trên mã hiện tại và làm browser check còn thiếu. `sinceRef` = điểm rẽ nhánh `1b96ca5`.

Ngoài phạm vi: Lời mời (Ticket 14), header đăng nhập và `/me` (Ticket 15).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Xoá `src/modules/roles/` cùng route `roles`, `roles/new`, `roles/:id/edit` và mục menu | fixed on base (`570bc86`) | Bỏ path Vai trò | — | router, sidebar | — |
| AC02 | Xoá `InternalAccountRoles.vue` và mọi chỗ gọi API gán Vai trò | fixed on base (`570bc86`) | — | — | accounts | — |
| AC03 | Tài khoản nội bộ hiện Vai trò là nhãn cố định "Admin"/"Quản lý shop" (vi), "Admin"/"Shop manager" (en) | fixed on base (`570bc86`) | — | Browser check | InternalAccountList/Edit, Hồ sơ | — |
| AC04 | Menu và nút ẩn/khoá theo `permissions` Backend trả về; CMS không tự suy Quyền từ Vai trò | fixed on base (`570bc86`) | Trả `permissions` | Browser check | sidebar | — |
| AC05 | `GLOSSARY.md`: mục Access token bỏ `roles[]`, Tài khoản nội bộ có một Vai trò cố định | fixed on base (`570bc86`) | — | — | docs | — |
| AC06 | Test: không còn route `roles*` (truy cập trực tiếp về 404); menu Quản lý shop không có mục Admin-only | fixed on base (`570bc86`) | — | Browser check | router, sidebar | — |

To code: none (mọi AC đã tick). External: none.

Traceability: CMS-PERM-01.a liên quan tới AC04/AC06 nhưng ticket không đổi hành vi nên không đổi dòng. CMS-PERM-05.a (Staff không sửa Role) đã lỗi thời từ `570bc86`: ghi ở report để G2 quyết (Q3).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `/admin/roles*`, `/admin/permissions`, `/admin/internal-accounts/:accountId/roles*` | removed (đã giao) | Không còn trong client sinh ra | AC01, AC02 |

New errors to handle: none.

## 4. Screens / modules

- Route `/roles`, `/roles/new`, `/roles/:id/edit`: rơi vào catch-all `not-found`.
- Sidebar: chỉ route có `meta.permission` được Backend cấp mới hiện (`buildNavigation`).
- Tài khoản nội bộ (danh sách, chi tiết) và Hồ sơ của tôi: Vai trò là nhãn i18n cố định.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01–AC06 | Mục đã tick có chứng minh lại không | a) liệt kê b) chứng minh lại | a | a: liệt kê, chỉ chạy verify gate và browser check | default: TICKETS.md, mục đã tick là done work | no |
| Q2 | AC03–AC06 | Ghi lên Backend local cho browser check | a) được b) không | a | a: chỉ localhost:8080, Lời mời và Tài khoản Quản lý shop thử `t12-…@example.test` | user, 2026-12-22 (qua main session) | no |
| Q3 | AC04 | CMS-PERM-05.a (Staff không sửa Role) không còn ý nghĩa | a) tombstone b) giữ | a: Vai trò cố định, không còn thao tác sửa Vai trò | | | no |
| Q4 | — | Delivery target | review / pr | review | review: dừng trước G2 | overlay SKILL.md; main session | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. Không có slice code (mọi AC đã giao); một slice `S1` chỉ để chạy verify gate, không sửa file mã.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | — | Không đổi | `src/app/views/cmsRouting.spec.ts` (có sẵn) | — | — | — |
| AC03 | — | Không đổi | `src/modules/accounts/InternalAccountListView.spec.ts` (có sẵn) | — | — | — |
| AC04 | — | Không đổi | `src/layouts/navigation.spec.ts` (có sẵn) | — | — | — |
| AC06 | — | Không đổi | `src/app/views/cmsRouting.spec.ts` (có sẵn) | — | — | — |
| AC01 | `docs/canonical/testing/traceability.md` | `CMS-PERM-05.a` thành tombstone; người dùng chọn ở G2 (Q3) | — | — | — | — |

Browser check (port 3104, Playwright headless, `.playwright-mcp/t12/`): vi + en × sáng + tối; Admin: sidebar có Tài khoản nội bộ, `/roles*` → 404, Vai trò nhãn cố định ở danh sách/chi tiết Tài khoản nội bộ và Hồ sơ. Quản lý shop (Tài khoản thử qua Lời mời + Mailpit): sidebar không có mục Admin-only, `/internal-accounts` → forbidden.

Strings / locale keys: none mới. Shared-environment writes: chỉ Backend local (Q2).
