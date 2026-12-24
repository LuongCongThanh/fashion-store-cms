# Lỗi API, dialog và toast

## Lỗi API, mã lỗi, xử lý trong HttpClient

## `ApiError` — một kiểu lỗi duy nhất

Mọi lỗi đi ra khỏi HttpClient **luôn** là `ApiError` (kể cả mất mạng, timeout, lỗi parse). Code phía trên không bao giờ phải đọc `AxiosError`.

> Nguồn: [`src/shared/api/errors/apiError.ts`](../../../src/shared/api/errors/apiError.ts) — tài liệu không chép lại code, đọc file.

## Mã lỗi (`errorCode.ts`)

Hai nguồn mã:

| Nguồn                                | Ví dụ                                                                                                                                                             | Khai báo ở                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Client (mặc định theo status / mạng) | `NETWORK_ERROR`, `TIMEOUT`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_FAILED`, `CONFLICT`, `BUSINESS_RULE`, `RATE_LIMITED`, `SERVER_ERROR`, `UNKNOWN`; mã client do service đặt: `ACCOUNT_UNAVAILABLE`, `SESSION_NOT_REVOKED` | `shared/api/errors/errorCode.ts`                                        |
| BE nghiệp vụ                         | `PRODUCT_SLUG_TAKEN`, `ORDER_ALREADY_SHIPPED`                                                                                                                     | Swagger (enum trong `api.generated.ts`) khi BE cung cấp; trước đó là string |

> Nguồn: [`src/shared/api/errors/errorCode.ts`](../../../src/shared/api/errors/errorCode.ts) — tài liệu không chép lại code, đọc file.

**Hiển thị:** không bao giờ show `error.message` của BE. Text lấy từ i18n theo thứ tự: `errors.<code>` → `errors.<codeFromStatus(status)>` → `errors.UNKNOWN`. Mã nghiệp vụ của module cũng nằm trong nhóm `errors.*` (`errors.PRODUCT_SLUG_TAKEN`). Thứ tự tra cứu này là `messageKeyOf(error)` trong `errorPolicy.ts` ([§O.4](#xử-lý-lỗi-global-hay-internal)); `useNotify` chỉ gọi `t(messageKeyOf(e))`, không component nào tự tra.

**Thao tác của lỗi:** mỗi query và mutation khai `meta: { errorContext: 'errorContext.<module>.<thao tác>' }` (key i18n, VD `errorContext.products.list` = "Không tải được danh sách sản phẩm"). `QueryCache`/`MutationCache.onError` gắn thao tác đó vào **chính object lỗi** (`tagErrorContext`) trước khi Vue Query cập nhật `error`, nên toast lỗi luôn có **tiêu đề** là thao tác và **mô tả** là lý do theo mã lỗi; lỗi chưa gắn thao tác chỉ hiện lý do. Mỗi object lỗi (một lần gọi API) hiện tối đa một toast: notifier bỏ qua lần báo thứ hai của cùng lỗi. Lỗi của các API khác nhau không gộp, kể cả khi cùng lý do.

## Xử lý trong HttpClient

Toàn bộ là **chi tiết nội bộ** trong `httpClient.ts`; interface vẫn chỉ là `createHttpClient(deps)` ([§M](../architecture/http-session.md)). Ba bước dưới là ba hàm private trong cùng file:

| Thứ tự | Hàm nội bộ (trong `httpClient.ts`) | Loại                 | Việc làm                                                                                                                                                                  |
| ------ | ---------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1      | `attachHeaders(config)`            | request interceptor  | Gắn `Authorization` (bỏ nếu `skipAuth`), `Accept-Language`                                                                                                                |
| 2      | `retryAfterRefresh(error)`         | response interceptor | 401 → chờ **một** `session.refresh()` đang chạy, gắn token mới, gửi lại request; refresh trả null → ném lỗi (Session đã phát `authFailure`); bỏ qua request có `skipAuth`, `noRefresh` hoặc đã thử lại |
| 3      | `toApiError(error)`                | response interceptor | Mọi lỗi còn lại → `throw ApiError` (bảng dưới); đăng ký **cuối cùng** để chạy sau bước 2                                                                                  |

Mọi ca dưới đây được test trong `httpClient.spec.ts` qua interface (`createHttpClient({ transport: mock.adapter() })`), không test hàm private — refactor bên trong không làm vỡ test.

`HttpClientDeps` xem [§M.1](../architecture/http-session.md). Timeout mặc định 15s.

Bảng chuẩn hoá lỗi (`toApiError`, nội bộ):

| Đầu vào                                        | Kết quả                                                    |
| ---------------------------------------------- | ---------------------------------------------------------- |
| Có response, body `{ code, message, details }` | `ApiError(status, code, message, details.fields)`          |
| Có response, body không đúng chuẩn             | `ApiError(status, codeFromStatus(status), …)`              |
| `ECONNABORTED` / timeout                       | `ApiError(0, TIMEOUT)`                                     |
| Không có response                              | `ApiError(0, NETWORK_ERROR)`                               |
| Request bị huỷ (`AbortController`)             | Ném lại nguyên lỗi huỷ — **không** coi là lỗi, không toast |

## Xử lý lỗi: global hay internal

**Error policy** (`shared/api/errors/errorPolicy.ts`, D39) là nơi duy nhất trả lời "lỗi này xử lý thế nào". Bảng dưới là đặc tả của nó; `errorPolicy.spec.ts` có một ca cho mỗi dòng. Cách hiển thị theo khai báo: [ADR 0006](../adr/0006-declarative-error-display.md).

**Khai báo riêng:** mutation khai `meta.errors` cho lỗi cần hiện khác mặc định (query chỉ khai `errorContext`), VD `errors: { 409: { field: 'code', message: 'colors.codeTaken' } }`. Khoá tra: mã BE → status → `aborted`/`network` → `default`; giá trị `{ field, message }`, `{ form }`, `{ state }`, `'toast'`, `'silent'`. `resolveErrorDisplay` trả `field`/`form`/`state`/`toast`/`silent`.

> Nguồn: [`src/shared/api/errors/errorPolicy.ts`](../../../src/shared/api/errors/errorPolicy.ts) — tài liệu không chép lại code, đọc file.

Các module tiêu thụ chỉ là adapter mỏng:

- `app/providers/queryClient.ts` — `retry` dùng `isRetryable`; hai cache gắn `meta.errorContext` (`tagErrorContext`) và kết quả `resolveErrorDisplay` (`tagErrorDisplay`) vào lỗi; chỉ `toast` mới gọi `onError` (notifier).
- `shared/composables/useNotify.ts` — chỉ hiển thị: `error(e)` = toast tiêu đề `t(errorContextOf(e))`, mô tả `t(messageKeyOf(e, te))` (không có thao tác thì tiêu đề là lý do); bỏ qua nếu `isSilent(e)` hoặc lỗi đó đã hiện.
- `shared/composables/useApiErrors.ts` — view đọc `{ fieldErrors, formError, state }` của một mutation (`errorDisplayOf(mutation.error)`); chỉ có giá trị khi mutation khai báo `field`/`form`/`state`; không tự quyết định.
- `shared/components/feedback/ErrorState.vue` — chỗ trống + nút Retry khi query lỗi; tiêu đề là thao tác (`errorContextOf`, không có thì `common.loadFailed`), không lặp lại lý do đã toast.
- `app/providers/errorHandling.ts` — chỉ glue Vue (`errorHandler`, `unhandledrejection`, `router.onError`), dùng `isSilent` + notifier.
- `toApiError` trong `httpClient.ts` là bước transport (axios → `ApiError`), không phải policy.

Nguyên tắc: **mọi lỗi API (query lẫn mutation) mặc định toast global**, tiêu đề là thao tác, mô tả là lý do theo mã lỗi; lỗi cần hiện khác (dưới field, trong form, trạng thái màn hình) thì khai báo trên mutation hoặc ở service của module, không xử lý ở view.

| Tình huống                                             | Ai xử lý                                                            | Hiển thị                                                                                                 |
| ------------------------------------------------------ | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 401                                                    | Global — `retryAfterRefresh` trong HttpClient + `Session.refresh()` | Refresh im lặng. Nếu refresh trả 401 (Expired session), chuyển về `/login?redirect=…`, Session **không** toast. Mỗi query/mutation bị từ chối báo toast riêng: tiêu đề thao tác, mô tả `errors.UNAUTHORIZED` |
| Nạp Tài khoản của phiên (`GET /me` ở guard, F5)        | Global — mutation `loadSessionAccount` (`errorContext.auth.loadAccount`) | Một toast cho 401/403/mạng; 401/403 thì `useAuth` kết thúc phiên và về `/login`. Lúc đăng nhập thì `useAuth.login` đổi 401/403 thành mã `ErrorCode.ACCOUNT_UNAVAILABLE`, mutation đăng nhập khai báo hiện trong form |
| Người dùng đăng xuất mà không thu hồi được phiên (mạng, 429, 5xx, hoặc token vừa refresh vẫn bị từ chối) | Global — mutation đăng xuất trong `useAuth` (`errorContext.auth.logout`) | Vẫn xoá state cục bộ và về `/login`; một toast với mã `ErrorCode.SESSION_NOT_REVOKED`. Refresh trả 401 nghĩa là phiên đã chết: không toast |
| Query lỗi (list, detail), kể cả 403/404                | **Global** — `QueryCache.onError`                                   | Toast lỗi theo [§O.2](#mã-lỗi-errorcodets); trang hiện `ErrorState` (tiêu đề thao tác + nút Retry), không lặp lại lý do. Route bị guard chặn từ trước thì vào `ForbiddenView` |
| Mutation lỗi, kể cả 400 / 422 có `fields`, 409, 403, 429, 5xx, mạng | **Global** — `MutationCache.onError`                   | Toast lỗi theo [§O.2](#mã-lỗi-errorcodets)                                                               |
| Mutation cần hiện riêng (VD 409 → field, 400 → trạng thái) | Khai báo `meta.errors` trên mutation              | `field`/`form`/`state` qua `useApiErrors`; không toast |
| Lỗi JS không bắt (render, watcher, promise)            | Global — `app.config.errorHandler`, `unhandledrejection`            | Toast `errors.UNKNOWN` + `console.error` (sau này gửi Sentry)                                            |
| Lỗi tải chunk khi đổi route                            | Global — `router.onError`                                           | Reload trang một lần                                                                                     |

> Nguồn: [`src/app/providers/queryClient.ts`](../../../src/app/providers/queryClient.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/app/providers/vueQuery.d.ts`](../../../src/app/providers/vueQuery.d.ts) — tài liệu không chép lại code, đọc file.

