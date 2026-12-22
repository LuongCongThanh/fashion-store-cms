# 12-remove-role-screens: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [12-remove-role-screens](../../../docs/supporting/plan/tasks/done/12-remove-role-screens.md) — Remove custom role screens and use the two fixed roles |
| Code | `feature/12-remove-role-screens` — mã đã có trên `dev` qua `570bc86` (#185); lần giao này không có commit mã |
| Date | 2026-12-22 |
| Mode | lite (không có slice code) |
| Results | unit 691/691 (cả bộ) · e2e không chạy (không đổi spec) · real API không cần · browser check 74/74 |

## 1. Summary

Cả 6 mục `Phạm vi` đã tick và đã giao ở `570bc86`; lần giao này chỉ làm verify gate còn thiếu. Lint, typecheck, docs:check, i18n và cả bộ unit test (`npm test`) xanh trên mã hiện tại. Browser check vi + en × sáng + tối với Admin (41/41) và Quản lý shop thử (33/33) đều đạt: không còn route `roles*` (404), menu Quản lý shop không có mục Admin-only, Vai trò hiện nhãn cố định. Ở G2 người dùng chọn chuyển `CMS-PERM-05.a` thành tombstone.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | Xoá module `roles` và route `roles*` | đã giao `570bc86`; `src/app/views/cmsRouting.spec.ts` `has no role screen at %s`; browser `/roles*` → 404 | Admin, Quản lý shop | ✅ | `evidence/12-remove-role-screens/browser-check.md` |
| AC02 | Xoá `InternalAccountRoles.vue` và API gán Vai trò | đã giao `570bc86`; lint/typecheck xanh | — | ✅ (done work, không chứng minh lại) | `.delivery/12-remove-role-screens/logs/gate/verify/summary.md` |
| AC03 | Vai trò là nhãn cố định | browser: danh sách, chi tiết Tài khoản nội bộ, Hồ sơ (vi/en) | Admin, Quản lý shop | ✅ | `evidence/12-remove-role-screens/browser-check.md` |
| AC04 | Menu theo `permissions` Backend | browser: sidebar Admin có Tài khoản nội bộ, Quản lý shop không; `/internal-accounts` → 403 | Admin, Quản lý shop | ✅ | `evidence/12-remove-role-screens/browser-check.md` |
| AC05 | `GLOSSARY.md` cập nhật | đã giao `570bc86`; docs:check xanh | — | ✅ (done work) | gate summary |
| AC06 | Test: 404 cho `roles*`, menu Quản lý shop không có Admin-only | unit có sẵn + browser check | Quản lý shop thử | ✅ | `evidence/12-remove-role-screens/browser-check.md` |

Evidence index: `evidence/12-remove-role-screens/INDEX.md` (0 dòng: không có test mới được map). Look first: `evidence/12-remove-role-screens/browser-check.md`.

### Verification

Gate: `.delivery/12-remove-role-screens/logs/gate/verify/summary.md` (GATE GREEN: lint, typecheck, cap:i18n, docs:check, scope, ac-trace). `npm test`: 78 file, 691 test xanh (`.delivery/12-remove-role-screens/logs/npm-test.md`). Bỏ qua: E2E (không đổi spec hay view), real API (không có AC display/external), build/format (không đổi mã). a11y bàn phím: không chạy, ticket không thêm form hay modal.

## 3. External requests

Không có.

## 4. Code review

Mode: main, một lượt. Diff từ `sinceRef` (`1b96ca5`) không có mã ứng dụng, chỉ ticket file và `.delivery/`; mã của ticket đã được review trong PR #185.

### 4.1 Standards

Không có finding (không có mã trong diff).

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| S1 | possibly wrong | `docs/canonical/testing/traceability.md:36` | CMS-PERM-05.a (Staff không sửa Role) không còn đối tượng từ `570bc86` | AC01, AC04 | fixed: tombstone (quyết định G2) |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01, AC06 | `cmsRouting.spec.ts` assert `currentRoute.name === 'not-found'`; browser check | yes | — |
| AC03 | browser check đọc `dd` cạnh nhãn Vai trò | yes | — |
| AC04 | `navigation.spec.ts` `hiding those the user cannot access`; browser check | yes | — |

### 4.4 Scope

`check-scope`: GREEN. Không đổi shared file.

### 4.5 Requested changes

Không có.

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| R1 | Q3: tombstone CMS-PERM-05.a hay giữ | low | resolved at G2: tombstone |
| R2 | `POST /auth/refresh` bị 429 lúc khởi động làm router không khởi động, trang trắng (thấy khi nhiều luồng dùng chung Backend). Có từ trước, ngoài ticket | medium | ticket riêng (xử lý lỗi) |
| R3 | Trang 404 nằm ngoài khung app (không có sidebar), hành vi có từ trước | low | — |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| `t12-shopmgr-1797936414611@example.test` (Backend local) | 2026-12-22 | Lời mời qua CMS (`POST /admin/staff` 201) + đặt mật khẩu qua link Mailpit (200) | active, dùng lại cho ticket 15 |

## 7. Re-run

```bash
npx vite --port 3104 --strictPort   # nền, dừng theo PID sau khi kiểm
node .playwright-mcp/t12/check.mjs           # Admin
node .playwright-mcp/t12/check-shop.mjs      # Quản lý shop (cần .playwright-mcp/t12/test-account.json)
"$HOME/.agents/skills/delivering-tickets/bin/dt" slice-gate --key 12-remove-role-screens --label verify --trace
npm test
```
