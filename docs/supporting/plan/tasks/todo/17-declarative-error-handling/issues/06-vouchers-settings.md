# 06: vouchers, settings

Status: done

**Blocked by:** 01

- [x] Voucher: `409 → field code (vouchers.codeTaken)` chỉ khi tạo mới (hai mutation hoặc rule theo thao tác); xoá dùng mặc định.
- [x] Cài đặt cửa hàng: mặc định (mọi lỗi toast).
- [x] Bỏ `try/catch` trong `useVoucherEditor`, `useStoreSettingsEditor`.

## Kết quả

- Mutation lưu Voucher khai báo POST 409 → ô `code` (`vouchers.codeTaken`); PATCH 409 (field đã khoá) và DELETE 409 giữ toast mặc định.
- Lưu Cài đặt cửa hàng không khai báo gì: mọi lỗi là một toast mặc định; 422 có `fields` không còn gắn vào field.
- `useVoucherEditor`, `useStoreSettingsEditor` bỏ `try/catch` và `applyApiErrorToForm`; lưu thành công, validation và điều hướng giữ nguyên.
- PR: [#205](https://github.com/LuongCongThanh/fashion-store-cms/pull/205).
- Chưa kiểm: real API (mọi mục là hành vi UI local; Cài đặt cửa hàng chưa có endpoint Backend). Trạng thái triển khai trong ADR 0006 để issue cuối Ticket 17 cập nhật.

## Comments

### 2026-12-22: verify và review

- Gate verify (`delivering-tickets slice-gate --label verify`): GREEN — `npm run lint`, `npm run typecheck`, test của ticket, `npx playwright test e2e/Vouchers.spec.ts e2e/StoreSettings.spec.ts` (2/2), i18n, `npm run docs:check`, scope, AC trace, `npm run build`, `npm run format:check`, `npm run git-policy:test`, `npm test`.
- Component test: `VoucherCreateView.spec.ts`, `VoucherEditView.spec.ts`, `StoreSettingsView.spec.ts` 11/11 (POST 409 trên field `code`; POST 500, PATCH 409, DELETE 409 và mọi lỗi lưu Cài đặt cửa hàng ra một toast; tạo và xoá về list; validation không gửi request; lưu Cài đặt báo `common.saved` và reset).
- Thay đổi hành vi có chủ đích: 422 có `fields` khi lưu Voucher hoặc Cài đặt cửa hàng nay là một toast (default policy, ADR 0006), không còn gắn vào field.
- Real API: không cần, cả ba mục là hành vi UI local; Cài đặt cửa hàng chưa có endpoint Backend.
- Browser check (route-mock ADMIN, `/me` riêng có quyền cần): Voucher tạo mới và Cài đặt cửa hàng × `vi`/`en` × sáng/tối, 8/8 — submit bằng bàn phím, ô `code` có mô tả lỗi, Cài đặt hiện đúng một toast, mọi control có nhãn.
- Traceability: `CMS-ERROR-01.a` vẫn `PARTIAL`, thêm bằng chứng Voucher và Cài đặt cửa hàng (còn Sản phẩm, Tổng quan).
- Code review hai trục: 4 finding test đã sửa, các finding còn lại ghi trong report; trạng thái triển khai của ADR 0006 để issue cuối Ticket 17 cập nhật.
