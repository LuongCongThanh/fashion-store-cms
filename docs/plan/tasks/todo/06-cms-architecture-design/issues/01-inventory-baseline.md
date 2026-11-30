# Chốt mapping file, consumer và baseline

Type: task
Status: done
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
- Lệnh đã chạy lần đầu (Node v24.22.2; chạy lại bằng Node 22 ở phần 3): `lint`, `typecheck`, `test` (44 file, 243 test), `build`, `knip`, `format:check`, `docs:check` đều đạt. `npx playwright test`: lần đầu 1/6 lỗi ở `UiAudit.spec.ts:47`, chạy lại `--repeat-each=3` đạt 12/12, nên ghi là flaky chưa rõ nguyên nhân.
- Còn mở: mapping đích cấp file, chờ người dùng chốt các câu hỏi mapping.
- Ngoài scope, không động vào: 4 worktree cũ ở scratchpad của phiên trước (`feat/catalog-options-categories`, `feat/catalog-products`, `feat/product-gender`, `feat/sale-prices`, ngày 13–14/11) được git báo `prunable`; nội dung gender và sale prices đã có trên `dev`.

### 30/11/2026 — mapping cấp file (phần 2)

Người dùng chốt 5 quyết định mapping: (1) view của module không chia workflow ở gốc module; (2) tạo Sản phẩm thuộc `product-editor/`; (3) file dùng chung trong products ở gốc module; (4) tách `Permission.ts` thành phần contract (integration) và phần chính sách chặn (auth); (5) còn lại chỉ đổi tên và chuyển vùng, riêng `*.api.ts` tách theo ADR 0003.

- `inventory.md`: thay bảng owner cấp vùng bằng bảng mapping 295 file (source → đích → slice sở hữu): 254 file đổi đường dẫn hoặc tách, 41 file giữ nguyên đường dẫn.
- Không chia lại ticket: mỗi slice chuyển một nhóm file kèm consumer và build được độc lập, nhờ cho phép cũ/mới cùng tồn tại (issue 02). Lưu ý cho mọi slice: sửa link docs trỏ tới file đã chuyển, nếu không `docs:check` đỏ.
- Đã chạy lại `prettier --check` và `docs:check` cho docs: đạt.

### 30/11/2026 — sửa theo review PR #90 (phần 3)

- Endpoint gom theo tài nguyên Backend: endpoint gán/bỏ quyền trong `InternalAccounts.api.ts` → `roles.api.ts`; widget `products` của dashboard dùng lại endpoint sản phẩm của slice 07, không tạo bản sao.
- `useAuthApi` → `modules/auth/composables/` (chỉ nối endpoint với HTTP client, không phải query); `TableFoundationView.spec.ts` giữ tên.
- Cột Slice đổi nghĩa thành "issue sở hữu file"; file giữ nguyên đường dẫn ghi "giữ nguyên".
- Bảng public symbol được đối chiếu lại bằng TypeScript compiler API (resolve module theo `tsconfig.app.json`, duyệt AST, gồm `.vue`): trùng khít với lần quét regex, không có `export *`.
- Baseline chạy lại bằng Node 22 theo `.nvmrc`: lint, typecheck, test (243), build, knip đạt; E2E `--retries=0` đạt 3/3 lần. Test `UiAudit.spec.ts:47` ghi là flaky chưa rõ nguyên nhân (chỉ lỗi 1 lần trên Node 24).

**Đánh giá C11 (người dùng xác nhận 30/11/2026).** C11 là quyết định của plan tái cấu trúc API ("không viết test mới trước Phase 7"). Migration cấu trúc không chịu C11: các slice được thêm **đúng những test mà gate yêu cầu** (gate 4, refetch không ghi đè draft dirty; proof typed boundary ở issue 06), không thêm test ngoài gate. Phần còn lại giữ tinh thần C11: xoá code thì xoá spec của nó; spec chỉ gãy vì tên hoặc đường dẫn thì sửa tối thiểu. Issue 01 không thêm test.

**Tiêu chí hoàn tất.** Đã đạt: refresh inventory 295 file, mapping cấp vùng và đường dẫn cho mọi file, public symbol, baseline, checklist 67 dòng có evidence gating. Cố ý chuyển cho issue sau, không còn là mapping "chưa rõ" của issue 01:

| Ô còn mở                                                                   | Issue chốt                     |
| -------------------------------------------------------------------------- | ------------------------------ |
| Hình thức public entry thay `UseCategories/UseColors/UseSizes/UseRoles/UseOrders.ts` | 02                             |
| Alias mới thay 7 alias hiện tại                                            | 02                             |
| Tên file generated cùng generator/CI                                       | 03                             |
| Tên file endpoint/query cụ thể                                             | slice sở hữu (03, 05–14)        |
| Vị trí adapter storage (`postToStorage`, `StorageUploadError`)            | 07                             |

PR #90 đã merge vào `dev` (commit `37ddb0e`).

### 30/11/2026 — đóng issue

PR #90 đã merge (`37ddb0e`), nên đổi `Status: done`. Test flaky `UiAudit.spec.ts:47` giữ nguyên cách xử lý đã ghi trong spec: issue 07 điều tra nếu lỗi tái hiện, chưa mở ticket riêng (người dùng xác nhận 30/11/2026).
