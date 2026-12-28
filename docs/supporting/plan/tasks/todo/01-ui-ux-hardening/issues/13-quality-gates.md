# 13 — Phase 6: visual regression + a11y + performance budget

Status: done
Blocked by: 07, 09, 12

Playwright:

- Screenshot cho Login, Dashboard, Product list, Product edit, Category tree, Order detail, Design system, App shell mobile.
- Kích thước 375 / 768 / 1280; light + dark.
- Fixture ổn định (dùng fixture xấu nhất).
- **Không cần backend:** chặn mọi request API bằng `page.route()` và trả fixture; đăng nhập bằng Mock auth (DEV). Đây là test UI (layout thật, CSS, tương phản), không phải e2e với API thật.

Thêm `@axe-core/playwright` (đo lại tương phản thật, so với các tính toán trong audit). Performance budget theo baseline của #01.

Chế độ chỉ báo cáo trước. Check nào ổn định, có người phụ trách thì mới chặn merge.

Test: chính nó.

## Comments

- 2026-12-18 (review #191): `docs/canonical/testing/strategy.md` giới hạn E2E ở một tập smoke journey và ghi "Chi tiết Order … thuộc component/integration tests". Thực tế #190 (`e2e/ProductEditor.spec.ts`) và #191 (`e2e/OrderDetail.spec.ts`) đã thêm E2E cho criterion layout chỉ chứng minh được trên trình duyệt thật (sticky, tràn ở 375px), và traceability dùng tầng E cho CMS-FORM-02.b, CMS-UI-04.c–.d. Khi làm ticket này, quyết định và ghi vào `strategy.md`: cho phép E2E layout cho những criterion như vậy (gộp vào bộ visual regression ở đây), hay chuyển chúng về component test.
- 2026-12-24 (giao ticket):
  - Quyết định của user: bỏ màn Design system khỏi danh sách (đã gỡ ở #70); đăng nhập bằng `e2e/MockApi.ts` vì Mock auth (DEV) không còn; ảnh chuẩn chỉ tạo và so trong image Playwright Linux; ngân sách JS bằng số đo #01 cộng 15%, riêng Dashboard 375 KB. Ngoài Linux, config không chạy 40 test ảnh (`testIgnore`). Trả lời comment 2026-12-18: E2E layout được phép cho criterion chỉ trình duyệt thật chứng minh được và ở lại `test:e2e` ([strategy.md](../../../../../../canonical/testing/strategy.md)). Cổng chỉ xét chặn merge sau 10 PR liên tiếp không đỏ sai và khi có người phụ trách; user để việc phân công lại sau.
  - `npm run test:quality` trong image Linux: 102 đạt, 6 đỏ. Sáu test đỏ là TC-FIX-001 của Product edit (375, 768, 1280px; light và dark): form tràn ngang khi tên Danh mục dài, để đỏ tới khi xong [Ticket 22](../../../done/22-product-edit-overflow.md). 40 ảnh so 5 lần liên tiếp đều khớp (200/200).
  - Ngân sách JS (KB gzip, đo được / hạn mức): login 214.0/236, dashboard 355.5/375, products 334.1/354, products/:id/edit 353.6/381, categories 302.3/315, orders/:id 298.6/316.
  - Đã cho từng check đỏ bằng vi phạm thật: axe (nút tài khoản, tương phản), ngân sách (thêm một import lớn vào bản sao), ảnh (đổi 4px padding sidebar trong bản sao).
  - Vi phạm axe có sẵn được ghi là đã biết và chờ [Ticket 20](../../20-light-contrast-and-account-menu-name.md); 22 icon tải từ `api.iconify.design` chờ [Ticket 21](../../21-bundle-runtime-icons.md).
  - axe so theo cặp màu, không theo số lượng, nên một màu mới không ẩn được sau badge đã biết. Bản đầu so theo số lượng và phải nâng Product list 1280 light từ 2 lên 18 sau ticket 07; cách so này đã bỏ.
  - Ảnh Product list ở 768px không thấy cột Trạng thái và Cập nhật (nằm sau cột ghim, phải cuộn bảng), nên thay đổi hai cột này ở 768px không bị ảnh phát hiện.
  - `npm run test:e2e`: 72 đạt. Traceability: CMS-UI-07.a và CMS-UI-07.b `PARTIAL`.
  - Ảnh chuẩn nằm ở `test/visual-snapshots/`, không ở `e2e/`, vì công cụ kiểm AC đọc mọi file trong `e2e/` như văn bản.
  - Verify gate cuối xanh cả 12 bước.

## Kết quả

Giao qua PR [#225](https://github.com/LuongCongThanh/fashion-store-cms/pull/225). Cổng chỉ báo cáo, không chặn merge.

- Ảnh chuẩn: 40 ảnh của 6 màn và menu mobile, ở 375/768/1280px (menu mobile không có 1280), light và dark. Màn Design system không có vì đã gỡ ở #70. Bằng chứng: TC-VIS-001 tới TC-VIS-007, 40/40 khớp trong image Linux; CMS-UI-07.a `PARTIAL`.
- Fixture ổn định, không cần Backend: TC-FIX-001 đạt 34, **đỏ 6** ở Product edit. Đây là lỗi tràn ngang có thật, chờ [Ticket 22](../../../done/22-product-edit-overflow.md); 6 ảnh Product edit đang chụp lỗi này và phải tạo lại khi sửa.
- axe: không có vi phạm mới ở 375 và 1280px; vi phạm có sẵn chờ [Ticket 20](../../20-light-contrast-and-account-menu-name.md). Bằng chứng: TC-AXE-001 tới TC-AXE-007; CMS-UI-07.b `PARTIAL`.
- Ngân sách JS: 6 route trong hạn mức. Bằng chứng: TC-BUD-001, `scripts/BundleBudget.spec.ts`.
- Chế độ báo cáo và quyết định về E2E layout: [strategy.md](../../../../../../canonical/testing/strategy.md#cổng-chất-lượng-giao-diện), [`ui-quality.yml`](../../../../../../../.github/workflows/ui-quality.yml). Bằng chứng: `scripts/UiQualityGate.spec.ts` (chỉ kiểm cấu hình).

Lần chạy đầu của workflow `ui-quality.yml` trên PR #225: 102 đạt, 6 đỏ (TC-FIX-001), 40 ảnh khớp; job vẫn xanh và chỉ hiện cảnh báo.

Chưa kiểm: axe ở 768px; cột Trạng thái và Cập nhật của Product list trong ảnh 768px; màn với Backend thật (mọi lượt chạy dùng API giả). Chưa có người phụ trách cổng (user quyết 2026-12-24: để sau). Issue 09 và 12 còn mở: khi giao nốt mà đổi giao diện thì tạo lại ảnh của Order detail và Dashboard.
