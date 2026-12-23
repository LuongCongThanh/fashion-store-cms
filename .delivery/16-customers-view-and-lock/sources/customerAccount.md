### 4.1. Khoá và mở khoá Tài khoản Khách hàng (US-1302)

```mermaid
flowchart TD
    A["Quản lý shop mở chi tiết Khách hàng (ghi lịch sử, CMP-07)"] --> B{"Trạng thái Tài khoản"}
    B -- "Chờ kích hoạt, Hoạt động" --> C["Bấm Khoá, nhập lý do bắt buộc"]
    C --> D["Tài khoản Vô hiệu hoá, ghi lịch sử: ai, lúc nào, lý do"]
    D --> E["Thu hồi mọi Phiên đăng nhập (BR-AUTH-06), huỷ Link kích hoạt hoặc link đặt lại còn hạn"]
    E --> F["Không gửi thư cho Khách hàng"]
    B -- "Vô hiệu hoá" --> G["Bấm Mở khoá"]
    G --> H{"Đã có mật khẩu hoặc liên kết Google?"}
    H -- "Có" --> I["Hoạt động"]
    H -- "Không" --> J["Chờ kích hoạt: Khách hàng tự gửi lại Link kích hoạt hoặc đăng nhập Google (US-502 AC3)"]
    B -- "Đã ẩn danh" --> K["Không có thao tác Khoá hay Mở khoá"]
```

Khoá chặn đăng nhập, nên người bị khoá không đặt đơn được bằng Tài khoản đó; đơn đã đặt trước khi khoá vẫn được xử lý (US-1302 AC4, BR-ORD-12).

Chi tiết Khách hàng ở back-office không hiện sổ địa chỉ và không cho sửa thông tin Khách hàng (US-1301 AC3).

