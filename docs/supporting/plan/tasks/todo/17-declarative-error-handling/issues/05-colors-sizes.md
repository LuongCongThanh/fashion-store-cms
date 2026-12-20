# 05: colors, sizes

Status: in-progress

**Blocked by:** 01

- [ ] Màu: `409 → field code (colors.codeTaken)`.
- [ ] Size: `409 → field code (sizes.codeTaken)`.
- [ ] Bỏ `try/catch` trong `useColorEditor`, `useSizeEditor`.

## Comments

### 2026-12-21: verify và review

- Gate verify (`delivering-tickets slice-gate --label verify`): GREEN — `npm run lint`, `npm run typecheck`, test của ticket, `npx playwright test e2e/ColorAndSize.spec.ts` (2/2), i18n, `npm run docs:check`, scope, AC trace, `npm run agents:check`, `npm run build`, `npm run format:check`, `npm run git-policy:test`, `npm test`.
- Component test: `ColorEditView.spec.ts`, `SizeEditView.spec.ts` 12/12 (POST 409 trên field `code`, lỗi chưa khai báo và PATCH 409 ra một toast, lưu thành công về list, validation không gửi POST).
- Real API: không cần, cả ba mục là hành vi UI local; Backend local tắt.
- Browser check (route-mock ADMIN): Color và Size tạo mới × `vi`/`en` × sáng/tối, 8/8 — submit bằng bàn phím, ô `code` có `aria-invalid` và mô tả lỗi, không toast, mọi control có tên.
- Traceability: `CMS-ERROR-01.a` → `PARTIAL` (Color và Size; còn các màn hình khác của Ticket 17).
- Code review hai trục: 4 finding đã sửa, các finding còn lại ghi trong report; trạng thái triển khai của ADR 0006 để issue cuối Ticket 17 cập nhật.
