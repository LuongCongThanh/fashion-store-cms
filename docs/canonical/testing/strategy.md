# Chiến lược kiểm thử CMS

**Trạng thái:** thiết kế đã duyệt (2026-12-11), triển khai một phần. Mục tiêu chính là bảo vệ rủi ro P0/P1 và API Contract; coverage là tín hiệu hỗ trợ. CMS kiểm tra hành vi client trước Contract Version đã pin, không xác nhận authorization hay persistence của Backend. [Traceability](traceability.md) giữ scenario, criterion và bằng chứng; [runtime](runtime.md) giữ cách dựng test.

## CMS bảo vệ gì

CMS không sở hữu luật nghiệp vụ. Backend quyết định mọi quyền, giá, Tồn kho và chuyển trạng thái. CMS chịu trách nhiệm:

1. **Hiển thị đúng theo quyền**: menu, route, nút hành động theo `permissions` từ `GET /me`. Ẩn nút là UX, không phải bảo mật; Backend vẫn trả 403.
2. **Không để Staff làm sai một cách vô tình**: form bắt buộc (lý do huỷ, mã giao dịch hoàn), hộp xác nhận thao tác phá huỷ, chặn bấm hai lần, khoá trường không được sửa theo trạng thái.
3. **Hiển thị đúng điều Backend trả**: loading, rỗng, lỗi, thành công; map lỗi API vào đúng field; hiện số tối đa giảm được, Biến thể thiếu, xung đột khi sửa cùng lúc.
4. **Phiên làm việc**: refresh một lần cho nhiều request 401, hết phiên thì về đăng nhập và quay lại đúng trang an toàn (`safeRedirect`).

## Tầng test

| Tầng                 | Công cụ và seam                                                          | Dùng cho                                                                                         |
| -------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Unit                 | Vitest; một logic hoặc abstraction độc lập                               | Schema form (zod), định dạng, navigation theo quyền, `safeRedirect`, mapper, HTTP single-flight                  |
| Component / view     | `renderWithPlugins()` + `axios-mock-adapter`; seam duy nhất là HTTP      | Trạng thái màn hình, form, quyền trên nút, xác nhận, double submit, lỗi Backend                  |
| Integration feature  | Nhiều subsystem thật: HTTP, Session, router, cache Vue Query             | Cache isolation/invalidation; URL state; request cũ không ghi đè mới; Session wiring                             |
| E2E giao diện        | App qua entrypoint production; Playwright route-mock Backend             | Một tập smoke journey hữu hạn kiểm wiring và navigation                                                         |
| Contract             | CI sinh lại Generated API và kiểm diff; typecheck chạy ở gate riêng      | Contract Version đổi, field bị bỏ, endpoint/mapper không còn khớp                                                 |

Chọn tầng thấp nhất còn hiệu quả: luật quyền được Backend kiểm ở API test; CMS chỉ kiểm nút hiện đúng theo danh sách quyền nhận được, bằng component test với vài tổ hợp đại diện (Admin, Staff, không quyền), không lặp đủ ma trận.

## Quy ước

Quy ước của CMS:

- Dữ liệu fake trong component test lấy kiểu từ client sinh (`api.generated.ts`); không tự viết kiểu response.
- `e2e/MockApi.ts` mô phỏng permission response của Contract Version đã pin, không phải nguồn sự thật của authorization. Khi Backend đổi contract/seed đã pin, cập nhật mock và đánh giá lại criterion liên quan trong cùng đợt.
- Accessibility của Cancel Order, Refund và Return là criterion bắt buộc: accessible name/label, keyboard, liên kết validation, thông báo lỗi bất đồng bộ và focus management.
- Mọi form draft có refetch phải chứng minh dữ liệu dirty không bị ghi đè. Mapper DTO → model phải có spec khi hai shape khác nhau.
- Mutation phải chứng minh cache được invalidate/cập nhật đúng; đổi Internal account hoặc Expired session phải xoá dữ liệu account trước.

## CI

| Giai đoạn | Chạy                                                                                  |
| --------- | ------------------------------------------------------------------------------------- |
| Required gate | `lint`, `format:check`, `docs:check`, kiểm tra commit message, `typecheck`, `test:coverage`, contract diff, `build`, `test:e2e` (route-mock Backend) |
| Informational | Coverage report chưa có threshold; `knip` hiện `continue-on-error`; cổng chất lượng giao diện (`test:quality`) |

### Cổng chất lượng giao diện

[`ui-quality.yml`](../../../.github/workflows/ui-quality.yml) chạy `npm run test:quality` trên bản build production: ảnh chuẩn của các màn chính, axe WCAG 2 A/AA và ngân sách JS mỗi route. Cổng này chỉ báo cáo: tên từng test đỏ hiện trong step summary, chi tiết trong artifact `playwright-report`, không làm job đỏ và không thuộc required checks. Cách chạy: [runtime](runtime.md#cổng-chất-lượng-giao-diện).

Chỉ xét chuyển sang chặn merge khi đủ hai điều kiện:

1. 10 PR liên tiếp không có lần đỏ sai (đỏ mà giao diện không đổi, hoặc chạy lại thì xanh). Bộ này không tự chạy lại test, nên mọi lần đỏ đều thấy được.
2. Có người phụ trách được nêu tên ở đây, duyệt ảnh chuẩn mới và danh sách vi phạm đã biết. **Người phụ trách: chưa phân công.**

Không coi coverage hiện tại là acceptance criterion. Sau khi audit P0/P1, loại test-support/Generated API/declaration khỏi baseline rồi mới quyết định ratchet; không chọn một tỷ lệ tùy ý.

## E2E smoke journeys

1. Protected route → Login → quay lại safe route sau đăng nhập.
2. Admin đăng nhập → navigation và route quan trọng hiển thị đúng.
3. Staff đăng nhập → action không có permission bị ẩn.
4. Một create/edit journey đại diện → lưu thành công → cache/danh sách cập nhật.
5. Expired session trong lúc thao tác → xoá cache → về Login an toàn.

Chi tiết Order, Refund, Return và Inventory thuộc component/integration tests, trừ phần layout dưới đây. E2E route mock không chứng minh Backend authorization hay persistence.

E2E layout được phép cho criterion chỉ trình duyệt thật chứng minh được: vị trí, dính khi cuộn, tràn ngang, style đã tính. Test đo hình học hoặc style, không so ảnh; nằm trong spec của feature và chạy ở `test:e2e`. Bộ ảnh chuẩn chỉ phát hiện thay đổi, không làm bằng chứng `PASS` khi còn ở chế độ báo cáo.

## Phạm vi theo mức ưu tiên

1. P0: Session, permission ở navigation/route/action và truy cập Customer data, gồm cả lịch sử thao tác (CMS-AUTH, CMS-PERM, CMS-AUD, CMS-CUS).
2. P1: quản lý Internal account, xử lý và huỷ đơn, ghi nhận Hoàn tiền, Đổi trả, Tồn kho, Kiểm kê, Giá khuyến mãi, Voucher, Sản phẩm, size và màu.
3. P2: danh mục, dashboard, bộ lọc, giao diện.

## Thứ tự triển khai

1. Giữ traceability đúng cấu trúc và không mâu thuẫn canonical docs.
2. Audit test hiện có, liên kết bằng chứng P0; viết phần P0 còn thiếu.
3. Audit/viết P1 theo từng feature; sau đó hoàn thiện E2E smoke journeys.
4. Chốt coverage baseline production và ratchet; xử lý P2 sau cùng.
