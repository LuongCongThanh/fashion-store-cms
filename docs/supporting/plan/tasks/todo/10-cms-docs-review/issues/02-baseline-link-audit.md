# 02: Ghi nhận baseline và kiểm kê liên kết lỗi

**What to build:** Người thực hiện có được ảnh chụp đáng tin cậy về tình trạng tài liệu trước khi chỉnh sửa, gồm lỗi link/anchor và đích cần đối chiếu trong workspace.

**Blocked by:** None (can start immediately).

**Status:** done

- [x] Ghi commit CMS được kiểm tra và chạy `npm run docs:check` trước khi sửa các tài liệu mục tiêu.
- [x] Ghi đầy đủ kết quả baseline; xác minh lại con số 30 lỗi được nêu trong kế hoạch thay vì mặc định con số đó còn đúng.
- [x] Phân loại lỗi link/anchor theo tài liệu và kiểm tra đích tương ứng trong cây CMS, Backend, Storefront hoặc workspace.
- [x] Ghi danh sách lỗi và đích dự kiến trong ticket này; chưa sửa các tài liệu được dành cho ticket sau.
- [x] Checker chạy được sau khi cài dependencies; không cần kiểm tra thay thế.

## Kết quả baseline (trước khi sửa tài liệu)

- CMS commit: `bafc564c7abe94c2b9ce60030630c51435f47361`.
- Worktree: `C:\Users\SMD415 - ThanhLuong\AppData\Local\Temp\cms-10-02-baseline`, branch `docs/10-02-baseline-link-audit`; nhánh bắt đầu từ integration branch `docs/10-cms-docs-review` tại cùng commit.
- Lần chạy đầu `npm run docs:check` không khởi động vì thiếu `tsx` (`'tsx' is not recognized as an internal or external command`). Chạy `npm ci` trong worktree, sau đó chạy lại checker thành công.
- Chạy `npm run docs:check` ngay trong worktree trả exit 0: `Kiểm tra tài liệu: không có link hoặc anchor gãy.` Đây chỉ là kết quả trong checkout CMS độc lập: thư mục cha của worktree không có `be-demo`/`fe-ecommerce-nike-style`, nên checker bỏ qua các đích ngoài repo chưa có.
- Để kiểm tra baseline liên repo như kế hoạch yêu cầu, trước khi sửa tài liệu chạy `npm run docs:check -- 'E:\my-doc\project\FT\fashion-store\cms'` từ worktree. Lệnh dùng cùng checker trên CMS checkout được chỉ định trong yêu cầu, nơi có các checkout Backend, Storefront và workspace cạnh nhau; HEAD CMS vẫn là `bafc564`. Main checkout có thay đổi/untracked docs của effort này; chỉ đọc, không chỉnh sửa. Kết quả exit 1: `Kiểm tra tài liệu thất bại (30)`. Vì vậy con số 30 được xác nhận trong workspace context; không tuyên bố checker baseline đạt.
- Cả 30 chẩn đoán đều là `không tìm thấy` đích link tương đối theo đường dẫn cũ; không có lỗi anchor. Kết quả được chia thành 21 link Backend và 9 link Storefront. Các file đích hiện có ở các đường dẫn mới bên dưới, ngoại trừ việc các đường dẫn cũ đang được kiểm tra vẫn không còn hợp lệ. Không sửa link trong ticket baseline này.

## Danh sách chẩn đoán và đích hiện tại

Checker không cung cấp số dòng; nhóm theo file nguồn và giữ số lần xuất hiện để tổng đếm khớp 30.

