# Pin Contract Version mới nhất

Type: task
Status: done
Blocked by: none
Cross-repo blocked by: none

Work Item: `P0-CON-CMS` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Pin Contract Version (`OPENAPI_URL` trong `.env.development`, `.env.example`) và Generated API `src/integrations/backend/generated/api.generated.ts`. Không đổi hành vi, không nối endpoint mới.

Pin Contract Version mới nhất lúc bắt đầu Ticket (ngày 2026-12-01 là `openapi-v0.8.0`; kiểm lại bằng `gh release list --repo LuongCongThanh/be-demo`). Quyết định ngày 2026-12-01 (workspace, map `phase-0-decisions`, ticket 01): pin thẳng bản mới nhất, không đi qua `v0.7.1`. So với `v0.7.0`, `v0.7.1` thêm path và không xoá path nào: ảnh và bản dịch Category, Languages, inventory phía Staff (`/admin/inventory/...`), cart, quote, COD, `/me/addresses`, Google login. `v0.8.0` không thêm hay bỏ operation nào so với `v0.7.1`: oasdiff xếp breaking vì `ProductStatus`, `ProductSort` được bọc `allOf` kèm `example`/`default` sau một lần nâng dependency. Endpoint mới chỉ được nối trong Ticket Feature của nó (cms#07/01, cms#07/04, …), không ở đây.

## Công việc

1. Từ `dev` mới nhất, nhánh `chore/contract-openapi-vX-Y-Z` theo bản đang pin (đúng tên mà `scripts/contract-bump.sh` tạo). Nếu workflow `contract-bump.yml` đã mở PR cùng tên thì làm trên PR đó, không mở PR thứ hai.
2. Đổi pin theo đúng cách script làm: `DRY_RUN=1 bash scripts/contract-bump.sh` (cần `gh` đăng nhập; dừng trước push, in body PR), hoặc sửa tay `releases/download/openapi-v0.7.0/` sang bản mới nhất trong hai file pin rồi `npm run gen:api`.
3. `npm run typecheck`. Nếu có lỗi compile do schema đổi: sửa tối thiểu ở caller hiện có (endpoint cũ `src/features/*/api/`, mapper) để giữ nguyên payload và hành vi; không thêm `as` để che lỗi, không đổi trạng thái checklist. Ghi từng lỗi và cách sửa vào report.
4. Body PR theo `.github/pull_request_template.md` (script đã sinh sẵn khi chạy `DRY_RUN`); kiểm bằng `bash scripts/check-pr-body.sh`.
5. Cập nhật Contract Version ở [checklist operation](../../06-cms-architecture-design/api-contract-checklist.md) (câu "Contract Version `openapi-v0.7.0` theo `OPENAPI_URL`" và tiêu đề cột "Generated operation ứng viên") sang bản vừa pin, kèm ghi chú: 10 dòng không có path vẫn không có path ở bản đó (inventory phía Staff có ở `/admin/inventory/{variantId}/adjust`, khác path CMS đang gọi).

## Tiêu chí hoàn tất

- `.env.development` và `.env.example` cùng pin Contract Version mới nhất; `api.generated.ts` đúng bằng output của `gen:api` (job CI `openapi-contract`: `git diff --exit-code` sạch).
- Không đổi hành vi: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run knip`, `npm run docs:check` đạt; E2E do CI chạy.
- Diff chỉ gồm hai file pin, file sinh, sửa compile tối thiểu (nếu có) và dòng checklist.
- Merge trước cms#06/06.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả.

## Tham chiếu

- [Spec](../spec.md)
- [Quy trình API Contract](../../../../../../canonical/architecture/http-session.md)
- `scripts/contract-bump.sh`, `scripts/GenApi.ts`, `.github/workflows/contract-bump.yml`
- [Checklist operation](../../06-cms-architecture-design/api-contract-checklist.md)

## Comments

### 02/12/2026 — report

- Bản mới nhất lúc bắt đầu (`gh release list --repo LuongCongThanh/be-demo`): `openapi-v0.9.0` (v0.8.0 + header `X-Cart-Session` của be-demo#66, response `CartResponseDto`).
- Lệnh: `DRY_RUN=1 bash scripts/contract-bump.sh` tạo nhánh `chore/contract-openapi-v0-9-0` và commit đổi pin ở `.env.development`, `.env.example` cùng `api.generated.ts` sinh lại.
- `npm run typecheck`: không có lỗi compile, không phải sửa caller nào.
- Checklist operation: Contract Version và tiêu đề cột sang `openapi-v0.9.0`; ghi chú 10 dòng không có path vẫn không có ở bản này (inventory phía Staff có ở `/admin/inventory/{variantId}`, khác path CMS đang gọi).
- `npm run lint`, `npm run test` (374 pass), `npm run build`, `npm run knip`, `npm run docs:check`: đạt. E2E do CI chạy.
