# 01-10-product-editor-reference: Product editor làm reference cho archetype Form — Spec

|  |  |
| --- | --- |
| Ticket | [01-10-product-editor-reference](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/10-product-editor-reference.md) |
| Linked docs | spec.md thư mục 01 (1e3a0e7b) / guide.md (383e42b6) / DESIGN.md@b52f55e (588bf922) |
| API contract | — (không đổi endpoint) |
| External status | — |

## 1. What the ticket does

Màn sửa và tạo Product thành reference cho archetype Form: điều hướng giữa các phần, validation summary, action bar dính, label/help/error nhất quán theo `DESIGN.md`. Archetype Form được thêm vào `DESIGN.md` mục Layout để Category, Promotion và Settings kế thừa sau. Chỉ đổi UI trong CMS, không đổi Backend.

Ngoài phạm vi: rollout sang Category, Promotion, Settings (sau khi duyệt); đổi business flow hay API Contract; Storefront, Figma, màu brand; E2E với Backend thật; screenshot/axe (ticket 13).

Phạm vi mở rộng theo yêu cầu user (2026-12-17, `state.userRequested`): mọi thay đổi chưa commit trên `docs/testing-strategy` đi cùng PR này: danh sách Product (vùng issue 07), cây và panel Danh mục (vùng issue 11), sửa `docs/canonical/*`, `DESIGN.md`, i18n, `e2e/UiAudit.spec.ts`. Nhánh tạo từ HEAD `b52f55e`, nên PR mang theo cả `d771153 docs(testing)`.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Form dài có section navigation (nhảy nhanh tới phần cần sửa) | local | — | Tab info/biến thể/ảnh/giá KM, đồng bộ `?tab=` | ProductEditView | — |
| AC02 | Validation summary: submit lỗi thì có summary và focus vào lỗi đầu tiên | local | — | Component summary + focus field lỗi đầu | ProductInfoForm (tạo + sửa) | — |
| AC03 | Action bar dính: lưu được từ bất kỳ vị trí nào trong form | local | — | `FormActions` sticky, không tràn viewport 375px | ProductInfoForm | — |
| AC04 | Label/help/error theo `DESIGN.md`, đặt nhất quán | local | — | `UFormField` label/help/error, không class màu lỗi trong .vue | ProductInfoForm, biến thể, giá KM | — |
| AC05 | Bổ sung archetype Form vào `DESIGN.md` mục Layout | local (existing) | — | Dòng Form: section nav + summary + action bar dính + luật help | DESIGN.md | — |
| AC06 | Test: ProductForm spec cho validation summary focus vào lỗi đầu tiên | local | — | Component test qua `renderWithPlugins()`, query role/name | spec cạnh view | — |

To code: AC01–AC06. External: none.

Traceability: chưa có criterion cho AC01–AC03, AC06. Liên quan: CMS-FORM-01.a (draft dirty không bị refetch ghi đè), CMS-PRD-01.a, CMS-PRD-01.b, CMS-PRD-03.a (lỗi validation đúng field). Đề xuất mới: CMS-FORM-02.a (summary và focus lỗi đầu, AC02) và CMS-FORM-02.b (action bar dính, AC03) (Q7; tách ở review r1 vì luật traceability không gộp hai hành vi vào một criterion).

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| — | — | Không đổi. Lỗi 422 vẫn qua `applyApiErrorToForm` | AC02 |

New errors to handle: none. Lỗi field từ API 422 cũng vào summary như lỗi schema.

## 4. Screens / modules

- **ProductEditView**: header (badge, publish/archive), alert "cần biến thể", tab info / biến thể / ảnh / giá KM (giá KM chỉ khi `sales.canView`). Tab đang mở nằm trên URL.
- **ProductCreateView**: chỉ có ProductInfoForm, không tab.
- **ProductInfoForm**: summary ở đầu form, chỉ hiện sau submit lỗi và ẩn khi hết lỗi. Hai FormSection. `FormActions` dính đáy, ẩn khi read-only.
- Loading / error / empty giữ `LoadingState` / `ErrorState` như hiện tại.

## 5. Questions and decisions

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Section nav dạng nào | a) UTabs (working tree) b) UNavigationMenu nhảy section trên trang dài | a: giữ UTabs, ghi/đọc `?tab=` cả `sale`; đúng câu DESIGN mới | a: UTabs, đọc/ghi ?tab= kể cả sale | user, G1 2026-12-17 | no |
| Q2 | AC02 | Summary cho form nào | a) chỉ ProductInfoForm (tạo + sửa) b) cả form biến thể, giá KM | a: form dài là InfoForm; biến thể, giá KM là form inline ngắn | a: chỉ ProductInfoForm (tạo + sửa) | user, G1 2026-12-17 | no |
| Q3 | AC02 | Summary đặt ở đâu | a) component mới trong `src/shared/components/form/` b) riêng trong products | a: shared, Category/Promotion/Settings kế thừa; code mới, không đổi hành vi cũ | a: FormErrorSummary + focusFirstError trong src/shared | user, G1 2026-12-17 | no |
| Q4 | AC03 | Action bar dính làm thế nào | Dùng `FormActions` sẵn có (sticky bottom-0) | Dùng lại, kiểm 375px và 1280px trên trình duyệt | Dùng lại `FormActions` | default: narrowest style fix; FormActions.vue L11 | no |
| Q5 | AC04 | DESIGN chưa có luật help text | a) prop `help` của UFormField b) text tự viết dưới field | a: `UFormField help`, ghi luật vào archetype Form | a: UFormField help, luật ghi vào archetype Form | user, G1 2026-12-17 | no |
| Q6 | AC06 | Không có `ProductForm` | a) `ProductCreateView.spec.ts` mới b) thêm vào `ProductEditView.spec.ts` | a: submit form trống → summary hiện, focus field Tên | a: ProductCreateView.spec.ts mới | user, G1 2026-12-17 | no |
| Q7 | AC02, AC03 | Criterion traceability | Thêm CMS-FORM-02.a `Not assessed` | Thêm: "Submit lỗi hiện validation summary, focus lỗi đầu; action bar dính" | Thêm CMS-FORM-02.a, Not assessed | user, G1 2026-12-17 | no |
| Q8 | — | Phạm vi mở rộng (07, 11, docs) có đóng issue 07, 11 không | a) chỉ ghi report, issue 07/11 giữ nguyên status b) đánh dấu done | a: 07 cần người duyệt; 11 chưa giao theo AC của nó | a: chỉ ghi report, issue 07/11 giữ status | user, G1 2026-12-17 | no |

New glossary terms: none (validation summary, action bar là từ UI, không phải thuật ngữ nghiệp vụ).
