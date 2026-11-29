# Chốt mapping file, consumer và baseline

Type: task
Status: ready-for-agent
Blocked by: none

## Mục tiêu và owner

Toàn bộ src, e2e, config; chỉ khảo sát và hoàn thiện inventory/spec, không đổi behavior.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Cập nhật checkout/source facts; lập mapping source→target cho mọi file/symbol, public consumer, endpoint readiness và test owner. Ghi baseline từng lệnh và lỗi có trước; chia lại ticket nếu một slice không build độc lập.

## Public symbols và config

Mục "Dependency chéo module" của inventory chỉ là trích alias bằng regex, không dùng làm allowlist. Lập danh sách public symbol thực tế (tên export + consumer) bằng TypeScript/ESLint import resolution hoặc knip, làm đầu vào cho public entry ở issue 02. Refresh bảng config của inventory theo `origin/dev` mới nhất (đã biết `vite.config.ts` và `docs/conventions/README.md` đổi sau aa5fa92).

## Inventory API bắt buộc

Xác nhận lại [checklist operation](../api-contract-checklist.md) (67 dòng khảo sát tĩnh tại 4f44bb7) trên source mới nhất cho mọi Backend call site và external request, gồm auth/session refresh ở runtime. Bổ sung evidence gating cho 10 call site không có path ở contract đã pin, owner/caller và slice phụ trách. Mỗi operation phải có normalized method+contract path và trạng thái ban đầu, không suy release từ việc source có import DTO.

## Tiêu chí hoàn tất

Bảng inventory 295 file được refresh; mọi mapping chưa rõ được giải quyết; kết quả lint/typecheck/test/build/E2E phân biệt chưa chạy/đạt/lỗi có trước. Không đánh dấu xanh từ static inspection. Checklist phủ mọi operation/call site và nêu phần pending/external rõ ràng; semantic mapping không được xem xong nếu còn endpoint chưa phân loại.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — refresh và baseline (phần 1)

Nhánh `docs/inventory-baseline` từ `dev` = `origin/dev` = `39bef9b`. Chỉ sửa docs, không đổi source.

- File đổi: `inventory.md` (baseline, public symbols, refresh config, trạng thái còn mở), `api-contract-checklist.md` (xác nhận call site, denominator 67, evidence gating), `spec.md` (phối hợp với plan khác và nhịp delivery).
- Lệnh đã chạy (Node v24.22.2): `lint`, `typecheck`, `test` (44 file, 243 test), `build`, `knip`, `format:check`, `docs:check` đều đạt. `npx playwright test`: lần đầu 1/6 lỗi ở `UiAudit.spec.ts:47`, chạy lại `--repeat-each=3` đạt 12/12, nên ghi là flaky có sẵn.
- Còn mở: mapping đích cấp file, chờ người dùng chốt các câu hỏi mapping.
- Ngoài scope, không động vào: 4 worktree cũ ở scratchpad của phiên trước (`feat/catalog-options-categories`, `feat/catalog-products`, `feat/product-gender`, `feat/sale-prices`, ngày 13–14/11) được git báo `prunable`; nội dung gender và sale prices đã có trên `dev`.

### 30/11/2026 — mapping cấp file (phần 2)

Người dùng chốt 5 quyết định mapping: (1) view của module không chia workflow ở gốc module; (2) tạo Sản phẩm thuộc `product-editor/`; (3) file dùng chung trong products ở gốc module; (4) tách `Permission.ts` thành phần contract (integration) và phần chính sách chặn (auth); (5) còn lại chỉ đổi tên và chuyển vùng, riêng `*.api.ts` tách theo ADR 0003.

- `inventory.md`: thay bảng owner cấp vùng bằng bảng mapping 295 file (source → đích → slice). Phân bổ theo slice: 03: 8, 04: 55, 05: 53, 07: 30, 08: 39, 09: 30, 10: 13, 11: 19, 12: 14, 13: 14, 14: 17, không đổi vị trí: 3.
- Không chia lại ticket: mỗi slice chuyển một nhóm file kèm consumer và build được độc lập, nhờ cho phép cũ/mới cùng tồn tại (issue 02). Lưu ý cho mọi slice: sửa link docs trỏ tới file đã chuyển, nếu không `docs:check` đỏ.
- Đã chạy lại `prettier --check` và `docs:check` cho docs: đạt.

Tiêu chí hoàn tất của issue 01 đã đạt; chờ review và PR.
