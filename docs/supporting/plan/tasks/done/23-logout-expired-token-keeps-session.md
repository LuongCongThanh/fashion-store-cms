---
status: done
pr: 229
blocked-by: []
---

# Revoke the Backend session when logging out with an expired access token

## Yêu cầu

**Mức độ: cao (bảo mật phiên).** Trên máy dùng chung, người ngồi vào sau chỉ cần tải lại trang là vào được CMS bằng tài khoản của người vừa "đăng xuất", với đủ Quyền của người đó. CMS đã hiện trang Login nên người đăng xuất không biết phiên còn sống. Dễ gặp: chỉ cần để yên CMS quá hạn access token (900 giây trên Backend local) rồi bấm "Đăng xuất" trước mọi thao tác khác.

**Các bước tái hiện** (Backend thật, [07/02](../todo/07-mvp-api-integration/issues/02-identity-session.md) bước R5):

1. Đăng nhập CMS, để yên trang tới khi access token hết hạn.
2. Mở menu tài khoản, bấm "Đăng xuất". CMS về trang Login.
3. Tải lại trang.

**Mong đợi:** phiên ở Backend bị thu hồi; tải lại trang thì `POST /auth/refresh` trả `401` và vẫn ở trang Login.

**Thực tế** (24/12/2026, be-demo local, `openapi-v0.22.0`): `POST /auth/logout` trả `401`, CMS không gửi refresh nào; sau khi tải lại, `POST /auth/refresh` trả `200` và CMS vào `/` bằng tài khoản cũ. Đối chứng: đăng xuất khi token còn hạn thì logout `200`, tải lại trang nhận `401`. Chi tiết: [report](../../../../../.delivery/tickets/07-02-identity-session/07-02-identity-session-report.md).

**Nguyên nhân** (đọc mã):

- CMS gọi `/auth/logout` và `/auth/logout-all` với `noRefresh: true` (`src/modules/auth/lib/api/auth.api.ts`), nên `retryAfterRefresh` trong `src/shared/api/client/httpClient.ts` ném lỗi `401` thay vì lấy token mới rồi gọi lại. `useAuth` nuốt lỗi đó và chỉ xoá state cục bộ. Cookie refresh là HttpOnly nên CMS không tự xoá được.
- Backend đặt `@Authorize()` trên cả hai endpoint, nên token hết hạn bị chặn trước khi thu hồi phiên và xoá cookie. Cookie mặc định sống 7 ngày.

`logout-all` đi cùng đường mã nên nhiều khả năng cũng bị; chưa chạy thật.

**Đề xuất: sửa ở CMS.** `401` vì token hết hạn là đúng việc mà refresh sinh ra để xử lý, và cách này sửa được cả hai endpoint mà không đổi API Contract. Chỉ sửa Backend thì chưa đủ: `logout` có thể xác thực bằng cookie refresh như `/auth/refresh`, nhưng `logout-all` cần biết Tài khoản từ access token.

**Phạm vi.**

- [x] `logout` và `logoutAll` nhận `401` thì refresh đúng một lần rồi gọi lại đúng một lần.
- [x] Refresh cũng bị từ chối `401` (phiên đã chết): về Login như hiện nay, không toast hết phiên, không thêm `?redirect=`, không vòng lặp.
- [x] Người dùng đăng xuất mà không thu hồi được phiên vì mất mạng, `5xx` hoặc `429` (ở lệnh đăng xuất hoặc ở lần refresh): vẫn xoá state cục bộ và về Login, kèm thông báo phiên có thể chưa được đóng. Áp dụng cho cả hai kiểu đăng xuất. Chữ đề xuất: vi "Có thể phiên chưa được đóng. Hãy đăng nhập lại rồi đăng xuất lần nữa."; en "Your session may still be open. Sign in again, then sign out."
- [x] Sửa test đang khoá hành vi cũ: `useAuth.spec.ts`, `logs out without a session-expired toast when the access token is already dead`.

