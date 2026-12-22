# 14-staff-invitations: Plan

Spec: [14-staff-invitations-spec.md](14-staff-invitations-spec.md). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC01, AC02, AC07 | file AC01, AC02 ở mục 1 | `InternalAccountListView.spec.ts`, `InternalAccountCreateView.spec.ts`, `accounts.api.spec.ts`, `cmsRouting.spec.ts` | TC-ACC-001, TC-ACC-004, TC-ACC-008 | — |
| S2 | AC03, AC04, AC05, AC08 | file AC03–AC05 ở mục 1 | `InternalAccountEditView.spec.ts`, `accounts.api.spec.ts` | TC-ACC-002, TC-ACC-003, TC-ACC-005, TC-ACC-006, TC-ACC-007 | S1 |
| S3 (G2) | AC02, AC04 | `InternalAccountTable.vue`, `src/shared/components/confirm/ConfirmDialog.vue` | `InternalAccountListView.spec.ts`, `useConfirm.spec.ts` | TC-ACC-004, TC-ACC-006 | S2 |

## 1. Changes per AC

Mọi khoá mới có ở cả vi và en.

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `src/i18n/locales/vi.json` | Chữ `409` theo AC (Q1) | `internalAccounts.emailTaken` (vi) | — |
| AC02 | `src/modules/accounts/lib/api/accounts.api.ts`, `src/modules/accounts/lib/api/internalAccount.mapper.ts`, `src/modules/accounts/lib/components/InternalAccountTable.vue`, `src/modules/accounts/lib/components/InternalAccountStatusBadge.vue`, `src/modules/accounts/lib/components/InternalAccountInvitationBadge.vue` (mới) | Model thêm `invitationStatus`; cột "Lời mời" badge subtle, `null` → "—"; `DISABLED` → "Vô hiệu hoá" | `internalAccounts.statusDisabled`, `.invitation`, `.invitationStatus.{PENDING,ACCEPTED,EXPIRED}` | — |
| AC03 | `src/modules/accounts/lib/api/accounts.api.ts`, `src/modules/accounts/lib/queries/useInternalAccountsQuery.ts`, `src/modules/accounts/lib/composables/useInternalAccountEditor.ts`, `src/modules/accounts/InternalAccountEditView.vue` | `resendInvitation` → `POST /admin/staff/{id}/invitations`; nút chỉ khi `PENDING` + quyền MANAGE | `internalAccounts.resendInvitation`, `.invitationResent`, `errorContext.internalAccounts.resendInvitation` | Nút `loading`; lỗi → toast mặc định |
| AC04 | `src/modules/accounts/lib/api/accounts.api.ts`, `src/modules/accounts/lib/queries/useInternalAccountsQuery.ts`, `src/modules/accounts/lib/schemas/internalAccount.schema.ts`, `src/modules/accounts/lib/composables/useInternalAccountEditor.ts`, `src/modules/accounts/InternalAccountEditView.vue` | `rename` → `update` (`{ fullName?, email? }`, chỉ field đã đổi); form Tên + Email; đổi email → `useConfirm` (Q4); `409` khai báo trên mutation → dưới ô email (ADR 0006) | `internalAccounts.changeEmail.{title,description,descriptionDisabled,confirm}`, `.emailChanged`; `errorContext.internalAccounts.rename` → `update` | Lưu `loading` |
| AC04 | `src/shared/components/confirm/ConfirmDialog.vue`, `src/shared/components/confirm/useConfirm.spec.ts` | G2: tiêu đề hộp xác nhận xuống dòng, chừa chỗ nút đóng; ô email trong bảng cắt 1 dòng + `title` | — | — |
| AC05 | `src/modules/accounts/lib/composables/useInternalAccountEditor.ts` | Xác nhận cả khi bật lại; `enable` trả `PENDING` → toast cần gửi lại Lời mời | `internalAccounts.enableTitle`, `.enableDescription`, `.enabled`, `.enabledNeedsInvitation` | Nút `loading` |
| AC06 | — | Không sửa (external) | — | — |
| AC07 | `src/app/views/cmsRouting.spec.ts`, `e2e/InternalAccounts.spec.ts` | Chỉ thêm test | — | — |
| AC08 | `src/modules/accounts/InternalAccountCreateView.spec.ts`, `src/modules/accounts/InternalAccountListView.spec.ts`, `src/modules/accounts/InternalAccountEditView.spec.ts`, `src/modules/accounts/lib/api/accounts.api.spec.ts`, `e2e/InternalAccounts.spec.ts` | Test mục 2; TC-ACC-001/002/003 cập nhật vì chữ và hộp xác nhận đổi | — | — |
| AC08 | `docs/canonical/testing/traceability.md`, `docs/supporting/plan/tasks/todo/14-staff-invitations.md`, `docs/canonical/conventions/module-structure.md` | CMS-ACC-01.b/.c, CMS-PERM-01.a; 02.a–d chỉ khi duyệt (Q9); thao tác `accounts` (review S4) | — | — |

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `src/i18n/locales/vi.json`, `en.json` | Locale chung | Chỉ khoá `internalAccounts.*`, `errorContext.internalAccounts.*` | `src/modules/accounts/**` |
| `src/app/views/cmsRouting.spec.ts` | Test route/guard thật | Chỉ thêm test | — |
| `docs/canonical/testing/traceability.md` | Kết quả | Chỉ dòng của ticket | — |
| `src/shared/components/confirm/ConfirmDialog.vue` | Tiêu đề dài đè nút đóng (G2) | Chỉ class tiêu đề/mô tả | 6 composable dùng `useConfirm`, `useUnsavedGuard` |

