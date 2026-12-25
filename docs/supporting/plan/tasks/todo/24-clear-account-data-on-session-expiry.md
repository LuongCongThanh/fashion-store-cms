---
status: needs-triage
pr:
blocked-by: []
---

# Clear account data when the session expires midway

## Yêu cầu

**Vấn đề (mới đọc mã, chưa chạy thử).** Khi phiên hết hạn giữa chừng (refresh bị Backend từ chối), CMS chỉ chuyển về Login và giữ nguyên dữ liệu đã tải. Nếu một Tài khoản khác đăng nhập ngay trong tab đó, người này có thể thấy thoáng dữ liệu của người trước, kể cả dữ liệu mà Quyền của họ không cho xem. Tải lại trang thì hết, vì dữ liệu chỉ nằm trong bộ nhớ.

Tìm thấy khi làm [07/02](07-mvp-api-integration/issues/02-identity-session.md); lượt chạy thật ngày 24/12/2026 không có bước nào kiểm lỗi này.

**Căn cứ trong mã.**

- `onAuthFailure` trong `src/app/runtime.ts` chỉ điều hướng (`toLoginWithRedirect`). `queryClient.clear()` chỉ chạy khi đăng xuất, hoặc khi đặt mật khẩu từ link lúc đang có phiên.
- Tài khoản trong auth store cũng không bị xoá ở nhánh này. `login` trong `src/modules/auth/lib/composables/useAuth.ts` không xoá cache.
- Query key không tách theo Tài khoản, nên màn hình của người sau dùng lại cache của người trước cho tới khi tải lại xong.

**Phạm vi.**

- [ ] Xác nhận lỗi bằng một test đỏ trước khi sửa. Không tái hiện được thì ghi kết quả vào đây và đóng ticket.
- [ ] Hết phiên giữa chừng: xoá Query cache và Tài khoản trong store, vẫn về Login với `?redirect=` như hiện nay.

**Ngoài phạm vi.** Thu hồi phiên ở Backend khi đăng xuất ([Ticket 23](../done/23-logout-expired-token-keeps-session.md)); mất mạng khi refresh (phiên được giữ, CMS-AUTH-02.c).

**Câu hỏi cho triage.** Cùng một người đăng nhập lại thì có cần giữ cache để về trang cũ nhanh hơn không? Nếu có, chỉ xoá khi Tài khoản đăng nhập sau khác Tài khoản trước.

**Tiêu chí hoàn tất.**

- [ ] Test: refresh trả `401` giữa chừng, Tài khoản khác đăng nhập trong cùng tab → không thấy dữ liệu của Tài khoản trước.
- [ ] CMS-AUTH-02.b và CMS-AUTH-03.b trong [traceability.md](../../../../canonical/testing/traceability.md) được cập nhật theo test.
- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