**Ngoài phạm vi.** Đổi endpoint của Backend; dữ liệu của Tài khoản không bị xoá khi hết phiên giữa chừng ([Ticket 24](../todo/24-clear-account-data-on-session-expiry.md)).

**Quyết định** (người dùng, 24/12/2026). Đăng xuất gặp lỗi mạng, `5xx` hoặc `429` thì vẫn về Login và báo cho người dùng biết phiên có thể chưa được đóng, không im lặng.

**Tiêu chí hoàn tất.**

- [x] Test ở `useAuth.spec.ts`, đỏ trước khi sửa: token hết hạn, `logout` nhận `401` → một `POST /auth/refresh` → `POST /auth/logout` lần hai mang token mới → về Login. Cùng test cho `logoutAll`.
- [x] Test: refresh trả `401` khi đăng xuất → đúng một refresh, không toast, về Login không có `?redirect=`.
- [x] Test: `logout` và `logoutAll` gặp lỗi mạng, `5xx`, `429` → về Login và hiện đúng một thông báo, chữ có ở cả `vi.json` và `en.json`; đăng xuất thành công hoặc phiên đã chết (`401`) thì không hiện thông báo.
- [x] Chạy lại bước R5 của 07/02 trên Backend local, cho cả "Đăng xuất" và "Đăng xuất khỏi mọi thiết bị": tải lại trang vẫn ở Login. Sau đó tick tiêu chí 1 của 07/02 và cập nhật CMS-AUTH-03.c trong [traceability.md](../../../../canonical/testing/traceability.md).
- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.

## Kết quả

PR #229. "Đăng xuất" và "Đăng xuất khỏi mọi thiết bị" nhận `401` thì refresh một lần rồi gọi lại một lần, nên phiên ở Backend được thu hồi. Phiên đã chết thì về Login im lặng; không thu hồi được phiên thì vẫn về Login kèm một thông báo. Sau khi đăng xuất, Session không refresh hay restore tới lần đăng nhập kế tiếp. Đã kiểm trên Backend local với token hết hạn thật.

Chưa kiểm: lỗi mạng, `5xx`, `429` do Backend thật gây ra (chỉ giả lập). Backend không phản hồi thì đăng xuất chờ hết timeout của từng lệnh, không có chỉ báo đang chạy.

## Comments

- 2026-12-24: đã sửa trên nhánh `fix/23-logout-expired-token-keeps-session`; [report](../../../../../.delivery/tickets/23-logout-expired-token-keeps-session/23-logout-expired-token-keeps-session-report.md).
  - Backend local thật, `openapi-v0.22.0`, chờ access token hết hạn (900 giây): "Đăng xuất" và "Đăng xuất khỏi mọi thiết bị" đều gửi lệnh `401` → một refresh `200` → lệnh `200`; tải lại trang thì refresh `401` và vẫn ở Login. Sau "Đăng xuất khỏi mọi thiết bị", trình duyệt thứ ba cùng Tài khoản cũng về Login.
  - Lệnh: `npm run lint`, `npm run typecheck`, `npm test` (893 test), `npm run format:check`, `npm run git-policy:test`, `npm run docs:check`, `npx playwright test e2e/Auth.spec.ts` (15 test): đạt.
  - Trình duyệt (response giả lập): thông báo phiên có thể chưa đóng hiện đúng một lần ở vi và en, sáng và tối, 1280 và 375, với tên và email dài; đăng xuất bằng bàn phím.
  - Sửa thêm vì AC về Login: sau khi đăng xuất, Session không refresh hay restore tới lần đăng nhập kế tiếp và bỏ kết quả của refresh đang chạy dở. Trước đó refresh cookie còn sống có thể tự mở lại phiên khi đăng xuất gặp lỗi.
  - Traceability: CMS-AUTH-03.c `BLOCKED` → `PASS`; thêm CMS-AUTH-03.d.
