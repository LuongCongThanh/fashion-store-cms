---
status: todo
pr:
blocked-by: []
---

# View customers and lock their accounts on the real API

Cross-repo blocked by: be-demo#101

## Yêu cầu

**Vấn đề.** Module `customers` đã có màn hình danh sách và chi tiết nhưng gọi API giả (`customers.pending-api.ts`, path `/customers` không có ở Backend), và chi tiết hiện cả sổ địa chỉ và hoạt động. Nghiệp vụ mới: US-1301, US-1302 trong [Backend user stories](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/03-user-stories.md) E13, luồng trong [Backend customer account rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/08-customer-account.md) §4.1. API: [Backend identity module](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/architecture/modules/identity.md) §4.6.

**Phạm vi.**

- [ ] Thay `customers.pending-api.ts` bằng caller có kiểu trong `lib/api/` gọi `GET /admin/customers`, `GET /admin/customers/{id}`, `POST …/disable`, `POST …/enable` ([ADR 0005](../../../../canonical/adr/0005-backend-code-in-owning-module.md)).
- [ ] Danh sách: ô tìm theo email hoặc số điện thoại (`q`), lọc theo Trạng thái Tài khoản, phân trang (US-1301 AC1).
- [ ] Chi tiết: họ tên, email, số điện thoại, trạng thái, ngày tạo, cách đăng nhập (mật khẩu, Google), bảng đơn đã gắn (Mã đơn, ngày đặt, trạng thái, Tổng tiền đơn), lý do và thời điểm của lần khoá gần nhất (AC2). Bỏ `CustomerAddressList` và `CustomerActivity` khỏi màn hình (AC3); không có form sửa.
- [ ] Nút "Khoá tài khoản" khi Chờ kích hoạt hoặc Hoạt động: hộp thoại bắt buộc nhập lý do, giải thích khoá làm Khách hàng bị đăng xuất ngay nhưng vẫn mua được như Khách vãng lai (US-1302 AC1–AC4). Nút "Mở khoá" khi Vô hiệu hoá (AC5). Không có nút nào khi Đã ẩn danh (AC6).
- [ ] Quản lý shop và Admin đều dùng được (theo `permissions`).
- [ ] Test: lọc và tìm gửi đúng query; hộp khoá không gửi được khi lý do rỗng; nút đổi theo trạng thái.

**Ngoài phạm vi.** Ghi lịch sử truy cập (Backend Ticket 36 lo, CMS không cần làm gì). Ẩn danh Tài khoản.

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `docs:check` đạt.
- [ ] Kiểm trên trình duyệt: vi + en, sáng + tối; khoá một Khách hàng rồi thử đăng nhập storefront bằng Tài khoản đó.
