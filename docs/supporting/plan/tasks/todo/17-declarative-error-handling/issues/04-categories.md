# 04: categories

Status: done

**Blocked by:** 01

- [x] Lưu: `409 → field name (categories.nameTaken)`.
- [x] Xoá: `409 → state deleteBlocked`.
- [x] Bỏ `try/catch` trong `useCategoryEditor`.

## Comments

- 2026-12-20: AC01–AC03 đã xác minh. `npm test -- src/modules/categories/CategoryCreateView.spec.ts src/modules/categories/CategoryEditView.spec.ts` — 6 passed; `PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/17-04-categories/logs/e2e.json npx playwright test --reporter=list,json e2e/CategoryTree.spec.ts --workers=1` — 9 passed. `dt slice-gate --key 17-04-categories --label verify --trace --specs e2e/CategoryTree.spec.ts` — GATE GREEN; `dt check-verification --key 17-04-categories` — VERIFICATION OK. Review round — GATE GREEN; `dt check-report --key 17-04-categories` — REPORT OK. Chromium route-mock E2E đã kiểm tra, gồm move-menu ở 375px và 1280px. Traceability CMS-CAT-03.a/b/c được cập nhật. Không chạy Real API vì thay đổi chỉ map cách hiển thị lỗi theo Contract; không phụ thuộc dữ liệu/persistence Backend. Không có migration.

## Kết quả

- Đã khai báo cách hiển thị lỗi cho mutation tạo/sửa/xoá danh mục và loại bỏ xử lý lỗi cục bộ khỏi `useCategoryEditor`.
- PR #200: https://github.com/LuongCongThanh/fashion-store-cms/pull/200.
- Chưa xác minh với Real API; không có thay đổi contract hay migration.
