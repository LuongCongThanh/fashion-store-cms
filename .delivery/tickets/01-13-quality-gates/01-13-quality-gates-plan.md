<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 01-13-quality-gates: Plan

Spec: [01-13-quality-gates-spec.md](01-13-quality-gates-spec.md) (decisions and questions: spec section 5). Mode: full.

## 0. Slices

| Slice | AC | Main files | Unit / component tests | E2E | Depends on |
| --- | --- | --- | --- | --- | --- |
| S1 | AC03, AC04 | `playwright.quality.config.ts`, `e2e/quality/Fixtures.ts`, `e2e/quality/Screens.ts`, `e2e/quality/Accessibility.spec.ts` | `scripts/UiQualityGate.spec.ts` | TC-AXE-001..007, TC-FIX-001 | — |
| S2 | AC05 | `scripts/BundleBudget.ts`, `scripts/bundle-budget.json`, `e2e/quality/Budget.spec.ts` | `scripts/BundleBudget.spec.ts` | TC-BUD-001 | S1 |
| S3 | AC06, AC07 | `.github/workflows/ui-quality.yml`, `docs/canonical/testing/strategy.md`, `docs/canonical/testing/runtime.md` | `scripts/UiQualityGate.spec.ts` | spec E2E cũ chạy lại | S1, S2 |
| S4 | AC01, AC02 | `e2e/quality/Visual.spec.ts`, `e2e/quality/baselines/` | `scripts/UiQualityGate.spec.ts` | TC-VIS-001..007 | S1, S3 |

**Thứ tự với lane 07.** S1–S3 không phụ thuộc Product list. S4 tạo trước 34 ảnh của 6 màn kia. Khi 07 đã vào `dev`, phiên chính cập nhật branch từ `dev`, rồi mới tạo 6 ảnh Product list (TC-VIS-003) và chạy lại cả bộ. 07 chưa vào `dev` khi S4 xong → S4 dừng ở TC-VIS-003, không tạo ảnh từ giao diện cũ.

## 1. Changes per AC

| AC | Files (new / changed) | Change | Strings / locale keys | Loading / error / empty |
| --- | --- | --- | --- | --- |
| AC01 | `e2e/quality/Visual.spec.ts`, `e2e/quality/Baselines.spec.ts`, `e2e/quality/baselines/*.png` | `toHaveScreenshot` cho 7 màn, App shell chụp khi menu đang mở | — | Chờ nội dung thật, không chụp skeleton |
| AC02 | `e2e/quality/Screens.ts` | Bảng màn × rộng × theme, chiều cao viewport khai báo theo màn; tổng 40 ảnh | — | — |
| AC03 | `e2e/quality/Fixtures.ts`, `playwright.quality.config.ts`, `playwright.config.ts`, `tsconfig.node.json`, `docs/supporting/plan/tasks/todo/21-bundle-runtime-icons.md`, `docs/supporting/plan/tasks/todo/22-product-edit-overflow.md`, `docs/supporting/plan/README.md` | Tên dài, email dài, 1.550.000.000 ₫, tồn 0; `clock.setFixedTime`, `Asia/Ho_Chi_Minh`, `reducedMotion`, chặn service worker, icon từ `@iconify-json/lucide`, mọi request ra ngoài khác bị chặn và làm test đỏ. Config chính thêm `testIgnore: 'quality/**'` | — | — |
| AC04 | `package.json`, `package-lock.json`, `e2e/quality/Accessibility.spec.ts`, `e2e/quality/KnownViolations.ts`, `delivery.config.json`, `docs/supporting/plan/tasks/todo/20-light-contrast-and-account-menu-name.md` | `@axe-core/playwright` `^4.14.1` như các dependency khác, lockfile giữ 4.14.1 (lệch plan gốc: ghim đúng bản) (MPL-2.0, chỉ dev); tag WCAG 2 A/AA; 375 và 1280 × 2 theme. Vi phạm đã biết ghi theo màn, theme và cặp màu; cặp khác → đỏ | — | — |
| AC05 | `scripts/BundleBudget.ts`, `scripts/bundle-budget.json`, `e2e/quality/Budget.spec.ts` | Đọc manifest của Vite, cộng gzip mọi chunk import tĩnh của entry, layout và view; in bảng #01 / hôm nay / hạn mức | — | Route thiếu trong manifest → lỗi |
| AC06 | `.github/workflows/ui-quality.yml`, `e2e/quality/SummaryReporter.ts`, `package.json` | Workflow riêng, `contents: read`, container Playwright lấy phiên bản từ lockfile; bước kiểm tra `continue-on-error`, ghi step summary, tải report lên artifact. Không thêm vào required checks | — | — |
| AC07 | `docs/canonical/testing/strategy.md`, `docs/canonical/testing/runtime.md`, `docs/canonical/conventions/tooling.md`, `docs/canonical/architecture/README.md` | Quyết định E2E layout, cổng báo cáo, điều kiện chặn merge; cách chạy và tạo lại ảnh chuẩn | — | — |

`package.json` chỉ thêm script `test:quality` (axe, ngân sách và ảnh chạy chung một lệnh); `build`, `test:e2e` và `.github/workflows/ci.yml` giữ nguyên. Config chất lượng tự build ra `node_modules/.cache/ui-quality` với `--manifest`, nên `vite.config.ts` không đổi. Trên hệ điều hành khác Linux, config không chạy test ảnh, phần còn lại vẫn chạy. `knip.json` chỉ sửa nếu `npm run knip` báo config mới.

