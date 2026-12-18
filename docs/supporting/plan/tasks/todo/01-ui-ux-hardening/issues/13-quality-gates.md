# 13 — Phase 6: visual regression + a11y + performance budget

Status: ready-for-agent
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
