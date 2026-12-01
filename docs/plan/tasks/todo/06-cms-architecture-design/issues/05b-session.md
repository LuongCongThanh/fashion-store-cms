# Chuyển Session vào integrations/backend/session

Type: task
Status: ready-for-agent
Blocked by: 05a

Work Item: `P0-FND-CMS-05B` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Session (token trong bộ nhớ, refresh single-flight, logout), theo cột đích của [inventory](../inventory.md):

| Nguồn | Đích |
|---|---|
| `src/shared/lib/session/Session.ts` | `src/integrations/backend/session/session.ts` |
| `src/shared/lib/session/Session.store.ts` | `src/integrations/backend/session/session.store.ts` |
| `src/shared/lib/session/Session.spec.ts` | `src/integrations/backend/session/session.spec.ts` |

Consumer phải sửa cùng PR: `src/app/runtime.ts`, `src/integrations/backend/client/httpClient.ts` và `httpClient.spec.ts`, `src/features/auth/UseAuth.ts` và `UseAuth.spec.ts`, `src/testing/render.ts`.

Tách từ issue 05 (người dùng đồng ý 01/12/2026). Không đổi hành vi; không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

1. `git mv` theo bảng; xoá `src/shared/lib/session/`. Import trong `integrations/` dùng alias `@integrations/backend/session/session`, không `../`.
2. Đảo phụ thuộc Session → Vue Query: `SessionDeps.queryClient: QueryClient` thay bằng `clearCache: () => void`. `app/runtime.ts` truyền `clearCache: () => { queryClient.clear() }`. Session không import `@tanstack/vue-query`, `@app/*` hay module nào; nó chỉ biết token và callback được truyền vào (`callRefresh`, `clearCache`, `onAuthFailure`, `onLoggedOut`).
3. Public symbol giữ nguyên tên (`createSession`, `useSession`, `Session`, `SessionSnapshot`, `SESSION_KEY`, `AuthTokens`); `session.store.ts` là file riêng của thư mục `session/`, không ai ngoài nó import. Allowlist `session/session` trong `eslint.config.ts` (`integrationForRuntime`, `MODULE_INTEGRATION_EXTRA.auth`, `TEST_INTEGRATION_EXTRA`) đã đúng đường dẫn đích; thêm ca spec ESLint `@integrations/backend/session/session.store` bị chặn từ `src/app/runtime.ts` và từ `src/features/auth/UseAuth.ts`.
4. Docs (mục 2 của gate): `docs/architecture/http-session.md`, `docs/conventions/project-structure.md`, `module-boundaries.md` (bảng interface), `GLOSSARY.md` dòng **Session** (vị trí thật, bỏ "sau migration").

## Test bắt buộc

Giữ và đổi tên ca trong `session.spec.ts`, bổ sung ca còn thiếu:

| Hành vi | Ca |
|---|---|
| Nhiều 401 đồng thời chỉ một refresh | Có: "shares one cookie-refresh request between concurrent 401 recoveries"; `httpClient.spec.ts` "refreshes once for concurrent 401s…" giữ nguyên |
| Mất mạng không đăng xuất | Có: "keeps the session and reports the network error…" |
| 5xx khi refresh không đăng xuất | **Thêm**: `callRefresh` reject `ApiError(503, ErrorCode.SERVER_ERROR, …)`; token cũ còn, `onAuthFailure` không gọi, `clearCache` không gọi |
| Logout xoá token và cache | Có, sửa theo bước 2: assert `clearCache` được gọi một lần và token `null`. **Thêm** ca trong `runtime.spec.ts`: sau `runtime.session.logout()`, `runtime.queryClient.getQueryData(key)` là `undefined` (chứng minh runtime nối đúng) |

## Tiêu chí hoàn tất

- Không còn `src/shared/lib/session/`; không file nào trong `integrations/` import `@tanstack/vue-query` cho Session.
- Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice): public entry `session/session` ghi trong `module-boundaries.md`, lint chặn `session.store`.
- Lệnh: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run knip`, `npm run docs:check`, `git diff --check`; E2E do CI chạy.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Issue 05 gốc (đã tách)](05-runtime-layout-auth.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments
