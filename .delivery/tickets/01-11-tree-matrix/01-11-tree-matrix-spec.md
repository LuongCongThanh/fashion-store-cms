# 01-11-tree-matrix: Sắp xếp cây Category bằng bàn phím — Spec

|  |  |
| --- | --- |
| Ticket | [01-11-tree-matrix](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/11-tree-matrix.md) |
| Linked docs | spec.md thư mục 01 (1e3a0e7b), user story 44 / DESIGN.md (d285e12d) |
| API contract | openapi-v0.14.1, `PATCH /admin/categories/{id}` (không đổi) |
| External status | — |

## 1. What the ticket does

Người có quyền `CATALOG_CATEGORY_MANAGE` sắp xếp được Category bằng bàn phím hoặc menu trên từng dòng, không bắt buộc kéo-thả. Hôm nay kéo-thả chỉ đổi `parentId`; đổi thứ tự cùng cấp phải mở form sửa từng Category. Chỉ đổi UI trong CMS, Backend đã nhận `parentId` và `sortOrder`.

Ngoài phạm vi: permission matrix (màn đã bị xoá cùng module `roles` ở #185, user bỏ khỏi ticket 2026-12-17); đổi API Contract; kéo-thả để đổi thứ tự cùng cấp.

Nhánh xếp chồng trên `feature/01-10-product-editor-reference` (PR #190), vì PR đó viết lại `CategoryTree.vue`.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Category tree: thêm cách sắp xếp bằng bàn phím/menu thay cho kéo-thả | local | Lưu `parentId`, `sortOrder` | Menu ⋯ mỗi dòng: lên, xuống, vào trong, ra ngoài | CategoryListView, CategoryTree | — |
| AC02 | Test: spec cho di chuyển category bằng bàn phím | local | — | Component test và E2E thao tác chỉ bằng bàn phím | CategoryListView.spec.ts, e2e | — |

To code: AC01, AC02. External: none.

Traceability: CMS-CAT-01.a (không tạo cycle) liên quan một phần. Đề xuất mới: CMS-CAT-02.a (Q6).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| `PATCH /admin/categories/{id}` | — | Không đổi contract; CMS gửi thêm `sortOrder` khi di chuyển bằng menu | AC01 |

New errors to handle: none. Lỗi di chuyển vẫn toast theo `errorContext.categories.move`, cây hoàn tác rồi đọc lại.

## 4. Screens / modules

- **CategoryTree**: menu ⋯ chỉ hiện khi có quyền ghi và không đang tìm kiếm (giống kéo-thả). Mục không áp dụng được thì ẩn: "lên" ở dòng đầu, "xuống" ở dòng cuối, "vào trong" khi không có dòng cùng cấp phía trên, "ra ngoài" ở cấp gốc.
- Sau khi di chuyển, focus ở lại nút menu của đúng Category; trình đọc màn hình nghe vị trí mới.
- Loading / error / empty của màn giữ nguyên.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Menu có những thao tác nào | a) lên, xuống, vào trong, ra ngoài b) chỉ lên, xuống | a: kéo-thả đổi được cấp nên bàn phím cũng phải đổi được | a: lên, xuống, vào trong, ra ngoài | user, G1 2026-12-17 | no |
| Q2 | AC01 | Có thêm phím tắt không | a) chỉ menu ⋯ b) menu + Alt+mũi tên trên dòng | a: menu đã dùng được bằng Tab, Enter, mũi tên | a: chỉ menu ⋯ | user, G1 2026-12-17 | no |
| Q3 | AC01 | Nhiều `sortOrder` trùng nhau (mặc định 0) | a) chỉ PATCH dòng phải đổi số, tuần tự b) chỉ đổi 2 dòng | a: đổi 2 dòng cùng số 0 thì thứ tự không đổi | a: chỉ PATCH dòng phải đổi số, tuần tự | user, G1 2026-12-17 | no |
| Q4 | AC01 | Có bỏ kéo-thả không | a) giữ b) bỏ | a: story 44 chỉ yêu cầu không bắt buộc dùng chuột | a: giữ kéo-thả, hành vi không đổi | default: shipped behaviour stands; spec.md story 44 | no |
| Q5 | AC01 | Permission matrix | a) bỏ b) tách issue c) bảng chỉ đọc | a: màn và endpoint role không còn | a: bỏ khỏi ticket | user, 2026-12-17 | no |
| Q6 | AC01 | Criterion traceability | Thêm CMS-CAT-02.a | Di chuyển bằng menu/bàn phím; lỗi thì hoàn tác | Thêm CMS-CAT-02.a, Not assessed cho tới khi test xanh | user, G1 2026-12-17 | no |
| Q7 | AC01 | Kiểm với Backend local | a) bật be-demo, duyệt ghi b) chỉ API mock | a: nhiều PATCH liên tiếp cần kiểm thật một lần | a: kiểm be-demo local, được PATCH rồi trả lại giá trị cũ | user, G1 2026-12-17 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: lite. One slice `S1`.

| AC | Files (new / changed) | Change | Unit / component tests | E2E | Visual | Real API |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | `src/modules/categories/lib/schemas/categoryTree.ts`, `src/modules/categories/lib/queries/useCategoryMutations.ts`, `src/modules/categories/lib/components/CategoryTree.vue`, `src/modules/categories/CategoryListView.vue`, `src/i18n/locales/vi.json`, `src/i18n/locales/en.json`, `docs/canonical/testing/traceability.md`, `docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/11-tree-matrix.md`, `docs/supporting/plan/README.md` | Hàm thuần tính các PATCH; mutation cập nhật lạc quan, hoàn tác khi lỗi; menu dùng `RowActions` có sẵn | `src/modules/categories/lib/schemas/categoryTree.spec.ts` | `e2e/CategoryTree.spec.ts` TC-TREE-001, TC-TREE-002 | — | — |
| AC02 | `src/modules/categories/CategoryListView.spec.ts`, `e2e/CategoryTree.spec.ts` | Mở menu và chọn bằng phím; kiểm request, thứ tự, focus, hoàn tác, quyền | `src/modules/categories/CategoryListView.spec.ts` | `e2e/CategoryTree.spec.ts` TC-TREE-001 | — | — |

Cases: TC-TREE-001 (chỉ bàn phím: đưa Category lên trên, focus ở lại nút menu); TC-TREE-002 (PATCH lỗi: thứ tự quay lại, có toast). Cột cuối rộng thêm (9rem, từ `sm` 11rem) để đủ chỗ nút ⋯; E2E kiểm hàng không tràn ở 375px và 1280px.

Giới hạn: PATCH sau lỗi thì PATCH trước đã lưu; CMS báo lỗi và hiện đúng thứ tự Backend đang giữ.

Strings / locale keys (vi + en): `categories.rowActions`, `moveUp`, `moveDown`, `moveIn`, `moveOut`, `moved`. Shared files: chỉ hai file locale và `traceability.md`; `RowActions` dùng lại, không sửa. Shared-environment writes: none (chỉ be-demo local, Q7).
