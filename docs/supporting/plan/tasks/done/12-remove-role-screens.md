---
status: done
pr: 207
blocked-by: []
---

# Remove custom role screens and use the two fixed roles

Thực hiện cùng thay đổi CMS pin Contract Version có chứa be-demo#94: path Vai trò biến mất khỏi client sinh ra nên build đỏ tới khi màn hình Vai trò được gỡ.

## Yêu cầu

**Vấn đề.** Backend bỏ Vai trò tuỳ biến theo [ADR 0022](https://github.com/LuongCongThanh/be-demo/tree/dev/docs/canonical/adr): chỉ còn Admin và Quản lý shop, không còn 9 route `/admin/permissions`, `/admin/roles*`, `/admin/internal-accounts/:accountId/roles*`. CMS vẫn có module `roles` (danh sách, tạo, sửa Vai trò) và `InternalAccountRoles.vue` (gán Vai trò cho Tài khoản nội bộ).

**Phạm vi.**

- [x] Xoá `src/modules/roles/` cùng route `roles`, `roles/new`, `roles/:id/edit` và mục menu tương ứng.
- [x] Xoá `src/modules/accounts/lib/components/InternalAccountRoles.vue` và mọi chỗ gọi API gán Vai trò.
- [x] Màn hình Tài khoản nội bộ hiện Vai trò là nhãn cố định "Admin" hoặc "Quản lý shop" (vi) / "Admin" hoặc "Shop manager" (en).
- [x] Menu và nút vẫn ẩn hoặc khoá theo `permissions` Backend trả về; CMS không tự suy Quyền từ Vai trò.
- [x] `GLOSSARY.md` của CMS: mục **Access token** bỏ `roles[]`, ghi Tài khoản nội bộ có một Vai trò cố định.
- [x] Test: không còn route `roles*` (truy cập trực tiếp về trang 404); menu của Quản lý shop không có mục Admin-only.

**Ngoài phạm vi.** Lời mời (Ticket 14), header đăng nhập và `/me` (Ticket 15).

**Tiêu chí hoàn tất.**

- [x] Client sinh từ Contract Version chứa be-demo#94 không còn path Vai trò.
- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [x] Kiểm trên trình duyệt: vi + en, sáng + tối, đăng nhập bằng Admin và Quản lý shop.

## Kết quả

Mã giao ở `570bc86` (#185): gỡ module `roles`, route `roles*`, `InternalAccountRoles.vue` và API gán Vai trò; Tài khoản nội bộ hiện Vai trò là nhãn cố định; menu theo `permissions` Backend trả về. PR #207 làm verify gate còn thiếu: browser check vi + en × sáng + tối trên Backend local, Admin 41/41 và Quản lý shop thử 33/33. Traceability: `CMS-PERM-05.a` thành tombstone.

Không chạy E2E (không đổi spec hay view). Khi nhiều luồng dùng chung Backend local, `POST /auth/refresh` bị 429 lúc khởi động làm trang trắng; ghi thành ticket riêng.

## Comments

- 2026-12-22 (ship): Mã đã giao ở `570bc86` (#185); lần giao này chỉ làm verify gate còn thiếu. Gate verify GREEN: lint, typecheck, cap:i18n, docs:check, scope, ac-trace; `npm test` 78 file, 691/691. Browser check trên Backend local, vi + en × sáng + tối: Admin 41/41 (không còn mục Vai trò trong sidebar, `/roles`, `/roles/new`, `/roles/:id/edit` → 404, Vai trò hiện nhãn cố định ở danh sách, chi tiết Tài khoản nội bộ và Hồ sơ); Quản lý shop thử (tạo qua Lời mời, đặt mật khẩu bằng link trong Mailpit) 33/33 (sidebar không có mục Admin-only, `/internal-accounts` → 403, `/roles*` → 404, Hồ sơ hiện "Quản lý shop" / "Shop manager"). Không chạy E2E (không đổi spec hay view). Traceability: `CMS-PERM-05.a` thành tombstone vì không còn màn hình sửa Vai trò. Chi tiết: `.delivery/tickets/12-remove-role-screens/12-remove-role-screens-report.md`.
