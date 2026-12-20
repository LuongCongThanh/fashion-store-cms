# 04: categories

Status: in-progress

**Blocked by:** 01

- [ ] Lưu: `409 → field name (categories.nameTaken)`.
- [ ] Xoá: `409 → state deleteBlocked`.
- [ ] Bỏ `try/catch` trong `useCategoryEditor`.

## Comments

- 2026-12-20: AC01–AC03 đã xác minh. `npm test -- src/modules/categories/CategoryCreateView.spec.ts src/modules/categories/CategoryEditView.spec.ts` — 6 passed; `PLAYWRIGHT_JSON_OUTPUT_NAME=.delivery/17-04-categories/logs/e2e.json npx playwright test --reporter=list,json e2e/CategoryTree.spec.ts --workers=1` — 9 passed. `dt slice-gate --key 17-04-categories --label verify --trace --specs e2e/CategoryTree.spec.ts` — GATE GREEN; `dt check-verification --key 17-04-categories` — VERIFICATION OK. Review round — GATE GREEN; `dt check-report --key 17-04-categories` — REPORT OK. Chromium route-mock E2E đã kiểm tra, gồm move-menu ở 375px và 1280px. Traceability CMS-CAT-03.a/b/c được cập nhật. Không chạy Real API vì thay đổi chỉ map cách hiển thị lỗi theo Contract; không phụ thuộc dữ liệu/persistence Backend. Không có migration.
