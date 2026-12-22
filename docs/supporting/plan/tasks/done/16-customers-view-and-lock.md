---
status: done
pr: 212
blocked-by: []
---

# View customers and lock their accounts on the real API

Cross-repo blocked by: none (be-demo#101 đã xong)

## Yêu cầu

**Vấn đề.** Module `customers` đã có màn hình danh sách và chi tiết nhưng gọi API giả (`customers.pending-api.ts`, path `/customers` không có ở Backend), và chi tiết hiện cả sổ địa chỉ và hoạt động. Nghiệp vụ mới: US-1301, US-1302 trong [Backend user stories](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/03-user-stories.md) E13, luồng trong [Backend customer account rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/08-customer-account.md) §4.1. API: [Backend identity module](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/architecture/modules/identity.md) §4.6.

**Phạm vi.**

- [x] Thay `customers.pending-api.ts` bằng caller có kiểu trong `lib/api/` gọi `GET /admin/customers`, `GET /admin/customers/{id}`, `POST …/disable`, `POST …/enable` ([ADR 0005](../../../../canonical/adr/0005-backend-code-in-owning-module.md)).
- [x] Danh sách: ô tìm theo email hoặc số điện thoại (`q`), lọc theo Trạng thái Tài khoản, phân trang (US-1301 AC1).
- [x] Chi tiết: họ tên, email, số điện thoại, trạng thái, ngày tạo, cách đăng nhập (mật khẩu, Google), bảng đơn đã gắn (Mã đơn, ngày đặt, trạng thái, Tổng tiền đơn), lý do và thời điểm của lần khoá gần nhất (AC2). Bỏ `CustomerAddressList` và `CustomerActivity` khỏi màn hình (AC3); không có form sửa.
- [x] Nút "Khoá tài khoản" khi Chờ kích hoạt hoặc Hoạt động: hộp thoại bắt buộc nhập lý do, giải thích khoá làm Khách hàng bị đăng xuất ngay nhưng vẫn mua được như Khách vãng lai (US-1302 AC1–AC4). Nút "Mở khoá" khi Vô hiệu hoá (AC5). Không có nút nào khi Đã ẩn danh (AC6).
- [x] Quản lý shop và Admin đều dùng được (theo `permissions`).
- [x] Test: lọc và tìm gửi đúng query; hộp khoá không gửi được khi lý do rỗng; nút đổi theo trạng thái.

**Ngoài phạm vi.** Ghi lịch sử truy cập (Backend Ticket 36 lo, CMS không cần làm gì). Ẩn danh Tài khoản.

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [x] Kiểm trên trình duyệt: vi + en, sáng + tối; khoá một Khách hàng rồi thử đăng nhập storefront bằng Tài khoản đó.

## Kết quả

- Module `customers` gọi API thật `/admin/customers*`. Danh sách tìm theo email hoặc số điện thoại, lọc theo Trạng thái Tài khoản, phân trang trên URL. Chi tiết có hồ sơ, cách đăng nhập, lần khoá gần nhất và đơn của Khách hàng; không còn sổ địa chỉ, hoạt động hay form sửa. Khoá bắt buộc lý do, mở khoá có xác nhận.
- Contract nâng lên `openapi-v0.22.0`.
- PR: [#212](https://github.com/LuongCongThanh/fashion-store-cms/pull/212).
- Chưa kiểm: Quản lý shop với Backend thật (chỉ route-mock); với Backend thật chưa chạy đủ 4 tổ hợp ngôn ngữ × giao diện.

## Comments

### 2026-12-23: verify, review, browser check và ship

- Contract nâng `openapi-v0.14.1` → `openapi-v0.22.0` (`.env.*`, `delivery.config.json`, `api.generated.ts`). `npm run gen:api` hai lần ra cùng một file. Ngoài customers và orders, chỉ products bị ảnh hưởng: nới kiểu `colorId` và `weightGrams` thành nullable, không đổi hành vi.
- Gate `verify` (`delivering-tickets slice-gate --trace`) GREEN 13/13: `npm run lint`, `npm run typecheck`, test của ticket, `npx playwright test e2e/Customers.spec.ts` (3/3), i18n, `npm run docs:check`, scope, AC trace, `npm run build`, `npm run format:check`, `npm run git-policy:test`, `npm test`, `contract-diff`. E2E toàn bộ 59/59.
- Unit/component: customers và orders 55/55.
- Real API trên Backend local: 11/11 với Khách hàng thử `t16-…`. Đã kiểm tìm `q`, chi tiết, đơn theo `customerId`, `400` khi lý do rỗng hoặc dài 501 ký tự, khoá, `409` khi khoá lại, lọc `DISABLED`/`ACTIVE`, mở khoá, `409` khi mở lại.
- Browser check với Backend thật (Admin): 25/25 ở `vi`/sáng và `en`/tối, khung 1280 và 375 px. Khoá qua giao diện thì hiện Vô hiệu hoá kèm lý do; mở khoá có xác nhận. Bàn phím: Enter mở hộp, focus vào trong, lý do rỗng báo lỗi tại chỗ, Escape trả focus. Với route-mock: 24/24, gồm Quản lý shop.
- Khoá rồi thử đăng nhập storefront (Khách hàng thử của Ticket 15, người dùng duyệt ở G2): 9/9. Khi bị khoá, phiên đang mở bị thu hồi (401) và đăng nhập bị từ chối (401); mở khoá thì đăng nhập lại được.
- Chưa kiểm: Quản lý shop với Backend thật (chỉ route-mock); đủ 4 tổ hợp ngôn ngữ × giao diện với Backend thật (chạy `vi`/sáng và `en`/tối).
- Traceability: `CMS-CUS-01.a` → PARTIAL; `CMS-CUS-02.a–c` thêm mới, PARTIAL kèm bằng chứng route-mock và real API; header Contract → `openapi-v0.22.0`.
- Code review hai trục: đã sửa 3 hard và phần lớn soft/smell, còn lại ghi trong report.
