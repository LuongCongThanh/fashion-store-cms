# 07: products

Status: in-progress

**Blocked by:** 01

- [ ] Tạo, sửa Sản phẩm: mặc định.
- [ ] Biến thể: tạo `409 → field sku`; đổi giá `409 → field price (salePrices.priceBelowSale)` theo từng Biến thể; ngừng/bán lại dùng mặc định.
- [ ] Giá khuyến mãi: `409 → form salePrices.conflict`, `400 → form salePrices.rejected`; kết thúc/xoá dùng mặc định. Bỏ `apiMessage`.
- [ ] Upload ảnh: `aborted → state cancelled`, `422 → state rejected`, `network`/`default → state failed`; `StorageUploadError` đổi thành `ApiError` mạng ở service.
- [ ] Bỏ `try/catch`, `onError` trong các composable của products. Một phần đã làm ở PR #186: `useProductImages` bỏ `onError → notify.error` khi đặt ảnh chính và xoá ảnh; vẫn còn kiểm `status === 422` khi upload.

## Comments

### 2026-12-22: verify và review

- Gate verify (`delivering-tickets slice-gate --label verify`): GREEN — `npm run lint` (file của ticket), `npm run typecheck`, test của ticket, `npx playwright test e2e/ProductEditor.spec.ts` (9/9, gồm TC-PEF-005..008), i18n, `npm run docs:check`, scope, AC trace, `npm run build`, `npm run format:check`, `npm run git-policy:test`, `npm test` (681/681).
- Unit/component: `useProductVariants.spec.ts` 4, `useProductSalePrices.spec.ts` 5, `useProductImages.spec.ts` 5, `storageUpload.service.spec.ts` 3, `ProductCreateView.spec.ts` và `ProductEditView.spec.ts` thêm case lỗi mặc định.
- Thay đổi hành vi có chủ đích: 422 có `fields` khi tạo/sửa Sản phẩm nay là một toast (ADR 0006); hai test 422 cũ viết lại theo đó. Lỗi giá Biến thể chỉ giữ cho lần lưu gần nhất.
- Upload ảnh: mỗi màu đọc lỗi của lần upload gần nhất qua `useMutationState` (người dùng chọn ở G1); shared thêm `apiErrorState` trong `useApiErrors.ts`.
- Chưa kiểm: real API AC02 (cần ghi seed trên local be-demo, chưa duyệt); browser check thủ công `en`/tối (E2E chạy `vi`, sáng, không có key mới).
- `npm run lint` toàn repo đỏ vì 4 file rác trong `.playwright-mcp/` (gitignored, có từ trước).
- Traceability: `CMS-PRD-01.b` → PASS; `CMS-ERROR-01.a` vẫn `PARTIAL`, thêm bằng chứng Sản phẩm (còn Tổng quan, issue 08).
- Code review hai trục (một session): không có finding phải sửa code; 3 mục ghi trong report.