`errorHandling.ts` có một interface: `installErrorHandling(app, { router, notifier })` — gắn `app.config.errorHandler`, `unhandledrejection`, `router.onError`. `main.ts` gọi một lần.

`notifier` tạo bằng `createNotifier({ toast, t, te })` trong `useNotify.ts`, runtime truyền `useToast()` của Nuxt UI và `translate`/`has` của i18n — dùng được ngoài `setup`. Test truyền notifier giả (`createFakeNotifier()` trong `src/testing/render.ts`). `useNotify()` inject đúng instance đó.

View và composable của view **không** `try/catch`, không kiểm `status`/`code`, không `notify.error`: gọi `mutate(...)` rồi hiển thị `useApiErrors(...)`. Chỉ toast **thành công** qua `useNotify().success(...)`. ESLint chặn `isApiError` trong `*.vue` và `useNotify().error` trong `*.vue`, `lib/composables/` ([§E](module-boundaries.md#eslint-rules)). Luật nghiệp vụ về lỗi (VD chống dò email) nằm ở endpoint hoặc service của module.

---

## Dialog, toast: global hay internal

| Loại                                                     | Phạm vi                  | Đặt ở                                           | Cách mở                                                                         |
| -------------------------------------------------------- | ------------------------ | ----------------------------------------------- | ------------------------------------------------------------------------------- |
| Toast (thành công / lỗi)                                 | Global                   | Nuxt UI `UApp` (đã có sẵn)                      | `useNotify()` → `{ success(key), error(e) }`                                    |
| Dialog xác nhận (xoá, huỷ đơn, bỏ thay đổi chưa lưu)     | **Global**, generic      | `shared/components/confirm/ConfirmDialog.vue`   | `await useConfirm()({ title, description, confirmLabel?, color? })` → `boolean` |
| Modal nghiệp vụ (sửa nhanh Product, chọn ảnh) | **Internal** của module  | `modules/<x>/lib/components/<Entity>Modal.vue`  | `useOverlay().create(Comp)` của Nuxt UI hoặc `<UModal v-model:open>` trong view |
| Slideover chi tiết (xem nhanh đơn hàng)                  | Internal                 | `modules/<x>/lib/components/<Entity>Slideover.vue` | Như trên                                                                        |

Quy tắc:

- Dialog global **không** chứa nghiệp vụ, không gọi API, chỉ nhận text / màu qua tham số. Text truyền vào là i18n key đã dịch.
- Module không đăng ký dialog global mới. Cần dùng lại modal nghiệp vụ ở module khác → module sở hữu export hàm mở từ một composable trong `lib/composables/` có trong allowlist `MODULE_PUBLIC` ([ranh giới module](module-boundaries.md#ranh-giới-module)); module dùng không import component.
- Một dialog = một Promise: hàm mở trả về kết quả (`boolean`, dữ liệu đã chọn hoặc `null` khi đóng), caller `await`, không dùng event bus / store để điều khiển dialog.
- Rời trang khi form có thay đổi chưa lưu: `onBeforeRouteLeave` + `useConfirm()`.
- Mọi dialog phải đóng được bằng Esc, focus quay về nút mở (Nuxt UI lo sẵn, không tắt).

> Nguồn: [`src/shared/components/confirm/useConfirm.ts`](../../../src/shared/components/confirm/useConfirm.ts) — tài liệu không chép lại code, đọc file.

```ts
// dùng trong view
const confirm = useConfirm()
const { mutate } = useDeleteProduct()

async function onDelete(id: string) {
  if (!(await confirm({ title: t('products.delete.title'), color: 'error' }))) return
  mutate(id, { onSuccess: () => notify.success('products.delete.done') })
  // lỗi → toast global (§O.4)
}
```

---

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../../README.md).