Đoạn đề xuất cho `strategy.md` (AC07, theo Q3): "E2E layout được phép cho criterion chỉ trình duyệt thật chứng minh được: vị trí, dính khi cuộn, tràn ngang, style đã tính. Test đo hình học hoặc style, không so ảnh; nằm trong spec của feature và chạy ở `test:e2e`. Bộ ảnh chuẩn chỉ phát hiện thay đổi, không làm bằng chứng `PASS` khi còn ở chế độ báo cáo."

Shared files (G1 approves each):

| File | Why the feature is not enough | Default kept | Consumers |
| --- | --- | --- | --- |
| `docs/canonical/testing/traceability.md` | Hai criterion mới (Q7) | Chỉ thêm hàng | — |
| `playwright.config.ts` | `test:e2e` không được chạy bộ báo cáo | Chỉ thêm `testIgnore` | 13 spec E2E, job `e2e` |
| `delivery.config.json` | Lý do của `a11y`, `visual` đã cũ | `gate.verification` giữ nguyên | Mọi lane, `git-policy:test` |

Hàng đề xuất (Q7), trạng thái đầu `Not assessed`:

| Criterion | Scenario và kết quả quan sát được | Tầng |
| --- | --- | --- |
| CMS-UI-07.a | Login, Dashboard, Product list, Product edit, Category tree, Order detail và menu mobile khớp ảnh chuẩn ở 375/768/1280, light và dark | E |
| CMS-UI-07.b | Các màn trên không có vi phạm axe WCAG 2 A/AA ở light và dark | E |

07.b giữ `PARTIAL` khi còn vi phạm đã biết.

## 2. Tests per AC

Test design: `.delivery/01-13-quality-gates/test-design.json`.

| AC | Unit / component (file: case) | E2E (TC: case) | Visual | Real API |
| --- | --- | --- | --- | --- |
| AC01 | `e2e/quality/Baselines.spec.ts`: đủ file ảnh chuẩn, không thừa | TC-VIS-001: Login; TC-VIS-002: Dashboard; TC-VIS-003: Product list; TC-VIS-004: Product edit; TC-VIS-005: Category tree; TC-VIS-006: Order detail; TC-VIS-007: menu mobile đang mở | — | — |
| AC02 | `scripts/UiQualityGate.spec.ts`: ma trận đúng 40 tổ hợp, không trùng tên; App shell không có 1280 | TC-VIS-001..007 lặp theo rộng và theme, tên test ghi `at 375px in dark` | — | — |
| AC03 | `scripts/UiQualityGate.spec.ts`: phản hồi icon tại chỗ có đủ icon được hỏi, icon lạ nằm trong `not_found` | TC-FIX-001: mọi màn dựng xong mà không gọi ra ngoài, không lỗi trang, không tràn ngang | — | — |
| AC04 | `scripts/UiQualityGate.spec.ts`: so vi phạm với danh sách đã biết: cặp màu đã biết, cặp mới, rule mới, cặp đã hết; nút tài khoản chỉ được bỏ qua một lần, đúng rule | TC-AXE-001..007: mỗi màn không có vi phạm mới; vi phạm đã biết hiện trong report | — | — |
| AC05 | `scripts/BundleBudget.spec.ts`: dưới, bằng và vượt hạn mức; chunk dùng chung chỉ tính một lần; route thiếu báo lỗi | TC-BUD-001: 6 route của bản build đang chạy nằm trong hạn mức, report có bảng so với #01 | — | — |
| AC06 | `scripts/UiQualityGate.spec.ts`: config E2E chính bỏ qua `e2e/quality`; `ci.yml` không gọi `test:quality`; bước kiểm tra trong `ui-quality.yml` có `continue-on-error` | TC-FIX-001 có trong `test:quality`, không có trong `npx playwright test --list` | — | — |
| AC07 | `scripts/UiQualityGate.spec.ts`: spec layout cũ vẫn thuộc config E2E chính. `docs:check` và review cho phần chữ | `e2e/OrderDetail.spec.ts` và `e2e/ProductEditor.spec.ts` chạy lại, không sửa | — | — |

Cột Visual trống vì capability `visual` đang tắt; TC-VIS chạy bằng `npm run test:quality`. Bước `e2e` của gate chạy các spec cũ, gồm `e2e/UiAudit.spec.ts` và `e2e/Smoke.spec.ts`; kết quả bộ chất lượng vào evidence qua `collect-evidence --results`. Mã TC viết nguyên văn trong `Screens.ts` để `check-ac-trace` tìm thấy. Trạng thái xanh của workflow khi có check đỏ chỉ chứng minh được trên CI sau khi mở PR.

## 3. Test data (capability `real-api`)

Không cần: mọi AC là `local`, dữ liệu nằm trong `Fixtures.ts`. Kiểm trên trình duyệt: người xem duyệt từng ảnh chuẩn một lần trước khi S4 xanh; giao diện app không đổi.

## 4. Shared-environment writes (approved at G1)

Không có trên Backend. Việc cần user đồng ý: tải `mcr.microsoft.com/playwright:v1.66.0-noble` (999 MB nén) về máy và cài `@axe-core/playwright`.

## 5. External requests

Không có.

## 6. Test → evidence map

`.delivery/01-13-quality-gates/evidence-map.json`.
