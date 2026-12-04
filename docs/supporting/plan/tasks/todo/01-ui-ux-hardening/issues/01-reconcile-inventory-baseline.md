# 01 — Phase 0: reconcile inventory + baseline

Status: done
Blocked by: —

Work Item: `P0-FND-CMS-UI01` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

Đối chiếu `docs/supporting/archive/cms-initial-build/catalog/README.md` với code. Mỗi mục được đánh dấu `implemented` / `partial` / `missing` / `backlog`; visual rule thì trỏ sang `DESIGN.md` thay vì chép lại.

Đo baseline:

- Kích thước route chunk (`npm run analyze`).
- Danh sách control tự viết và style cục bộ đang lệch `DESIGN.md`.

Chưa thêm CI gate.

Kết quả: inventory cập nhật + `baseline.md` (route → chunk KB; danh sách lệch, phân loại design-system gap / shared-pattern gap / feature gap).

## Comments

### 02/12/2026 — report

- [`inventory.md`](../inventory.md): mọi trang (catalog chương 4, gồm backlog chương 5) và component (chương 1, 4) đối chiếu với route và file thật, đánh dấu `implemented`/`partial`/`missing`/`backlog`. Missing: `ProductDetailView` (route chuyển sang edit), settings localization, `ProductSeoFields`. Partial: dashboard (chỉ widget products có API), orders, customers, inventory, store settings (ẩn, chưa có contract), media, `CategorySelector`, `ProductForm` theo section.
- [`baseline.md`](../baseline.md): kích thước chunk của 32 route (`npm run analyze`) cùng 3 chunk dùng chung; 5 chỗ lệch DESIGN.md phân loại design-system gap (1), shared-pattern gap (2), feature gap (1), chấp nhận (1). Visual rule trỏ sang `DESIGN.md`, không chép lại.
- Chưa thêm CI gate.
- Lệnh: `npm run analyze`, `git grep` trên `src/**/*.vue` (control tự viết, màu thô/hex, `dark:`, `rounded-xl`, `space-y-5`, `<style>`, `style=`, `format.money/number` không `tabular-nums`), `git ls-files` cho từng component của catalog; `npm run docs:check`, `format:check` đạt.
