---
status: needs-triage
pr:
blocked-by: []
---

# Show a recoverable screen when session restore is rate-limited at start-up

## Yêu cầu

**Vấn đề.** Khi tải lại trang, guard của router gọi `ensureUser()` / `restoreSession()` (`src/app/router/guards.ts`, `src/modules/auth/lib/composables/useAuth.ts`) để phục hồi phiên qua `POST /auth/refresh`. Nếu Backend trả `429` cho request này (hoặc cho `GET /me` ngay sau đó), navigation đầu tiên không xong và trang trắng: không có thông báo, không có nút thử lại, người dùng phải tự tải lại. Thấy ngày 22/12/2026 khi 5 luồng browser check dùng chung Backend local (Ticket 12 và 15); script kiểm phải chờ 30 giây rồi tải lại.

**Phạm vi.**

- [ ] Tái hiện: test cho guard khi `POST /auth/refresh` trả `429`, và khi `GET /me` trả `429` sau refresh thành công.
- [ ] Navigation đầu tiên luôn kết thúc: phiên chưa phục hồi được vì `429` hoặc lỗi mạng không làm router treo.
- [ ] Người dùng thấy thông báo và cách thử lại (vi + en), thay cho trang trắng. Không đăng xuất người dùng chỉ vì `429`.
- [ ] Lỗi khai báo theo [ADR 0006](../../../../canonical/adr/0006-declarative-error-display.md), không thêm `try/catch` ở view.

**Ngoài phạm vi.** Đổi giới hạn rate limit của Backend.

**Câu hỏi cho triage.** Màn hình lỗi riêng hay giữ trang hiện tại kèm toast có nút "Thử lại"? Có tự thử lại sau `Retry-After` không?

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối; giả `429` cho `POST /auth/refresh` lúc tải lại trang.
