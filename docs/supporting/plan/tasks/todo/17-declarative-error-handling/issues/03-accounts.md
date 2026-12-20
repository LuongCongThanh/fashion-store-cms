# 03: accounts

Status: in-progress

**Blocked by:** 01

- [ ] `useInternalAccountCreate`: `409 → field email` khai báo trong `useCreateInternalAccountMutation`; bỏ `try/catch`.
- [ ] `useInternalAccountEditor`: đổi tên, đổi trạng thái dùng mặc định (toast); bỏ `try/catch`.

## Comments

- 2026-12-20: Đã triển khai AC01/AC02 theo error policy của mutation. CMS kiểm tra qua component tests và Playwright Chromium route-mock; real API còn chờ Backend/auth local, không gửi request hay ghi dữ liệu.
  - `npx vitest run src/modules/accounts/InternalAccountCreateView.spec.ts src/modules/accounts/InternalAccountEditView.spec.ts` — đạt.
  - `PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/17-03-accounts/logs/e2e.json npx playwright test e2e/InternalAccounts.spec.ts --reporter=list,json` — 3/3 đạt.
  - `dt slice-gate --key 17-03-accounts --label verify --trace --specs e2e/InternalAccounts.spec.ts` — GATE GREEN; `dt check-report`, `dt check-ac-trace` và `dt check-verification` — đạt.
  - Browser: TC-ACC-001 kiểm tra lỗi 409 dưới field email, TC-ACC-002/003 kiểm tra toast đổi tên/trạng thái trên Chromium bằng route-mock. Không kiểm tra với Backend thật do thiếu auth/test account local.
  - Traceability: thêm `CMS-ACC-01.b` và `CMS-ACC-01.c`, cả hai `PARTIAL` cho tới khi xác minh real API.
