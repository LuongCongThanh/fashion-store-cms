# Hoàn tất nền móng Phase 0 của CMS

Status: ready-for-agent

**Nguồn:** kế hoạch release ở workspace `docs/business-implementation/` (Phase 0 là Phase "Foundation", quyết định 01/12/2026; review `review-2026-12-01.md` mục 4–7). Mỗi issue dưới đây là một Work Item của workspace.

## Vấn đề

Mỗi repo phải xong nền móng trước khi làm Feature. Ngoài chuỗi chuyển cấu trúc ([06-cms-architecture-design](../../todo/06-cms-architecture-design/spec.md)), CMS còn ba việc nền móng chưa có Ticket, phát hiện ngày 01/12/2026:

- CMS pin `openapi-v0.7.0` (`.env.development`, `.env.example`) trong khi Backend đã phát hành `openapi-v0.8.0` (2026-12-01); workflow `contract-bump.yml` chưa chạy vì chưa có secret `CONTRACT_BUMP_TOKEN`.
- 10 call-site gọi endpoint không có trong contract (orders, inventory, customers, settings, dashboard) vẫn ở `unverified` trong [checklist operation](../../todo/06-cms-architecture-design/api-contract-checklist.md); checklist còn trích đường dẫn từ trước khi chuyển client sang `src/integrations/backend/` (PR #94).
- `.nvmrc` ghim Node 22; Backend và Storefront dùng Node 24.

Không issue nào đổi hành vi nhìn thấy được (Foundation Work Item theo workspace).

## Cách làm

- Mỗi issue một nhánh, một PR vào `dev`, review riêng.
- Issue 01 làm ngay và merge trước cms#06/06, để proof typed chạy trên Contract Version mới nhất.
- Issue 02, 03 độc lập với nhau và với 06.
- Phụ thuộc ngoài thư mục này ghi ở dòng `Cross-repo blocked by:` của từng issue.

## Issues

| # | Issue | Work Item | Phase |
|---|---|---|---|
| 01 | [Pin Contract Version mới nhất](issues/01-contract-pin-latest.md) | P0-CON-CMS | 0 |
| 02 | [Phân loại call-site không có contract](issues/02-no-contract-call-sites.md) | P0-FND-CMS-NOCON | 0 |
| 03 | [Nâng Node 24](issues/03-node-24.md) | P0-FND-CMS-NODE | 0 |
| 04 | [Làm ổn định test chậm và timeout](issues/04-test-timeouts.md) | P0-FND-CMS-TEST | 0 |
| 05 | [Hướng dẫn chạy CMS local để kiểm tra giao diện](issues/05-local-ui-check-guide.md) | P0-FND-CMS-UICHECK | 0 |
