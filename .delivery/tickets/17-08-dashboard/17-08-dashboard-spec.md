<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 17-08-dashboard: Dashboard error display migration — Spec

|  |  |
| --- | --- |
| Ticket | [17-08-dashboard](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/08-dashboard.md) |
| Linked docs | Parent spec (SHA-256 `4c8ae1b5`) / ADR 0006 (SHA-256 `70e6b017`) |
| API contract | [OpenAPI v0.14.1](https://github.com/LuongCongThanh/be-demo/releases/download/openapi-v0.14.1/openapi.json), `^/api/v1/(me|auth/refresh)$` (2 paths, 5 schemas) |
| External status | Backend contract available; no contract change requested |

## 1. What the ticket does

`DashboardView` còn tự `try/catch` quanh `ensureUser` và gọi `notify.error`, trong khi lỗi nạp Tài khoản (`GET /me`) đã được toast một lần qua `loadSessionAccount` (mutation cache, ErrorPolicy). Ticket bỏ khối đó: view chỉ gọi `ensureUser` và tắt trạng thái tải khi xong; lỗi còn lại (nếu có) đi lên error handler chung của app, nơi notifier chỉ hiện mỗi object lỗi một lần. Không đổi API, giao diện hay chuỗi.

Blocker `01` đã `done` (PR #186). Ngoài phạm vi: router guard, `useAuth`, widget và hàng đợi Dashboard, ESLint chặn `useNotify().error` trong view (issue 09).

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `DashboardView`: bỏ `try/catch` quanh `ensureUser`; lỗi đã toast qua `loadSessionAccount` | local | `GET /me` trả Tài khoản hoặc lỗi | Bỏ `try/catch` và `notify.error`; lỗi `GET /me` chỉ một toast, trạng thái tải vẫn kết thúc | Dashboard (`/`); CMS-ERROR-01.a | — |

To code: AC01. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `GET /api/v1/me` | Existing; no change | 401 → kết thúc phiên (giữ nguyên); 429, 5xx, mạng → một toast `errorContext.auth.loadAccount` | AC01 |
| `POST /api/v1/auth/refresh` | Existing; no change | Chỉ chạy khi chưa có access token (F5); hành vi giữ nguyên | AC01 |

New errors to handle: none. Lỗi `GET /me` khác 401/403 vẫn theo mặc định §O.4 (toast), đã khai `errorContext` ở issue 01.

## 4. Screens / modules

- Dashboard (`/`): khi đang nạp Tài khoản hiện `LoadingState`; nạp xong hiện widget theo Quyền, không có Quyền nào thì `EmptyState`. Nạp lỗi: một toast, `LoadingState` tắt, không có Quyền nên hiện `EmptyState` (như trước).
- Trong app, route cha có `requiresAuth`, nên router guard đã nạp Tài khoản trước khi view mount; lời gọi trong view là đường dự phòng (mở thẳng view, test).

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Where does an ensureUser error go once the catch is gone? | Propagate to the app error handler / swallow in view | Propagate: GET /me is already toasted; notifier shows each error once | Propagate via onMounted(() => ensureUser().finally(...)); no catch, no notify in the view. | default: ADR 0006 (view only displays); useNotify shows each error object once | no |
| Q2 | AC01 | Keep the ensureUser call in the view? | Keep / remove (guard already loads the account) | Keep: only the try/catch is in scope | Keep the call; the guard path and the reload test stay as shipped. | default: shipped behaviour stands; DashboardView.spec reload test | no |
| Q3 | AC01 | Which test seams prove the AC? | Component test + E2E regression / new E2E | Component test for GET /me 500; rerun the dashboard E2E spec | Component test for GET /me 500 and 200; new E2E TC-DASH-005 for the reload path; TC-DASH-001 to 004 rerun. | default: check-ac-trace needs E2E; guard loads /me before mount, so only the success path is reachable | no |
| Q4 | AC01 | Which OpenAPI version is the baseline? | Configured v0.14.1 / newer | Configured v0.14.1 scoped to /me and /auth/refresh | Use the configured OpenAPI v0.14.1 scoped to /me and /auth/refresh. | default: sibling answer (17-05 Q2); delivery.config.json | no |
| Q5 | AC01 | Update ADR 0006 implementation status now? | Now / last Ticket 17 issue | Defer to issue 09 | Leave ADR 0006 unchanged; issue 09 sets implementation: full. | default: sibling answer (17-05 Q4); issue 09 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/dashboard/DashboardView.vue`; `src/modules/dashboard/DashboardView.spec.ts`; `e2e/Dashboard.spec.ts`; `docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/08-dashboard.md` (Status) | `onMounted(() => ensureUser().finally(...))`; bỏ `useNotify` | `GET /me` 500 khi view mở lúc chưa có Tài khoản: chỉ một lỗi, qua error handler của app (đúng lỗi 500 đó), hết loading, `EmptyState`; `GET /me` 200 vẫn hiện widget | `TC-DASH-005: reloading the dashboard loads the account once and shows the widgets without an error toast` | — | — |

Strings / locale keys: none (reuse `errorContext.auth.loadAccount`). Loading / error / empty: `LoadingState` tắt cả khi lỗi; lỗi do mutation cache toast; `EmptyState` khi không có Quyền. Shared-environment writes: none.

Shared files needing G1 approval:

| File | Reason and scope |
| --- | --- |
| `docs/canonical/testing/traceability.md` | Thêm bằng chứng Dashboard vào `CMS-ERROR-01.a` sau khi test pass; giữ ID, mô tả và `PARTIAL` (issue 09 còn mở). Không có consumer runtime. |

Pre-change screen probe (HEAD, local Backend, Admin): sau đăng nhập và mỗi lần F5, Dashboard hiện tiêu đề, hết loading, không toast lỗi, không lỗi console, ở `vi`/`en`, sáng/tối; 6 điểm Tab đầu đều có tên. Không có lỗi a11y có sẵn liên quan.

Post-change browser matrix: lặp lại đúng probe trên (Admin, `vi`/`en`, sáng/tối, F5 khôi phục phiên qua refresh cookie, phím Tab). Quyền không đổi nên không thêm vai trò bị từ chối. Real API: không cần (AC `local`, không ghi gì lên Backend).

Verification: `DashboardView.spec.ts`; cả `e2e/Dashboard.spec.ts` (TC-DASH-001–005); bộ verify của change group `code`. E2E chỉ chứng minh đường F5 thành công: guard nạp Tài khoản trước khi view mount nên nhánh lỗi của view chỉ chạm được ở component test (Q3).
