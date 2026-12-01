# Làm ổn định test chậm và timeout

Type: task
Status: ready-for-agent
Blocked by: none

Work Item: `P0-FND-CMS-TEST` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Nguồn: retro workspace `docs/research/retros/2026-11-09-to-2026-12-01-earlier-sessions.md` mục 6.

## Mục tiêu và owner

Hai file test lúc xanh lúc đỏ vì chạm timeout mặc định 5 giây của Vitest, nhất là trên Windows:

- `eslint.config.spec.ts`: khoảng 130 case, mỗi case một lần `eslint.lintText()` trên cùng một instance; cả file khoảng 9,4 giây. Các phiên 30/11 ghi `Test timed out in 5000ms` ở case `src/layouts/AuthLayout.vue import @features/auth/stores/Auth.store`, lần chạy sau lại xanh.
- `src/features/products/views/ProductListView.spec.ts`: case `filters products using category options from the category feature` chạy khoảng 11 giây.

## Công việc

1. Đo trước: chạy riêng từng file 3 lần, ghi thời gian từng case chậm nhất vào report.
2. `eslint.config.spec.ts`: tìm phần tốn thời gian (lần `lintText` đầu tiên nạp toàn bộ config và plugin). Nạp trước trong `beforeAll` (`await eslint.lintText('')`) để chi phí khởi tạo không rơi vào một case ngẫu nhiên. Nếu vẫn sát 5 giây, đặt timeout riêng cho file này bằng `describe(..., { timeout })`, kèm comment lý do. Không tăng `testTimeout` chung trong `vitest.config.ts`.
3. `ProductListView.spec.ts`: tìm nguyên nhân thật (chờ debounce bằng thời gian thật, render thừa, `findBy*` chờ hết hạn). Sửa bằng fake timer hoặc chờ đúng trạng thái; không tăng timeout để che.
4. Không đổi hành vi ứng dụng hay rule ESLint.

## Tiêu chí hoàn tất

- Mỗi file chạy riêng 5 lần liên tiếp đều xanh; thời gian trước và sau ghi trong report.
- Case chậm nhất của `ProductListView.spec.ts` dưới 2 giây.
- `npm run test`, `npm run lint`, `npm run typecheck` đạt.

## Tham chiếu

- [Spec task 08](../spec.md)
