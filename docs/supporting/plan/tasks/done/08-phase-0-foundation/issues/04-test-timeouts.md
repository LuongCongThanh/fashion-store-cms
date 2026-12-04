# Làm ổn định test chậm và timeout

Type: task
Status: done
Blocked by: none

Work Item: `P0-FND-CMS-TEST` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`). Nguồn: retro workspace `docs/supporting/research/retros/2026-11-09-to-2026-12-01-earlier-sessions.md` mục 6.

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

### 02/12/2026 — report

Đo trên Linux (Node v24.22.2); máy Windows của người dùng chậm hơn nhiều (9,4 giây và 11 giây theo retro), nên con số tuyệt đối khác nhưng phần tốn thời gian là cùng một chỗ.

| File | Case chậm nhất, trước (3 lần) | Case chậm nhất, sau (5 lần) | 5 lần liên tiếp |
|---|---|---|---|
| `eslint.config.spec.ts` | 289 / 291 / 288 ms, luôn là case đầu `src/layouts/AuthLayout.vue import @features/auth/stores/Auth.store` | 27 / 27 / 28 / 36 / 37 ms | xanh 5/5 (175 test) |
| `ProductListView.spec.ts` | 266 / 287 / 287 ms, case `filters products using category options from the category feature` | 246 / 248 / 253 / 245 / 245 ms | xanh 5/5 (3 test) |

- `eslint.config.spec.ts`: case đầu tiên gánh chi phí lần `lintText` đầu (nạp config và plugin), đúng case từng `Test timed out in 5000ms`. Nạp trước trong `beforeAll` (timeout riêng 60 giây cho hook, có comment); không đổi `testTimeout` chung, không đổi rule.
- `ProductListView.spec.ts`: case chậm `await import('@testing/renderFeature')` ngay trong test, nên thời gian nạp và biến đổi module (store auth, factory) bị tính vào timeout của case. Đổi sang import tĩnh ở đầu file; không có debounce hay chờ thời gian thật nào khác. Case chậm nhất dưới 2 giây.
- `npm run test`, `lint`, `typecheck`, `format:check` đạt.
