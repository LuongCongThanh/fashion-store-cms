# 10 — Phase 4.2: Product editor làm reference cho archetype Form

Status: done
PR: #190
Blocked by: 04, 06

Form dài: section navigation, validation summary, action bar dính, label/help/error theo `DESIGN.md`. Bổ sung archetype Form vào `DESIGN.md` mục Layout.

Sau khi duyệt thì Category, Promotion và Settings kế thừa.

Test: ProductForm spec cho validation summary focus vào lỗi đầu tiên.

## Comments

- 2026-11-09: Section nav và card form: `UNavigationMenu` + `UPageCard` + `UForm`/`UFormField` theo cách ghép của `settings/*` trong template.
- 2026-12-17: Giao qua `delivering-tickets` (key `01-10-product-editor-reference`, nhánh `feature/01-10-product-editor-reference`). Section nav dùng `UTabs` đồng bộ `?tab=` thay cho `UNavigationMenu` (G1). Lệnh đã chạy, kết quả thật: `dt slice-gate --label review-r1 --trace --specs e2e/ProductEditor.spec.ts,e2e/UiAudit.spec.ts` GREEN (lint, typecheck, test, e2e 10/10, i18n, `docs:check`, `agents:check`, `git-policy:test`, build, scope, ac-trace). Browser check trên be-demo local (Admin): `?tab=` và phím mũi tên, validation summary + focus ô Tên, action bar ở 375px và 1280px, vi/en, light/dark; list Product và cây Danh mục hiển thị đúng. Traceability: thêm CMS-FORM-02.a, CMS-FORM-02.b (`Not assessed`). PR mang theo cả việc list Product, cây Danh mục và tài liệu theo yêu cầu user; các vi phạm DESIGN trong phần đó để follow-up ở issue 07, 11.

## Kết quả

- Đã làm: tab trang sửa Product đồng bộ `?tab=`; validation summary (`FormErrorSummary`, `focusFirstError` trong `src/shared`) focus vào lỗi đầu tiên, kể cả lỗi 422; action bar dính trong viewport; label/help/error qua `UFormField` ở form thông tin, bảng biến thể và giá khuyến mãi; archetype Form trong `DESIGN.md`. PR [#190](https://github.com/LuongCongThanh/fashion-store-cms/pull/190).
- Bằng chứng: unit/component, E2E TC-PEF-001..004, browser check trên be-demo local (Admin, vi/en, light/dark). Traceability: CMS-FORM-02.a, CMS-FORM-02.b (`Not assessed`).
- Chưa kiểm: vai Quản lý shop; action bar khi cuộn giữa form; URL giữ `?tab=sale` khi không có quyền. Vi phạm DESIGN trong phần list Product và Danh mục mang theo PR này để follow-up ở issue 07, 11.