## 2. Tests per AC

Test design: `.delivery/14-staff-invitations/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `InternalAccountCreateView.spec.ts`: một ô email, gửi `{ email }`, về danh sách + toast; `409` dưới ô, không toast | TC-ACC-001: `409` dưới ô email, không toast | — | R2: mời `201`, mời lại → `409` dưới ô |
| AC02 | `InternalAccountListView.spec.ts`: ba Trạng thái Tài khoản, ba trạng thái Lời mời, `null` → "—", tên trống → email; `accounts.api.spec.ts`: map `invitationStatus` | TC-ACC-004: cột Trạng thái và Lời mời | — | R2: vừa mời hiện Chờ kích hoạt / Đang chờ |
| AC03 | `InternalAccountEditView.spec.ts`: nút gửi lại chỉ ở `PENDING` (ẩn ở `ACTIVE`, `DISABLED`, thiếu quyền), bấm → `POST …/invitations` + toast; `accounts.api.spec.ts`: `resendInvitation` | TC-ACC-005: gửi lại trên Tài khoản Chờ kích hoạt | — | R3: gửi lại thật |
| AC04 | `InternalAccountEditView.spec.ts`: đổi email → hộp xác nhận đủ ba ý, huỷ không gửi, đồng ý `PATCH { email }`; Vô hiệu hoá → nội dung không gửi Lời mời; chỉ đổi tên → không hỏi; `409` dưới ô email | TC-ACC-006: đổi email có xác nhận, body chỉ `email` | — | R4: đổi tên + email thật → `PENDING` |
| AC05 | `InternalAccountEditView.spec.ts`: hai chiều đều hỏi xác nhận; bật lại trả `PENDING` → toast cần gửi lại Lời mời, `ACTIVE` → toast đã bật lại | TC-ACC-007: báo cần gửi lại | — | R5: vô hiệu hoá rồi bật lại → `PENDING` + toast |
| AC06 | — | — | — | R1: danh sách không có Admin đang đăng nhập; `GET /admin/staff/{adminId}` → `404` |
| AC07 | `cmsRouting.spec.ts`: quyền Quản lý shop → `/internal-accounts` về `forbidden`, sidebar không có link; Admin có link | TC-ACC-008: không link, route forbidden | — | R6: Quản lý shop thật, như trên |
| AC08 | `InternalAccountEditView.spec.ts`: lỗi lưu hoặc đổi trạng thái hiện toast mặc định | TC-ACC-002, TC-ACC-003: toast mặc định | — | — |

## 3. Test data (capability `real-api`)

| AC | Branch to test | Data state needed | How (exists / seed / external) | Notes (consumed by, order) |
| --- | --- | --- | --- | --- |
| AC06 | Admin không có trong `/admin/staff` | Admin local | exists | R1, chỉ đọc |
| AC01, AC02 | Mời + email trùng | `t14-a-<ts>@example.test` | seed (W1) | R2; R3–R5 dùng lại |
| AC03 | Gửi lại | Tài khoản R2 `PENDING` | seed (W2) | R3 |
| AC04 | Đổi tên + email | Tài khoản R2 | seed (W3), `t14-b-<ts>@example.test` | R4 |
| AC05 | Vô hiệu hoá, bật lại khi chưa có mật khẩu | Tài khoản R2 | seed (W4) | R5 |
| AC07 | Quản lý shop thật | Tài khoản có mật khẩu | seed (W1, W5) qua Mailpit | R6 |

## 4. Shared-environment writes (approved at G1)

Chỉ `http://localhost:8080` (spec Q12); không động Admin bootstrap.

| # | Action | Account | Target | Irreversible? |
| --- | --- | --- | --- | --- |
| W1 | be-demo local: mời (`POST /admin/staff`) | Admin local | `t14-*@example.test` | có (không xoá được) |
| W2 | be-demo local: gửi lại Lời mời | Admin local | Tài khoản thử t14 | không |
| W3 | be-demo local: sửa họ tên/email (`PATCH`) | Admin local | Tài khoản thử t14 | không |
| W4 | be-demo local: vô hiệu hoá/bật lại | Admin local | Tài khoản thử t14 | không |
| W5 | be-demo local: đặt mật khẩu qua Mailpit | Tài khoản thử t14 | chính nó | không |

## 5. External requests

None.

## 6. Test → evidence map

`evidence-map.json`: TC-ACC-001…008 theo bảng 2; AC06 → real-A R1, AC07 → real-A R6.
