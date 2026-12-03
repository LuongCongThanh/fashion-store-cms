# Xoá `src/integrations` và đối chiếu cuối

Type: task
Status: ready-for-agent
Blocked by: 04

## Công việc

- Xoá `src/integrations/` (đã rỗng), alias `@integrations/*` (`tsconfig.app.json`, `internalPattern` của perfectionist), các luật/dòng ESLint nhắc tới nó (`INTEGRATION_PUBLIC`, `BACKEND_CALLS` cũ, glob tạm ở 01) và ca tương ứng trong `eslint.config.spec.ts`.
- ADR 0003: ghi phần vị trí code được ADR 0005 thay; ADR 0005 đổi `Status: accepted` nếu chưa.
- Rà docs: `docs/architecture/README.md`, `data-flow.md`, `docs/conventions/*`, `GLOSSARY.md`, `docs/testing/`. Không sửa `docs/research/`, `docs/archive/` (lịch sử).
- Đối chiếu: import graph không có cycle runtime; `knip`; checklist 56/10/1 như trước.
- Đóng [map integrations-layout](../../../../../archive/initiatives/integrations-layout/map.md) (chuyển sang `docs/archive/initiatives/`) nếu chưa đóng.

## Tiêu chí hoàn tất

Tiêu chí kết thúc của [spec](../spec.md); report ghi lệnh thực sự chạy và kết quả.
