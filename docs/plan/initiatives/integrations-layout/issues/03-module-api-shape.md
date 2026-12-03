# Hình dạng `lib/api/` trong module

Type: grilling
Status: open
Blocked by:

## Question

Trong `modules/<m>/lib/`, endpoint, mapper và type trả về đặt thế nào?

- Thư mục `lib/api/` riêng, hay để lẻ `lib/<m>.api.ts` như `<m>.pending-api.ts`?
- Mapper tách `<entity>.mapper.ts` (có spec riêng) hay gộp vào endpoint?
- Model trả về export từ endpoint hay đặt ở `lib/types/`?
- `<m>.pending-api.ts` đổi chỗ/tên cho khớp, hay giữ vì có ý nghĩa gating (`PendingPermission`)?

Đối chiếu [ADR 0004](../../../../adr/0004-module-lib-layout.md) để không thêm loại thư mục mới không cần thiết.
