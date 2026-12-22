---
status: done
pr: 210
blocked-by: []
---

# Send X-Client-Surface, read /me, and add my profile and password page

Cross-repo blocked by: none (be-demo#99, be-demo#100 đã xong)

## Yêu cầu

**Vấn đề.** CMS tự chặn Tài khoản `CUSTOMER` sau khi đăng nhập (`assertCmsUser` trong `useAuth.ts`, trả 403 riêng) và đọc Quyền từ `GET /auth/me`. Theo [Backend identity/access rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/07-identity-access.md), Backend từ chối sai bề mặt ngay ở `POST /auth/login` bằng lỗi chung khi client khai `X-Client-Surface: backoffice` (BR-AUTH-08), gỡ `GET /auth/me` và thêm `GET`/`PATCH /me`, `PUT /me/password`. Chưa có trang để Quản lý shop và Admin tự sửa họ tên, đổi mật khẩu (US-1204), đăng xuất mọi thiết bị (US-1205).

**Phạm vi.**

- [x] API client dùng chung gắn `X-Client-Surface: backoffice` vào **mọi** request.
- [x] Bỏ nhánh tự chặn `CUSTOMER`; lỗi đăng nhập luôn là "Email hoặc mật khẩu không đúng" (US-1202 AC2).
- [x] Đọc Tài khoản và `permissions` từ `GET /me` thay cho `GET /auth/me`.
- [x] Trang "Hồ sơ của tôi" (từ menu tài khoản): sửa họ tên (`PATCH /me`); email và Vai trò chỉ đọc (US-1204 AC1).
- [x] Đổi mật khẩu: mật khẩu hiện tại, mật khẩu mới, nhập lại (BR-AUTH-03). Sai mật khẩu hiện tại: báo dưới ô đó. Thành công: dùng access token mới Backend trả và báo "Các thiết bị khác đã bị đăng xuất".
- [x] Nút "Đăng xuất khỏi mọi thiết bị" (`POST /auth/logout-all`) cạnh nút đăng xuất (US-1205).
- [x] Test: header có trên mọi request; đăng nhập bằng email Khách hàng hiện lỗi chung; đổi mật khẩu giữ phiên hiện tại.

**Ngoài phạm vi.** Trang đặt mật khẩu từ link (Ticket 13).

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [x] Kiểm trên trình duyệt: vi + en, sáng + tối; Admin và Quản lý shop.

## Kết quả

- CMS gắn `X-Client-Surface: backoffice` vào mọi request, bỏ nhánh tự chặn `CUSTOMER`, đọc Tài khoản từ `GET /me`. Có trang Hồ sơ của tôi: sửa họ tên, đổi mật khẩu (giữ phiên này, đăng xuất thiết bị khác), đăng xuất khỏi mọi thiết bị. Mã giao ở `570bc86` (#185).
- Browser check trên Backend local, vi + en × sáng + tối: Admin 47/47, Quản lý shop thử 34/34, Khách hàng thử 20/20 (BR-AUTH-08).
- PR: [#210](https://github.com/LuongCongThanh/fashion-store-cms/pull/210).
- Chưa kiểm: đi hết trang Hồ sơ bằng bàn phím.

## Comments

### 2026-12-22: verify, browser check và ship

- Mã của ticket đã giao ở `570bc86` (#185). Lần giao này không đổi mã, chỉ đóng verify gate và browser check còn thiếu.
- Gate verify (`delivering-tickets slice-gate --label verify`): GREEN gồm lint, typecheck, i18n, `npm run docs:check`, scope, AC trace. `npm test`: 691/691.
- Browser check trên Backend local, vi + en × sáng + tối, Playwright headless:
  - Admin (chỉ xem): 47/47.
  - Quản lý shop thử: 34/34. Đã kiểm sửa họ tên; sai mật khẩu hiện tại báo dưới ô; đổi mật khẩu thì giữ phiên này và đăng xuất thiết bị khác; đăng xuất khỏi mọi thiết bị.
  - Khách hàng thử: 20/20, tạo ở G2 với sự đồng ý của người dùng. Dùng đúng email và mật khẩu của Khách hàng thì CMS vẫn báo "Email hoặc mật khẩu không đúng", giống hệt email lạ; người dùng ở lại `/login` và không có phiên (BR-AUTH-08).
- Mọi request `/api/v1` đều có `X-Client-Surface: backoffice`. CMS đọc `GET /me`, không gọi `GET /auth/me` lần nào.
- Chưa kiểm: đi hết trang Hồ sơ bằng bàn phím. E2E không chạy vì không đổi spec hay view.
- Traceability: không có dòng nào đổi.
- Khi nhiều luồng dùng chung Backend, `POST /auth/refresh` bị 429 lúc khởi động sẽ ra trang trắng. Lỗi này có từ trước, đã tách thành Ticket 19.
