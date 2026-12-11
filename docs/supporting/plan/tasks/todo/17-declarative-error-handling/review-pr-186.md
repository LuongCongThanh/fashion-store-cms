# Review PR #186: kết quả và các sửa đổi sau review

Review phần thay đổi của PR so với `dev` (head `2a86e3d`) trên hai trục: **Standards** (theo tài liệu chuẩn trong `docs/canonical/`) và **Spec** (Ticket 17, issue 01 lõi và 02 auth, ADR 0006). Mỗi mục ghi trạng thái: **Đã sửa**, **Giữ nguyên** (có lý do) hoặc **Còn mở**.

## Tóm tắt

| Mức        | Vấn đề                                                                 | Trạng thái |
| ---------- | ---------------------------------------------------------------------- | ---------- |
| Chặn merge | `useAuth()` tạo `useMutation` ngoài `setup()`: mỗi lần điều hướng rò một `MutationObserver` | Đã sửa |
| Hành vi    | `forgotPassword` nuốt cả 429: bị giới hạn mà vẫn báo "đã gửi"          | Đã sửa |
| Tài liệu   | `module-structure.md` mâu thuẫn với `data-flow.md` về thứ tự phụ thuộc | Đã sửa |
| Tài liệu   | ADR 0006 ghi request bị huỷ rơi xuống `default`, code thì không        | Đã sửa |
| Thiết kế   | Query khai được `meta.errors` nhưng không view nào hiển thị: lỗi mất   | Đã sửa |
| Kiểm thử   | Chưa kiểm lại luồng auth trên trình duyệt sau khi đổi mặc định sang toast | Đã sửa |

## Standards

1. **Thứ tự phụ thuộc mâu thuẫn giữa hai tài liệu chuẩn.** `module-structure.md` yêu cầu `View → lib/composables → lib/queries → lib/api`. Trong khi đó `useAuth` gọi `lib/api` trực tiếp và truyền hàm của mình vào mutation, đúng như `data-flow.md` đã cho phép.
   **Đã sửa:** `module-structure.md` thêm ngoại lệ cho service của module. Service được gọi `lib/api` khi việc đó phải đi cùng state của phiên; mutation nhận hàm của service qua tham số. Service có thể chạy ngoài `setup()`, nên không được tạo `useQuery` hay `useMutation`.
2. **Thứ tự tra luật trong ADR 0006 không khớp code.** Request bị huỷ chỉ tra `aborted`, không rơi xuống `default`.
   **Đã sửa:** giữ hành vi của code (huỷ là do người dùng hoặc điều hướng, không cần báo). ADR 0006, comment trong `errorPolicy.ts` và mô tả trong `errorPolicy.spec.ts` đã ghi lại cho đúng. Hành vi này đã có test (`maps an aborted request only through the aborted key`).
3. **`useApiErrors` chỉ đọc lỗi của mutation, nhưng `queryMeta` vẫn cho khai `errors`.** Khi một query khai `errors`, lỗi sẽ không toast mà cũng không hiện ở đâu.
   **Đã sửa:** bỏ `errors` khỏi `queryMeta`; hiện không query nào dùng trường này. ADR 0006 và comment của `useApiErrors` ghi rõ chỉ mutation được khai `errors`.
4. **`queryClient.ts` khai lại kiểu `ErrorMeta`** đã có trong `vueQuery.d.ts`, và nới `errorContext` thành `string`.
   **Đã sửa:** dùng lại `MutationMeta & QueryMeta` thay vì khai lại.
5. **`localization.md` ghi `errorContext.<module>.*`**, nhưng key thực tế theo namespace i18n (`internalAccounts`, `salePrices`).
   **Đã sửa:** đổi chữ thành `<namespace>`.
6. **`useProductImages` vẫn kiểm `status === 422` khi upload.** Đây là nợ của module products, nằm trong phạm vi issue 07.
   **Giữ nguyên:** issue 07 đã ghi rõ phần còn lại.
7. **Smell còn lại** (đều là phán đoán):
   - Hai cặp `WeakMap` + `tagX`/`xOf` trong `errorPolicy.ts` có cùng hình dạng.
   - Ba mutation auth chỉ bọc `useMutation` (Middle Man). `data-flow.md` đã cho phép cách này.
   - Khoảng 40 file thêm `errorContext`. ADR 0006 đã chấp nhận.

   **Giữ nguyên:** chưa đáng tách thêm trong PR này.

## Spec

