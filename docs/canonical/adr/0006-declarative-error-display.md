---
status: accepted
date: 2026-12-11
implementation: done
superseded-by: []
supersedes: []
---

# Lỗi hiển thị theo khai báo trên query/mutation; view chỉ hiển thị

## Bối cảnh

Người dùng duyệt ngày 11/12/2026, sau khi sửa lỗi toast lặp ở trang đăng nhập và logout. Khoảng 20 chỗ trong view và composable của view tự `try/catch`, tự kiểm `status`/`code` rồi tự chọn nơi hiển thị (field, form, trạng thái màn hình, toast). Cùng một luật bị chép ở nhiều nơi, một lỗi có thể bị báo hai lần (hook global cộng `onError` của màn hình), và hai luật nghiệp vụ nằm trong view. Bảng §O.4 ([api-errors](../conventions/api-errors.md)) đã có error policy, nhưng chỉ quyết định toast hay không; phần còn lại vẫn ở từng màn hình.

## Quyết định

- **Một chỗ quyết định:** `resolveErrorDisplay(error, rules)` trong `shared/api/errors/errorPolicy.ts` đổi mọi lỗi thành `field` / `form` / `state` / `toast` / `silent`.
- **Khai báo ở tầng query/mutation**, cùng chỗ với `meta.errorContext`:

  ```ts
  meta: {
    errorContext: 'errorContext.colors.save',
    errors: { 409: { field: 'code', message: 'colors.codeTaken' } },
  }
  ```

  Khoá tra theo thứ tự: mã lỗi BE → HTTP status → `network` (không có response) → `default`. Request bị huỷ chỉ tra `aborted`, không rơi xuống `default`; không khai `aborted` thì im lặng. Giá trị: `{ field, message }`, `{ form }`, `{ state }`, `'toast'`, `'silent'`.
- **Chỉ mutation khai `errors`.** Query chỉ khai `errorContext`: lỗi query luôn toast và trang giữ `ErrorState`. `useApiErrors` đọc lỗi của mutation; chưa có view nào đọc lỗi khai báo của query nên `queryMeta` không có `errors` (khai mà không ai hiển thị thì lỗi mất).
- **Mặc định khi không khai báo** (bảng §O.4): mọi lỗi API của query lẫn mutation → `toast` (tiêu đề thao tác, mô tả lý do), kể cả 400/422 có `fields`; request bị huỷ → `silent`. Người dùng chốt ngày 11/12/2026 khi review PR #186: lỗi API nào cũng toast, chỉ lỗi FE muốn hiện khác mới khai báo riêng. Query lỗi vẫn để `ErrorState` (tiêu đề thao tác + nút Retry) giữ chỗ trong trang, không lặp lại lý do.
- **Cache là adapter:** `QueryCache`/`MutationCache.onError` chạy trước khi Vue Query cập nhật `error`; nó gắn thao tác và cách hiển thị vào object lỗi, chỉ `toast` mới gọi notifier.
- **View chỉ hiển thị:** gọi `mutate(...)`, đọc `useApiErrors(mutation)` (`shared/composables/`) → `{ fieldErrors, formError, state }`, dẫn xuất từ `mutation.error` nên tự xoá khi gửi lại. View và composable của view không `try/catch`, không kiểm `status`/`code`, không `notify.error`; vẫn được toast **thành công**.
- **Luật nghiệp vụ về lỗi ở tầng API/service:** ví dụ `auth.api.forgotPassword` coi 4xx là đã gửi (chống dò email), trừ 429 vì khi bị giới hạn tần suất email chưa được gửi; `useAuth.login` đổi `/me` 401/403 thành `ApiError` mã `ErrorCode.ACCOUNT_UNAVAILABLE`. Service được `catch` để hoàn tác hoặc best-effort (logout), không để hiển thị.
- Mỗi object lỗi hiện tối đa một toast; lỗi của các API khác nhau không gộp.

## Các phương án đã cân nhắc

- **Giữ `meta.errorHandling: 'local'` và để màn hình tự `catch`.** Linh hoạt từng màn hình, nhưng luật bị chép, dễ báo trùng, và view phải biết mã lỗi Backend.
- **Một file ánh xạ lỗi cho mỗi module** (`lib/errors/<m>.errors.ts`). Gom luật theo module, nhưng tách khỏi API sinh ra lỗi; cùng một mã (409) nghĩa khác nhau ở mỗi thao tác nên vẫn phải tra theo thao tác.
- **Hàm `onError` trong `useMutation` của từng màn hình.** Vẫn là logic chọn nơi hiển thị nằm ngoài policy, và chạy sau hook global nên dễ báo trùng.

## Hệ quả

- Thêm một lỗi hiển thị riêng chỉ cần một dòng trong `meta.errors`; không sửa view hay policy.
- View đọc `useApiErrors` thay cho state lỗi tự giữ; `mutateAsync` không còn dùng ở view (lỗi không bắt sẽ thành `unhandledrejection`).
- Lỗi field Backend trả (`details.fields`) mà không khai báo thì toast, không gắn vào ô; lỗi khai báo `field` và lỗi validate phía client (Zod) cùng hiện ở field; lỗi API giữ tới lần gửi sau.
- Policy là nơi duy nhất cần test cho thứ tự tra và mặc định (`errorPolicy.spec.ts`).

## Trạng thái triển khai

- Lõi: `resolveErrorDisplay`, `tagErrorDisplay`/`errorDisplayOf` ở `shared/api/errors/errorPolicy.ts`; hai cache ở `app/providers/queryClient.ts`; view đọc qua `useApiErrors`. Kiểu `meta` không còn `errorHandling`, nên không mutation nào tự tách khỏi policy.
- Mọi module đã theo ADR này: view không `try/catch` lỗi API và không tự toast lỗi. `catch` còn lại nằm ở service và endpoint của `auth` (kết thúc phiên, chống dò email), đúng chỗ của luật nghiệp vụ.
- ESLint giữ quyết định này trong `*.vue` và `lib/composables/`; phạm vi và giới hạn ở [ranh giới module](../conventions/module-boundaries.md#eslint-rules).
- Lịch sử chuyển đổi: [Ticket 17](../../supporting/plan/tasks/done/17-declarative-error-handling/spec.md).
