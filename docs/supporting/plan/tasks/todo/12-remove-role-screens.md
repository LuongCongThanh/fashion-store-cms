---
status: todo
pr:
blocked-by: []
---

# Remove custom role screens and use the two fixed roles

Cross-repo blocked by: be-demo#94

Thực hiện cùng thay đổi CMS pin Contract Version có chứa be-demo#94: path Vai trò biến mất khỏi client sinh ra nên build đỏ tới khi màn hình Vai trò được gỡ.

## Yêu cầu

**Vấn đề.** Backend bỏ Vai trò tuỳ biến theo [ADR 0022](https://github.com/LuongCongThanh/be-demo/tree/dev/docs/canonical/adr): chỉ còn Admin và Quản lý shop, không còn 9 route `/admin/permissions`, `/admin/roles*`, `/admin/internal-accounts/:accountId/roles*`. CMS vẫn có module `roles` (danh sách, tạo, sửa Vai trò) và `InternalAccountRoles.vue` (gán Vai trò cho Tài khoản nội bộ).

**Phạm vi.**

- [ ] Xoá `src/modules/roles/` cùng route `roles`, `roles/new`, `roles/:id/edit` và mục menu tương ứng.
- [ ] Xoá `src/modules/accounts/lib/components/InternalAccountRoles.vue` và mọi chỗ gọi API gán Vai trò.
- [ ] Màn hình Tài khoản nội bộ hiện Vai trò là nhãn cố định "Admin" hoặc "Quản lý shop" (vi) / "Admin" hoặc "Shop manager" (en).
- [ ] Menu và nút vẫn ẩn hoặc khoá theo `permissions` Backend trả về; CMS không tự suy Quyền từ Vai trò.
- [ ] `GLOSSARY.md` của CMS: mục **Access token** bỏ `roles[]`, ghi Tài khoản nội bộ có một Vai trò cố định.
- [ ] Test: không còn route `roles*` (truy cập trực tiếp về trang 404); menu của Quản lý shop không có mục Admin-only.

**Ngoài phạm vi.** Lời mời (Ticket 14), header đăng nhập và `/me` (Ticket 15).

**Tiêu chí hoàn tất.**

- [ ] Client sinh từ Contract Version chứa be-demo#94 không còn path Vai trò.
- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối, đăng nhập bằng Admin và Quản lý shop.