1. **Rò `MutationObserver` mỗi lần điều hướng (chặn merge).** `authGuard` gọi `useAuth()` ngoài `setup()`, và `useAuth()` lại gọi `useMutation` để nạp Tài khoản. Observer không bao giờ được huỷ; ở chế độ dev, vue-query còn cảnh báo rò bộ nhớ. Trên `dev` chưa có lỗi này.
   **Đã sửa:**
   - `useLoadSessionAccountMutation` đổi thành `useLoadSessionAccount`. Hàm này dựng mutation thẳng trên mutation cache (`getMutationCache().build(...).execute()`), nên lỗi vẫn qua `MutationCache.onError`, vẫn toast một lần với tiêu đề "Không tải được thông tin tài khoản", và không giữ observer nào.
   - Test mới gọi `useAuth()` ngoài `setup()` rồi kiểm không có sự kiện `observerAdded`. Test này đỏ trên code cũ và xanh sau khi sửa. Test cũ "một toast khi `/me` 401/403" vẫn pass.
2. **`forgotPassword` nuốt mọi 4xx, kể cả 429 `RATE_LIMITED`.** Người dùng bị giới hạn tần suất vẫn thấy "đã gửi", dù email chưa được gửi.
   **Đã sửa:** loại 429 ra; lỗi này đi theo mặc định là toast lý do. Chống dò email vẫn giữ cho các 4xx khác. Test kiểm 429 và 500 đều ném lỗi, còn 400, 404, 422 coi như đã gửi.
3. **Phần PR làm thêm mà issue 01 không liệt kê:** thêm `errorContext` và key i18n cho mọi module.
   **Đã sửa:** ghi vào issue 01 để issue 03–08 không làm lại.
4. **Bỏ `onError` trong `useProductImages`.** Đây là việc của issue 07.
   **Giữ nguyên:** việc này sửa trực tiếp lỗi toast đôi mà PR nhắm tới. Issue 07 ghi phần đã làm.
5. **`novalidate` trên ba form auth, và sửa định nghĩa Expired session trong GLOSSARY.** Cả hai nằm ngoài mục "What to build" của spec.
   **Giữ nguyên:** ít rủi ro. `novalidate` cần để chỉ còn một thông báo validate, đúng mục tiêu "một lỗi, một thông báo". GLOSSARY chỉ sửa định nghĩa, không thêm thuật ngữ.
6. **Issue 02 tick "kiểm trên trình duyệt"**, nhưng sau commit `2a86e3d` chưa ai kiểm lại.
   **Đã sửa:** thêm E2E `e2e/Auth.spec.ts` (Playwright, API mock `e2e/MockApi.ts`, 9 ca), chạy cả ba kịch bản trên trình duyệt:
   - Sai mật khẩu thì hiện một thông báo trong form, không toast.
   - `/me` trả 401/403 sau đăng nhập thì một thông báo trong form, giữ `?redirect=`, không refresh.
   - Expired session (Backend từ chối request và refresh) thì toast "Không tải được danh sách sản phẩm" rồi về `/login?redirect=/products`.

   Ngoài ra còn các ca: đăng nhập đúng theo `?redirect=`, quên mật khẩu (email không có; 429), link đặt mật khẩu hết hạn, sai mật khẩu hiện tại. Ca 429 đỏ trên code trước khi sửa, xanh sau khi sửa.

## Kiểm tra sau khi sửa

- `npm run lint`, `npm run typecheck`: pass.
- `npm test`: 61 file, 521 test pass. Có thêm 2 test so với lúc mở PR: rò observer và `forgotPassword` 429.
- `npm run build`, `npm run knip`, `npm run format:check`, `npm run docs:check`: pass.
- E2E: `npx playwright test` 15 ca (Smoke, Auth, UiAudit) pass ba lần liên tiếp ở máy (xem Spec 6).

## File thay đổi

- Code:
  - `src/modules/auth/lib/queries/useAuthMutations.ts`
  - `src/modules/auth/lib/composables/useAuth.ts`
  - `src/modules/auth/lib/api/auth.api.ts`
  - `src/app/providers/queryClient.ts`
  - `src/app/providers/vueQuery.d.ts`
  - `src/shared/api/errors/errorPolicy.ts`
  - `src/shared/composables/useApiErrors.ts`
- Test:
  - `useAuth.spec.ts`
  - `auth.api.spec.ts`
  - `errorPolicy.spec.ts`
- Tài liệu:
  - ADR 0006
  - `module-structure.md`
  - `localization.md`
  - Ticket 17, issue 01, 02, 07
