# Hoàn thiện category xuyên suốt BE, CMS và store

Labels: wayfinder:map

## Destination

Chốt đặc tả và lộ trình hoàn thiện luồng category BE → CMS quản trị → store điều hướng, hiển thị và lọc sản phẩm, tái sử dụng phần đã có. Đích đạt khi không còn quyết định chặn việc viết các delivery spec ở từng repo.

## Notes

- Người dùng xác nhận phạm vi hoàn thiện luồng hiện có ngày 2026-11-19.
- Phiên charting ban đầu chỉ lập kế hoạch. Ngày 2026-11-19 người dùng yêu cầu hoàn plan và implement BE; cho phép lập delivery spec, sửa BE và kiểm tra trong phạm vi category. CMS/store chỉ cập nhật tracker, không sửa ứng dụng.
- Map này do tracker CMS quản lý như bối cảnh tích hợp sản phẩm, không phải tracker dùng chung hay delivery runner. Công việc của CMS thuộc tracker CMS; Backend Contract và business rules vẫn thuộc Backend.
- Mỗi phiên tiếp theo đọc skill wayfinder, grilling và domain-modeling; đọc AGENTS.md của repo bị ảnh hưởng. Domain nghiệp vụ do BE sở hữu.
- Ticket chỉ có label Wayfinder; open + chưa claim + mọi blocker resolved tạo frontier. Đã resolve mô hình, phạm vi nội dung và slug; các xác nhận khác của phiên BE ghi trong ticket tương ứng, giữ mở theo quy tắc mỗi phiên một resolution.
- Trả lời của người dùng trong các câu hỏi đang mở phải được ghi nhận trước khi resolve; đề xuất trong ticket không phải quyết định.
- Hiện trạng tại thời điểm charting, chưa phải kết luận nghiệm thu: BE đã có CRUD/tree và visibility; CMS có CRUD/tree/move parent; store có tree, category page và breadcrumb. Không tạo lại các phần này nếu không tìm được gap.
- Bằng chứng: [BE nested categories](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/supporting/plan/tasks/done/05-nested-categories/spec.md), [quy tắc xóa](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/adr/0001-category-delete-restrict.md), [business rules](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/business/04-business-rules.md), [domain glossary](https://github.com/LuongCongThanh/be-demo/blob/dev/GLOSSARY.md), [CMS tree](../../../../../src/modules/categories/lib/components/CategoryTree.vue), [CMS schema](../../../../../src/modules/categories/lib/schemas/category.schema.ts), [store breadcrumb](https://github.com/LuongCongThanh/store/blob/dev/docs/supporting/plan/tasks/done/01-category-breadcrumb-trail/spec.md).
- Đường dẫn CMS source trong Notes được tính từ map; tất cả facts là static inspection, chưa kiểm tra runtime hay chạy test.
- Hướng bàn giao dự kiến sau khi chốt các ticket: BE contract/rules → CMS management → store integration → nghiệm thu xuyên suốt. Đây là thứ tự phối hợp, không phải delivery backlog đã được duyệt.

- 2026-12-01: đóng 04, 05, 07 theo các quyết định đã ghi ngày 2026-11-19 trong "Implementation handoff" (ba ticket chỉ còn mở vì quy tắc một resolution mỗi phiên). 06 nay đã hết blocker và là frontier.
- Kết quả phiên BE: [spec/contract](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/supporting/plan/tasks/done/24-category-content/spec.md), [report kiểm chứng](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/supporting/plan/tasks/done/24-category-content/report.md). Chưa nghiệm thu UI xuyên ba repo.

## Decisions so far

- [Chốt mô hình category và phạm vi bản hoàn thiện](issues/01-taxonomy-scope.md): người dùng xác nhận giữ mô hình và quy tắc hiện tại.

- [Chốt trải nghiệm category trên store và nội dung CMS](issues/02-store-content-scope.md): gồm bản dịch tên category và hai ảnh tùy chọn trong bản hoàn thiện.

- [Chốt vòng đời slug và URL category](issues/03-slug-lifecycle.md): slug chung vi/en ổn định sau tạo, không đổi khi rename/move.

- [Chốt hợp đồng hiển thị category và lọc sản phẩm](issues/04-visibility-product-contract.md): ẩn cha thì cả nhánh 404 và không lọc được; Sản phẩm vẫn có thể hiện ở search/all-products. Quyết định 2026-11-19, đóng 2026-12-01.

- [Chốt thao tác quản trị và sắp xếp category](issues/05-cms-management.md): giữ `sortOrder` và kéo đổi cha, không batch reorder. Quyết định 2026-11-19, đóng 2026-12-01.

- [Chốt vận hành tự dịch tên category](issues/07-translation-lifecycle.md): Google Translation v2, `PENDING`/`FAILED`/`REVIEW`, backfill khi bật key. Quyết định 2026-11-19, đóng 2026-12-01; bật key khi ra mắt là Release Gate cần quyết định trước rollout.

## Not yet specified

- Nghiệm thu consumer CMS/store: locale trên request/cache key, UI sửa bản Anh và trạng thái/retry, upload/chọn ảnh, fallback/crop ở các breakpoint. BE đã giữ hai ảnh tùy chọn, không áp tỉ lệ bắt buộc.
- Delivery CMS/store và rollout/cache invalidation cụ thể thuộc phiên tiếp theo. Hợp đồng, migration additive, thứ tự rollout và test BE đã ghi tại [Hoàn thiện hợp đồng category cho CMS và store](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/supporting/plan/tasks/done/24-category-content/spec.md).

## Out of scope

- Deploy, tạo PR và thay ứng dụng CMS/store trong phiên BE này. Giới hạn charting ban đầu đã được người dùng mở rộng để triển khai BE.
- Viết lại toàn bộ catalog hoặc mở rộng nghiệp vụ ngoài category. Ảnh/banner và bản dịch tên category đã được xác nhận trong phạm vi; chi tiết ở ticket nội dung CMS/store.
