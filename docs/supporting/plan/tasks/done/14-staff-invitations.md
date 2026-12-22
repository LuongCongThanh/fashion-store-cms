---
status: done
pr: 211
blocked-by: [12-remove-role-screens, 13-set-password-page]
---

# Invite shop managers by email and manage their invitations

Cross-repo blocked by: none (be-demo#97 đã xong)

**Đã làm cùng Ticket 15 (nâng Contract `openapi-v0.14.1`).** Form mời chỉ còn ô email, thành công về danh sách và báo "Đã gửi Lời mời"; `409` báo dưới ô email. Danh sách và chi tiết hiện trạng thái Chờ kích hoạt, Vai trò cố định Quản lý shop, và email thay họ tên khi chưa có. Các mục còn lại (cột trạng thái Lời mời, gửi lại Lời mời, sửa email kèm xác nhận, báo khi bật lại Tài khoản chưa có mật khẩu) vẫn mở.

## Yêu cầu

**Vấn đề.** Form tạo Tài khoản nội bộ (`InternalAccountCreateView`, `InternalAccountForm`) đang bắt Admin nhập họ tên và mật khẩu ban đầu. Theo US-1001, Admin chỉ nhập email, người được mời tự đặt mật khẩu qua Lời mời. Trạng thái và luồng: [Backend identity/access rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/07-identity-access.md) §2.2, §2.3, §3.3. API: [Backend identity module](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/architecture/modules/identity.md) §4.4.

**Phạm vi.**

- [x] Mời: form chỉ có email. `409` hiện "Email đã được sử dụng" ngay dưới ô email (US-1001 AC1). Thành công thì về danh sách và báo "Đã gửi Lời mời".
- [x] Danh sách Tài khoản nội bộ: cột Trạng thái Tài khoản (Chờ kích hoạt, Hoạt động, Vô hiệu hoá) và trạng thái Lời mời (Đang chờ, Đã chấp nhận, Hết hạn). Chưa có họ tên thì hiện email (US-1001 AC3).
- [x] Chi tiết: nút "Gửi lại Lời mời" chỉ hiện khi Tài khoản Chờ kích hoạt (AC4).
- [x] Sửa họ tên và email. Trước khi lưu email mới, hộp xác nhận nói rõ: người đó bị đăng xuất khỏi mọi thiết bị, mật khẩu cũ bị xoá, Lời mời mới gửi tới email mới (AC5).
- [x] Vô hiệu hoá và bật lại, có hộp xác nhận. Bật lại Tài khoản chưa có mật khẩu thì báo cần gửi lại Lời mời (AC6).
- [x] Không có thao tác nào trên Tài khoản Admin; Admin không thấy chính mình trong danh sách có thể sửa (AC7).
- [x] Chỉ Admin thấy menu và route này (theo `permissions`).
- [x] Test: form mời chỉ một ô; hiển thị cột trạng thái; nút gửi lại chỉ ở Chờ kích hoạt; xác nhận khi đổi email.

**Ngoài phạm vi.** Trang đặt mật khẩu (Ticket 13).

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [x] Kiểm trên trình duyệt: vi + en, sáng + tối; mời → mở thư ở Mailpit → đặt mật khẩu → đăng nhập bằng Tài khoản Quản lý shop.

## Kết quả

- Danh sách Tài khoản nội bộ có cột Lời mời. Tài khoản Chờ kích hoạt có nút "Gửi lại Lời mời". Họ tên và email sửa trên một form, đổi email thì hỏi xác nhận. Vô hiệu hoá và bật lại đều hỏi xác nhận; bật lại Tài khoản chưa có mật khẩu thì báo cần gửi lại Lời mời. Quản lý shop không vào được mục này.
- Ô email dài bị cắt để đủ 5 cột ở 1280 px. `ConfirmDialog` dùng chung cho tiêu đề dài xuống dòng.
- PR: [#211](https://github.com/LuongCongThanh/fashion-store-cms/pull/211).
- Chưa kiểm: bảng ở 375 px vẫn cuộn ngang trong khung, theo DESIGN.md. Follow-up: `TableLink` dùng chung, factory staff, `FormErrorSummary` cho form sửa inline.

## Comments

### 2026-12-22: verify, review, browser check và ship

- Gate `verify` (`delivering-tickets slice-gate`) xanh 12/12 sau lần sửa cuối: `npm run lint`, `npm run typecheck`, test của ticket, `npx playwright test e2e/InternalAccounts.spec.ts` (8/8, TC-ACC-001..008), i18n, `npm run docs:check`, scope, AC trace, `npm run build`, `npm run format:check`, `npm run git-policy:test`, `npm test` (715/715).
- Unit/component: accounts, `cmsRouting`, `useConfirm` 51/51.
- Real API trên Backend local: 6/6 (R1–R6), gồm mời một Quản lý shop thật, mở link trong Mailpit, đặt mật khẩu và đăng nhập. Chỉ ghi lên Tài khoản thử `t14-…@example.test`. Không động tới Admin bootstrap.
- Browser check trên Backend local, vi + en × sáng + tối, Playwright headless: danh sách, chi tiết, hộp thoại; bàn phím (Tab tới Lưu, Enter mở hộp, focus nằm trong hộp, Esc trả focus); dò a11y 0 lỗi.
- Sửa theo yêu cầu ở G2 (slice S3), browser check lại 8/8 (thêm khung 1280 và 375):
  - Ô email dài bị cắt kèm "…", có `title` là email đầy đủ, để đủ 5 cột ở 1280 px.
  - `ConfirmDialog` dùng chung cho tiêu đề dài xuống dòng, không đè nút đóng.
- Traceability: `CMS-ACC-01.b` PASS; `CMS-ACC-02.a–d` thêm mới, đều PASS; `CMS-ACC-01.c` và `CMS-PERM-01.a` vẫn PARTIAL.
- Code review hai trục và một vòng main cho S3, không còn finding chặn. Follow-up: `TableLink` dùng chung không hiện "…" với chuỗi liền.
