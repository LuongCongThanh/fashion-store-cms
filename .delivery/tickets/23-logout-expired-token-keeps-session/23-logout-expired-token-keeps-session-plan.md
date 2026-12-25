# 23-logout-expired-token-keeps-session: Plan

Spec: [23-logout-expired-token-keeps-session-spec.md](23-logout-expired-token-keeps-session-spec.md) (decisions and questions: spec section 5). Mode: full (4 AC).

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC03, AC04 | `src/modules/auth/lib/composables/useAuth.ts`, `src/shared/api/session/session.ts` | `useAuth.spec.ts`, `session.spec.ts` | TC-LOGOUT-001..003 | — |

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/auth/lib/composables/useAuth.ts` | `401` → refresh im lặng một lần → gọi lại một lần, cho `logout` và `logoutAll` | — | — |
| AC02 | `src/shared/api/session/session.ts`, `src/shared/api/session/session.spec.ts` | `refresh({ silent })` không phát `authFailure`; sau đăng xuất không refresh, bỏ kết quả refresh cũ | — | về Login, không toast |
| AC03 | `src/modules/auth/lib/queries/useAuthMutations.ts`, `src/shared/api/errors/errorCode.ts`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json`, `e2e/Auth.spec.ts` | Mutation đăng xuất với `networkMode: 'always'`; mã `SESSION_NOT_REVOKED` | `errorContext.auth.logout`, `errors.SESSION_NOT_REVOKED` | một toast lỗi |
| AC04 | `src/modules/auth/lib/composables/useAuth.spec.ts` | Bỏ test cũ, thêm test hành vi mới | — | — |

Tài liệu: `docs/canonical/architecture/http-session.md`, `docs/canonical/conventions/api-errors.md` (mô tả đăng xuất và mã lỗi mới), `docs/canonical/testing/traceability.md`, `docs/supporting/plan/tasks/todo/07-mvp-api-integration/issues/02-identity-session.md` (tick tiêu chí 1), `docs/supporting/plan/README.md`, ticket 23, `.delivery/retro-queue.md`, retro ở `state.retroFile`.

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/shared/api/session/session.ts` | Refresh dùng chung một request nằm ở đây | `refresh()` không tham số vẫn phát `authFailure` | `httpClient.ts`, `useAuth.ts`, `runtime.ts` |
| `src/shared/api/errors/errorCode.ts` | Nơi giữ mã client | Chỉ thêm một mã | error policy, notifier |
| `src/i18n/locales/vi.json`, `src/i18n/locales/en.json` | Chữ mới | Chỉ thêm key | — |
| `docs/canonical/testing/traceability.md` | Kết quả CMS-AUTH-03.c, dòng mới 03.d | Các dòng khác giữ nguyên | — |

## 2. Tests per AC

Test design: `.delivery/23-logout-expired-token-keeps-session/test-design.json`. Mỗi case ở `useAuth.spec.ts` chạy cho cả `logout` và `logoutAll`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `src/modules/auth/lib/composables/useAuth.spec.ts`: refresh một lần, gọi lại với token mới | TC-LOGOUT-001: token hết hạn, thu hồi phiên, tải lại vẫn ở Login | — | L1 đăng xuất; L2 đăng xuất mọi thiết bị |
| AC02 | `src/modules/auth/lib/composables/useAuth.spec.ts`: refresh `401`; `src/shared/api/session/session.spec.ts`: refresh im lặng | TC-LOGOUT-003: phiên đã chết, về `/login`, không toast | — | — |
| AC03 | `src/modules/auth/lib/composables/useAuth.spec.ts`: mạng, `5xx`, `429` ở hai lệnh; mất mạng; token mới vẫn `401` | TC-LOGOUT-002: `500` hiện đúng một toast ở Login | — | — |
| AC04 | `src/modules/auth/lib/composables/useAuth.spec.ts`: các case trên thay test cũ | TC-LOGOUT-003 | — | — |

**Browser check:** toast đăng xuất lỗi ở vi/en × sáng/tối × 1280/375 (chặn response bằng Playwright); đăng xuất bằng bàn phím; tên và email dài. L1, L2 trên Backend thật.

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC01 | Token hết hạn thật | Quản lý shop thử `t0702-mgr-…` | exists; mật khẩu mới qua "Quên mật khẩu" và Mailpit | Hai trình duyệt chờ song song khoảng 15 phút, L1 rồi L2 |

Mật khẩu thử sinh ngẫu nhiên, chỉ ở bộ nhớ script.

## 4. Shared-environment writes (approved at G1)

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| W1 | Quên mật khẩu, đặt mật khẩu mới | `t0702-mgr-…` | be-demo local | mật khẩu thử cũ mất (không ai giữ) |
| W2 | Đăng nhập, refresh, đăng xuất, đăng xuất mọi thiết bị | `t0702-mgr-…` | be-demo local | không |

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/23-logout-expired-token-keeps-session/evidence-map.json`.