| File nguồn CMS | Số lỗi | Link lỗi theo checker → đích đã kiểm tra trong tài liệu hiện tại |
| --- | ---: | --- |
| `docs/canonical/adr/0005-backend-code-in-owning-module.md` | 2 | `../../../../fe-ecommerce-nike-style/docs/adr/0004-backend-code-shared-or-module.md` → `fe-ecommerce-nike-style/docs/canonical/adr/0004-backend-code-shared-or-module.md`; `../../../../fe-ecommerce-nike-style/docs/adr/0005-one-endpoint-list-request-functions-in-routes.md` → `fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md`. |
| `docs/supporting/archive/architecture-research/evidence.md` | 2 | `../../../../../fe-ecommerce-nike-style/docs/research/nextjs-naming-conventions.md` → `fe-ecommerce-nike-style/docs/supporting/research/nextjs-naming-conventions.md`; `../../../../../fe-ecommerce-nike-style/docs/research/nextjs-storefront-structure.md` → `fe-ecommerce-nike-style/docs/supporting/research/nextjs-storefront-structure.md`. |
| `docs/supporting/archive/initiatives/integrations-layout/issues/03-module-api-shape.md` | 1 | `../../../../../../../fe-ecommerce-nike-style/docs/adr/0005-one-endpoint-list-request-functions-in-routes.md` → `fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md`. |
| `docs/supporting/archive/initiatives/integrations-layout/issues/04-boundaries-and-dto.md` | 2 | `../../../../../../../fe-ecommerce-nike-style/docs/adr/0005-one-endpoint-list-request-functions-in-routes.md` (2 occurrences) → `fe-ecommerce-nike-style/docs/canonical/adr/0005-one-endpoint-list-request-functions-in-routes.md`. |
| `docs/supporting/archive/initiatives/integrations-layout/map.md` | 1 | `../../../../../../fe-ecommerce-nike-style/docs/adr/0004-backend-code-shared-or-module.md` → `fe-ecommerce-nike-style/docs/canonical/adr/0004-backend-code-shared-or-module.md`. |
| `docs/supporting/plan/initiatives/category-end-to-end/issues/03-slug-lifecycle.md` | 1 | `../../../../../../../be-demo/docs/plan/tasks/done/24-category-content/spec.md` → `be-demo/docs/supporting/plan/tasks/done/24-category-content/spec.md`. |
| `docs/supporting/plan/initiatives/category-end-to-end/issues/06-handoff-acceptance.md` | 1 | `../../../../../../../be-demo/docs/plan/tasks/done/24-category-content/spec.md` → `be-demo/docs/supporting/plan/tasks/done/24-category-content/spec.md`. |
| `docs/supporting/plan/initiatives/category-end-to-end/map.md` | 7 | `../../../../../../be-demo/docs/plan/tasks/done/05-nested-categories/spec.md` → `be-demo/docs/supporting/plan/tasks/done/05-nested-categories/spec.md`; `../../../../../../be-demo/docs/adr/0001-category-delete-restrict.md` → `be-demo/docs/canonical/adr/0001-category-delete-restrict.md`; `../../../../../../be-demo/docs/business/04-business-rules.md` → `be-demo/docs/canonical/business/04-business-rules.md`; `../../../../../../fe-ecommerce-nike-style/docs/plan/tasks/done/01-category-breadcrumb-trail/spec.md` → `fe-ecommerce-nike-style/docs/supporting/plan/tasks/done/01-category-breadcrumb-trail/spec.md`; `../../../../../../be-demo/docs/plan/tasks/done/24-category-content/spec.md` (2 occurrences) → `be-demo/docs/supporting/plan/tasks/done/24-category-content/spec.md`; `../../../../../../be-demo/docs/plan/tasks/done/24-category-content/report.md` → `be-demo/docs/supporting/plan/tasks/done/24-category-content/report.md`. |
| `docs/supporting/plan/tasks/done/06-cms-architecture-design/guide.md` | 1 | `../../../../../../../be-demo/docs/business/04-business-rules.md` → `be-demo/docs/canonical/business/04-business-rules.md`. |
| `docs/supporting/research/cms-architecture/boundaries.md` | 10 | `../../../../../be-demo/docs/business/01-vision-scope.md` (2 occurrences) → `be-demo/docs/canonical/business/01-vision-scope.md`; `../../../../../be-demo/docs/business/02-actors-permissions.md` (2) → `be-demo/docs/canonical/business/02-actors-permissions.md`; `../../../../../be-demo/docs/business/03-user-stories.md` (1) → `be-demo/docs/canonical/business/03-user-stories.md`; `../../../../../be-demo/docs/business/04-business-rules.md` (2) → `be-demo/docs/canonical/business/04-business-rules.md`; `../../../../../be-demo/docs/business/05-order-lifecycle.md` (1) → `be-demo/docs/canonical/business/05-order-lifecycle.md`; `../../../../../be-demo/docs/business/06-compliance.md` (2) → `be-demo/docs/canonical/business/06-compliance.md`. |
| `docs/supporting/research/cms-architecture/runtime-and-delivery.md` | 2 | `../../../../../be-demo/docs/business/04-business-rules.md` → `be-demo/docs/canonical/business/04-business-rules.md`; `../../../../../be-demo/docs/business/02-actors-permissions.md` → `be-demo/docs/canonical/business/02-actors-permissions.md`. |
| **Tổng** | **30** | **21 Backend + 9 Storefront; 0 lỗi anchor.** |

Đã xác minh sự hiện diện của các đích mới nêu trên trong cây tài liệu Backend và Storefront hiện có. Workspace `docs/` cũng tồn tại; không có đích workspace trong 30 chẩn đoán. CMS-local check không báo link hoặc anchor nội repo gãy. Các link cũ cần được cập nhật hoặc giải trình ở ticket sửa link; đây là ảnh chụp baseline, không phải xác nhận tất cả link hiện hợp lệ.
