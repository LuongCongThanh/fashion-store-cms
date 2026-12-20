# 17-03-accounts: Report — results, evidence, review

|  |  |
| --- | --- |
| Ticket | [`17-03-accounts`](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/03-accounts.md) — Declarative error handling for accounts |
| Code | `feature/17-03-accounts` — one ticket commit created |
| Date | 2026-12-20 |
| Mode | lite (slice S1) |
| Results | component 7/7 · e2e 3/3 · real API 0/2 (blocked) |

## 1. Summary

AC01 và AC02 đạt kiểm tra component mock và E2E route-mock. Bằng chứng live API vẫn bị chặn vì workspace chưa cấu hình xác thực Backend local và bộ kiểm tra real API; G1 cũng chưa duyệt thao tác ghi real API. Người dùng chọn tiếp tục bằng bằng chứng mock; không gửi request hay ghi dữ liệu lên API thật.

## 2. Results per AC

| AC | Short text | Tests | Data | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| AC01 | HTTP 409 hiện lỗi email đã được dùng dưới field email, không hiện toast. | `InternalAccountCreateView.spec.ts:53-54` kiểm tra lỗi field và không gọi notifier; `InternalAccountCreateView.spec.ts:74-76` kiểm tra lỗi 500 hiện toast mặc định, không hiện lỗi email; `InternalAccounts.spec.ts:44-45` kiểm tra kết quả tương tự trên trình duyệt | Response mock 409 và 500 | ✅ Hành vi CMS qua mock đạt; ⏸ live API bị chặn | `.delivery/evidence/17-03-accounts/INDEX.md` (TC-ACC-001 PASS); [blocker real API](#3-external-requests) |
| AC02 | Lỗi đổi tên và trạng thái dùng toast mặc định của thao tác. | `InternalAccountEditView.spec.ts:100-101` và `:124-125` kiểm tra notifier nhận lỗi 500; `InternalAccounts.spec.ts:55` và `:65` kiểm tra toast hiển thị trên trình duyệt | Response mock 500 | ✅ Hành vi CMS qua mock đạt; ⏸ live API bị chặn | `.delivery/evidence/17-03-accounts/INDEX.md` (TC-ACC-002/003 PASS); [blocker real API](#3-external-requests) |

Evidence index: `.delivery/evidence/17-03-accounts/INDEX.md`. Xem trước: TC-ACC-001–003 trong index.

### Verification

Tóm tắt verify gate: `.delivery/17-03-accounts/logs/gate/verify/summary.md`; record: `.delivery/17-03-accounts/verification.json`. Full gate, AC trace và `check-verification` đều đạt. Playwright JSON được làm mới và thu thập vào evidence index; không có optional check nào bị bỏ qua. Live-API checks vẫn bị chặn như mô tả bên dưới.

## 3. External requests

**[17-03-accounts / AC01, AC02] Chưa thể xác minh real API local** — status: waiting.

- **AC:** AC01 — lỗi email trùng hiển thị dưới field email; AC02 — lỗi đổi tên và trạng thái dùng toast mặc định.
- **Thiếu:** `delivery.config.json` không khai báo role/auth hoặc lệnh test real API; onboarding file được capability tham chiếu (`docs/delivery/onboarding.md`) cũng không tồn tại. Hướng dẫn UI local yêu cầu Backend chạy riêng và tài khoản Admin test; cả hai chưa được cấu hình cho lần chạy này.
  - Request dự kiến: `GET /admin/staff?page=1&limit=1` (không gửi vì chưa có role xác thực).
  - Response: không gửi request, nên không có HTTP response hoặc request ID.
  - Đã kiểm tra: `delivery.config.json`, đường dẫn onboarding và hướng dẫn UI local. Không xem secret và không gọi API.
- **Ảnh hưởng:** AC01 và AC02 mới có bằng chứng mock; hành vi lỗi từ real API chưa được xác minh.
- **Cần có:** Khởi động Backend local và cấu hình phiên Admin test; nếu kịch bản thật cần mutation thì duyệt trước kế hoạch ghi cụ thể.
- **Bước tiếp theo:** chạy prerequisite `dt api get /admin/staff?page=1&limit=1 --role admin --fields data.0.id,data.0.email,data.0.status --max 1`, sau đó chạy real-API tests đã được duyệt.

## 4. Code review

Hai lượt review riêng trong main session trên `HEAD`; context dùng chung chỉ gồm spec đã duyệt và review inputs.

### 4.1 Standards

| # | Severity | File:line | Finding | Standard | Verdict |
| --- | --- | --- | --- | --- | --- |
| — | — | — | Không phát hiện vi phạm chuẩn đã ghi hoặc smell đáng kể. | ADR 0006; chuẩn module/data-flow và kiểm thử | Đạt |

### 4.2 Spec

| # | Kind (missing / out of scope / possibly wrong) | File:line | Finding | AC line | Verdict |
| --- | --- | --- | --- | --- | --- |
| 1 | missing | `src/modules/accounts/InternalAccountCreateView.spec.ts:57` | Chưa có test cho fallback lỗi tạo account khác 409; đã thêm assertion component kiểm tra toast mặc định và không hiện lỗi field email. | `test-design.json:10-11`, partition lỗi API không hợp lệ của AC01 | Đã sửa ở review round 1 |

### 4.3 AC ↔ test

| AC | Tests that assert the outcome | Enough? | Notes |
| --- | --- | --- | --- |
| AC01 | Component 409 + non-409; TC-ACC-001 | Đủ cho hành vi hiển thị CMS | Real API vẫn bị chặn |
| AC02 | Component đổi tên/trạng thái; TC-ACC-002/003 | Đủ cho hành vi hiển thị CMS | Real API vẫn bị chặn |

### 4.4 Scope

`check-scope`: đạt. File dùng chung `docs/canonical/testing/traceability.md` bổ sung criterion account đã được G1 duyệt; component, E2E và docs checks đều đạt. File host `.codex/hooks.json` có sẵn, không bị sửa và sẽ không được stage.

### 4.5 Requested changes

| Date | Request | Files | Tests |
| --- | --- | --- | --- |

## 5. Risks and open items

| # | Item | Severity | Owner |
| --- | --- | --- | --- |
| 1 | Hành vi real API của AC01 và AC02 chưa được xác minh cho tới khi có Backend/auth local và kế hoạch ghi được duyệt. | Medium | Người dùng / môi trường Backend |
| 2 | Playwright ghi nhận Vue `inject()` warning và cảnh báo plugin `vite-tsconfig-paths`; cả 3 test vẫn đạt. Đây là log từ runtime/config có sẵn, không thuộc diff ticket. | Low | Ngoài phạm vi ticket |

## 6. Data left on shared environments

| Record | Date | Action | Final state |
| --- | --- | --- | --- |
| Không có | — | Không gửi request hoặc ghi dữ liệu lên real API. | Không thay đổi |

## 7. Re-run

```bash
npx vitest run src/modules/accounts/InternalAccountCreateView.spec.ts src/modules/accounts/InternalAccountEditView.spec.ts
PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/17-03-accounts/logs/e2e.json npx playwright test e2e/InternalAccounts.spec.ts --reporter=list,json
/home/thanhluongcong/.agents/skills/delivering-tickets/bin/dt collect-evidence --key 17-03-accounts --results .delivery/17-03-accounts/logs/e2e.json --kind e2e
/home/thanhluongcong/.agents/skills/delivering-tickets/bin/dt slice-gate --key 17-03-accounts --label verify --trace --specs e2e/InternalAccounts.spec.ts
```
