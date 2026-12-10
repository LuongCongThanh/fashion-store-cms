# Chiến lược kiểm thử CMS

**Trạng thái:** thiết kế đã duyệt (2026-11-28), triển khai một phần. CMS có unit/component tests, CI chạy `test:coverage` và Playwright E2E với API mock. `vitest.config.ts` chưa đặt ngưỡng coverage; các dòng traceability hiện vẫn là `Not assessed`. Backend sở hữu business rules và API; CMS kiểm tra hành vi giao diện/client trước hợp đồng đã pin, không xác nhận authorization hay dữ liệu lưu ở Backend. Cách dựng test (runtime, `renderWithPlugins()`, fake HTTP) nằm ở [runtime.md](runtime.md) mục "Cấu hình unit / component test"; file này nói **test gì, ở tầng nào**. Danh sách kịch bản CMS: [traceability.md](traceability.md).

## CMS bảo vệ gì

CMS không sở hữu luật nghiệp vụ. Backend quyết định mọi quyền, giá, Tồn kho và chuyển trạng thái. CMS chịu trách nhiệm:

1. **Hiển thị đúng theo quyền**: menu, route, nút hành động theo `permissions` từ `/auth/me`. Ẩn nút là UX, không phải bảo mật; Backend vẫn trả 403.
2. **Không để Staff làm sai một cách vô tình**: form bắt buộc (lý do huỷ, mã giao dịch hoàn), hộp xác nhận thao tác phá huỷ, chặn bấm hai lần, khoá trường không được sửa theo trạng thái.
3. **Hiển thị đúng điều Backend trả**: loading, rỗng, lỗi, thành công; map lỗi API vào đúng field; hiện số tối đa giảm được, Biến thể thiếu, xung đột khi sửa cùng lúc.
4. **Phiên làm việc**: refresh một lần cho nhiều request 401, hết phiên thì về đăng nhập và quay lại đúng trang an toàn (`safeRedirect`).

## Tầng test

| Tầng                 | Công cụ và seam                                                          | Dùng cho                                                                                         |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Unit                 | Vitest, không fake                                                       | Schema form (zod), định dạng VND và ngày giờ Việt Nam, `buildNavigation` theo quyền, `safeRedirect`, map lỗi API |
| Component / view     | `renderWithPlugins()` + `axios-mock-adapter`; seam duy nhất là HTTP      | Trạng thái màn hình, form, quyền trên nút, xác nhận, double submit, lỗi Backend                  |
| Integration feature  | Như component, nhiều component + router + cache Vue Query thật           | Sau khi lưu thì danh sách làm mới; lọc, phân trang đồng bộ URL; request cũ không ghi đè mới     |
| E2E giao diện        | Playwright + `e2e/MockApi.ts` (API giả theo vai trò)                     | Điều hướng, đăng nhập, menu theo vai trò, một luồng chính mỗi màn hình P1                        |
| Contract             | CI `gen:api` + `git diff --exit-code` client sinh + `vue-tsc`             | CMS dùng field đã đổi hoặc bị bỏ                                                                 |

Chọn tầng thấp nhất còn hiệu quả: luật quyền được Backend kiểm ở API test; CMS chỉ kiểm nút hiện đúng theo danh sách quyền nhận được, bằng component test với vài tổ hợp đại diện (Admin, Staff, không quyền), không lặp đủ ma trận.

## Quy ước

Quy ước của CMS:

- Dữ liệu fake trong component test lấy kiểu từ client sinh (`api.generated.ts`); không tự viết kiểu response.
- Danh sách quyền trong `e2e/MockApi.ts` phải khớp seed Vai trò hệ thống của Backend. Khi Backend đổi seed quyền, cập nhật file này trong cùng đợt.
- Accessibility: form huỷ đơn, ghi nhận Hoàn tiền và Đổi trả kiểm được bằng bàn phím, có label, lỗi được đọc ra.

## CI

| Giai đoạn | Chạy                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| PR        | `lint`, `format:check`, `typecheck`, `test:coverage`, contract diff, `build`, `test:e2e` (API mock), `knip` |
`test:coverage` hiện chỉ báo cáo; `vitest.config.ts` chưa đặt ngưỡng. Tài liệu này không đặt một ngưỡng coverage chưa được CMS chấp nhận.

## Phạm vi theo mức ưu tiên

1. P0: phiên, phân quyền theo vai trò ở menu, route và nút, dữ liệu Khách hàng (CMS-AUTH, CMS-PERM, CMS-CUS).
2. P1: huỷ đơn, ghi nhận Hoàn tiền, Đổi trả, lịch sử thao tác, Tồn kho, Kiểm kê, Giá khuyến mãi, Voucher, Sản phẩm, size và màu.
3. P2: danh mục, dashboard, bộ lọc, giao diện.
