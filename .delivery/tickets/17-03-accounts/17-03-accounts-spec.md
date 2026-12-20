# 17-03-accounts: Declarative error handling for accounts — Spec

|  |  |
| --- | --- |
| Ticket | [17-03-accounts](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/issues/03-accounts.md) |
| Linked docs | [17 error handling spec](../../../docs/supporting/plan/tasks/todo/17-declarative-error-handling/spec.md) (e11c9ff54e7bfe0ec08db88a5c356b4dc05378e927d6a5af4a78aaf7a2c96bbb); [ADR 0006](../../../docs/canonical/adr/0006-declarative-error-display.md) (70e6b0179998d2b361841a364a29d99f8544c7e276c13f2e82d4e76781a9c7e1) |
| API contract | — |
| External status | — |

## 1. What the ticket does

Chuyển xử lý lỗi của luồng tạo và sửa Tài khoản nội bộ sang error policy khai báo ở mutation. Khi tạo gặp HTTP 409, lỗi gắn vào field email; lỗi khi đổi tên hoặc trạng thái dùng toast mặc định. CMS không đổi endpoint hay API Contract.

Ngoài phạm vi: thay đổi hành vi Backend, xử lý lỗi ở module khác, và dọn `errorHandling: 'local'` trên toàn bộ ứng dụng.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `useInternalAccountCreate`: `409 → field email` khai báo trong `useCreateInternalAccountMutation`; bỏ `try/catch`. | local | Trả lỗi 409 cho email trùng. | Khai báo lỗi field trên mutation; composable/view không tự bắt lỗi. | Tạo Tài khoản nội bộ | — |
| AC02 | `useInternalAccountEditor`: đổi tên, đổi trạng thái dùng mặc định (toast); bỏ `try/catch`. | local | Trả lỗi từ mutation nếu thao tác thất bại. | Dùng xử lý lỗi mặc định của mutation; composable/view không tự bắt lỗi. | Sửa Tài khoản nội bộ | — |

To code: AC01, AC02. External: —.

Traceability: AC01 → `CMS-ACC-01.b` (đề xuất mới); AC02 → `CMS-ACC-01.c` (đề xuất mới). `CMS-ERROR-01.a` hiện chỉ theo dõi error policy tổng quát.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| Các mutation tạo, đổi tên và đổi trạng thái Tài khoản nội bộ hiện có | Không | Không đổi request hoặc response; chỉ đổi cách CMS khai báo và hiển thị lỗi. | AC01, AC02 |

New errors to handle: HTTP 409 khi tạo được khai báo là lỗi field email; lỗi đổi tên/trạng thái không khai báo riêng nên dùng toast mặc định.

## 4. Screens / modules

- Tạo Tài khoản nội bộ: lỗi 409 hiện dưới field email qua mutation errors; không có xử lý lỗi cục bộ trong composable/view.
- Sửa Tài khoản nội bộ: lỗi đổi tên/trạng thái đi qua toast mặc định; không có `try/catch` để tự hiển thị.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01, AC02 | Traceability hiện chỉ có tiêu chí tổng quát `CMS-ERROR-01.a`, chưa ghi riêng hai hành vi của accounts. | Dùng `CMS-ERROR-01.a`; hoặc thêm `CMS-ACC-01.b` cho 409 vào field email và `CMS-ACC-01.c` cho toast mặc định. | Thêm hai tiêu chí account-specific để mỗi AC có bằng chứng truy vết trực tiếp. | Thêm CMS-ACC-01.b cho 409 vào field email và CMS-ACC-01.c cho toast mặc định; cả hai bắt đầu ở Not assessed. | user, 2026-12-20 | no |
| Q2 | AC01, AC02 | Chọn seam kiểm hành vi hiển thị lỗi. | Chỉ component tests; hoặc component tests cùng Playwright route-mock. | Component tests và E2E route-mock vì cả hai AC thay đổi cách người dùng thấy lỗi. | Dùng component tests và Playwright route-mock; TC-ACC-001 kiểm lỗi 409 ở field email, TC-ACC-002 kiểm lỗi đổi tên, TC-ACC-003 kiểm lỗi đổi trạng thái đều toast mặc định. | user, 2026-12-20 | no |
| Q3 | AC01, AC02 | The real-API phase cannot run because this workspace has no configured Backend auth/test account, and G1 approved no live writes. | Pause until local setup exists; or continue with mocked evidence and record real-API checks as blocked. | Continue mocked verification; do not make live API requests or writes. | Continue with mocked evidence; keep real-API verification blocked until local setup and any exact write plan are approved. | user, 2026-12-20 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/accounts/lib/queries/useInternalAccountsQuery.ts`; `src/modules/accounts/lib/composables/useInternalAccountCreate.ts`; `src/modules/accounts/InternalAccountCreateView.spec.ts`; `docs/canonical/testing/traceability.md` | Khai báo mapping 409 sang field email tại mutation và bỏ xử lý lỗi cục bộ. | Component tests: lỗi 409 gắn đúng vào field email; lỗi khác 409 đi qua toast mặc định. | `e2e/InternalAccounts.spec.ts#TC-ACC-001` — 409 hiển thị dưới field email. | — | — |
| AC02 | `src/modules/accounts/lib/queries/useInternalAccountsQuery.ts`; `src/modules/accounts/lib/composables/useInternalAccountEditor.ts`; `src/modules/accounts/InternalAccountEditView.spec.ts`; `docs/canonical/testing/traceability.md` | Bỏ `try/catch`; lỗi đổi tên/trạng thái đi qua default toast. | Component test lỗi đổi tên/trạng thái vẫn đi qua error policy mặc định. | `e2e/InternalAccounts.spec.ts#TC-ACC-002` — lỗi đổi tên; `#TC-ACC-003` — lỗi đổi trạng thái đều toast. | — | — |

Strings / locale keys: không thêm chuỗi; giữ key hiện có `internalAccounts.emailTaken` và thông báo lỗi mặc định. Loading / error / empty: không đổi trạng thái ngoài cách hiển thị lỗi theo AC. Shared-environment writes: none.
