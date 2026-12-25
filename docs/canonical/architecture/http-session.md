# HTTP client và Session

## HTTP client và seam với auth

`shared/api/` không được import `modules/`. HttpClient nhận auth qua một collaborator `Session` (`shared/api/session/`) và locale qua `getLocale`; mọi thứ được nối trong `createAppRuntime()` (`app/runtime.ts`, [ADR 0002](../adr/0002-state-runtime-and-session.md)).

## Interface hẹp, không lộ axios

> Nguồn: [`src/shared/api/client/httpClient.ts`](../../../src/shared/api/client/httpClient.ts) — tài liệu không chép lại code, đọc file.

- Không trả `AxiosInstance`: caller không đổi được `validateStatus`, không gắn interceptor riêng, không đi vòng qua chuẩn hoá lỗi. Thay transport tập trung ở `httpClient.ts`, giữ interface của caller.
- `HTTP_CLIENT_KEY` và `useHttpClient()` nằm chung `httpClient.ts` (một module, một file interface).
- `HttpClientDeps` không có kiểu axios. Test thay transport bằng `deps.transport` (qua `createAppRuntime({ transport })`), không có hàm nội bộ riêng cho test.
- **Một module** (`httpClient.ts`): không tách `AxiosTransport` / `RefreshQueue` / `NormalizeError`, không cần rule ESLint `noClientInternals`. Chỉ tách khi file > ~300 dòng **và** phần tách ra có spec riêng có ích.
- `skipAuth` là cách duy nhất để gọi API không kèm token; refresh vì thế vẫn có `Accept-Language` và lỗi vẫn là `ApiError`.
- Mọi request mang `X-Client-Surface: backoffice` (BR-AUTH-08). Backend chỉ đọc header ở `POST /auth/login` và `POST /auth/google`: thiếu header là 400, Tài khoản Khách hàng ở bề mặt back-office là 401 như sai mật khẩu.
- Mọi `lib/api/<entity>.api.ts` gọi Backend qua [`ContractClient`](../../../src/shared/api/client/contractClient.ts) (`createContractClient(http)`, issue 06): method, path (bỏ tiền tố `/api/v1` vì `baseURL` đã có), path params, query, body và response 2xx suy từ `paths` của Generated API đang pin. Path lạ, method sai, thiếu body/path param, field lạ đều lỗi lúc `npm run typecheck`; ca mẫu ở [`contractClient.spec.ts`](../../../src/shared/api/client/contractClient.spec.ts). Không ép kiểu `as DTO` ở endpoint: kiểu response lấy từ `ContractResponse`, kiểu body từ `ContractBody`. Transport, refresh 401, `ApiError`, `signal`, `skipAuth`, `noRefresh` vẫn là của HttpClient.
- Endpoint chưa có trong API Contract nằm ở `lib/api/<module>.pending-api.ts` và gọi HttpClient trực tiếp với `HasPaths = false` (path tự do, body/response `unknown`); route giữ `PendingPermission`. Chạy generator không tự bật kiểm kiểu caller. Quyết định nằm ở [ADR 0003](../adr/0003-backend-api-boundary.md) và [ADR 0005](../adr/0005-backend-code-in-owning-module.md).
- `OPENAPI_URL` trong `.env.development` pin asset `openapi.json` của một tag `openapi-v*` do Backend phát hành. Đổi hợp đồng = cập nhật tag ở đây rồi chạy `npm run gen:api`; job CI `openapi-contract` sinh lại và fail khi `api.generated.ts` lệch. Muốn sinh từ Backend local thì ghi đè `OPENAPI_URL` trong `.env.local`.
- Backend sở hữu quy tắc phát hành và thay đổi Contract Version ([ADR 0002](https://github.com/LuongCongThanh/be-demo/blob/dev/docs/canonical/adr/0002-uri-versioned-api-contract.md)). CMS theo dõi tag mới bằng [contract-bump.yml](../../../.github/workflows/contract-bump.yml) và [contract-bump.sh](../../../scripts/contract-bump.sh); chi tiết thao tác nằm tại các file đó.
- Quyền: `Permission` là enum của API (khai báo trong `modules/auth/lib/api/auth.api.ts`, ADR 0005). `meta.permission`, `can()` và widget chỉ nhận `Permission` hoặc `PendingPermission` (quyền của màn hình chưa có API, không bao giờ được cấp). Không tự đặt chuỗi quyền mới, không kiểm theo tên Vai trò.
- Upload ảnh trực tiếp lên storage không qua HttpClient: [storageUpload.service.ts](../../../src/modules/products/lib/services/storageUpload.service.ts) dùng XHR POST với fields/file, có progress và hủy, không gắn token/credentials. [Form và ảnh](README.md) giữ mô tả lifecycle.

## Session và composition root

**Session** = ai đang đăng nhập (token) và điều xảy ra khi token đổi. Một module sâu ở `shared/api/session/session.ts`, không phụ thuộc Vue context (interceptor gọi nó ngoài `setup`) và không import Vue Query hay `app/`: nó chỉ biết token và các callback runtime truyền vào (`callRefresh`, `clearCache`, `onAuthFailure`, `onLoggedOut`):

> Nguồn: [`src/shared/api/session/session.ts`](../../../src/shared/api/session/session.ts) — tài liệu không chép lại code, đọc file.

- `restore()` thử khôi phục phiên bằng Refresh cookie một lần. Nếu chỉ có `restore()` và Backend trả 401, người dùng là khách và Session không phát `authFailure`.
- `refresh()` dùng chung request đang chạy với `restore()` hoặc `refresh()` khác. Khi có `refresh()` tham gia và Backend trả 401, Session xoá Access token và phát `authFailure`. App runtime chuyển về Login kèm `redirect` nếu đang ở trang khác. Lỗi mạng/5xx được ném tiếp và giữ nguyên token. `refresh({ silent: true })` không phát `authFailure`; chỉ dùng khi người dùng đang đăng xuất. Nếu request khác đang chờ cùng lượt refresh đó thì `authFailure` vẫn phát cho request ấy.
- State nằm trong `useSessionStore` (Pinia, `session.store.ts`, nội bộ `session/`; lint chặn import từ ngoài), chỉ gồm token. Thông tin user nằm ở `modules/auth` (store nội bộ), type `CurrentUser` ở endpoint `modules/auth/lib/api/auth.api.ts`.
- `modules/auth` **bọc** Session: `useAuth().login()` gọi API rồi `session.signIn()`; khi người dùng đăng xuất, `useAuth().logout()` và `logoutAll()` gọi Backend thu hồi phiên, nhận `401` thì refresh im lặng một lần rồi gọi lại một lần. Dù thu hồi được hay không, CMS vẫn xóa user rồi gọi `session.logout()`; không thu hồi được thì báo theo [bảng lỗi](../conventions/api-errors.md#xử-lý-lỗi-global-hay-internal). Không còn `createAuthAdapter`.
- `session.logout()` gọi `clearCache`, được [App runtime](../../../src/app/runtime.ts) nối với `queryClient.clear()`. Từ lúc đó tới lần `signIn()` kế tiếp hoặc khi tải lại trang, `restore()` và `refresh()` không gọi Backend, và kết quả của lượt refresh đang chạy dở bị bỏ: refresh cookie chưa bị thu hồi không tự mở lại phiên. Nhánh `onAuthFailure` chỉ điều hướng. Việc xoá cache khi gặp Expired session là yêu cầu đang chờ kiểm chứng ở [CMS-AUTH-02.b và CMS-E2E-05](../testing/traceability.md).
- Composable lấy Session qua `useSession()` (inject); Vue component không gọi `useSessionStore` trực tiếp.

**Composition root — `createAppRuntime()` ([ADR 0002](../adr/0002-state-runtime-and-session.md)):**

> Nguồn: [`src/app/runtime.ts`](../../../src/app/runtime.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/main.ts`](../../../src/main.ts) — tài liệu không chép lại code, đọc file.

- `transport` là override nội bộ dành cho test (không lộ kiểu axios ra feature).
- Một cách duy nhất cho `*.api.ts`: `createXxxApi(http)` nhận HttpClient làm tham số (`app/runtime.ts` và test truyền client vào), còn `useXxxApi()` gọi `createXxxApi(useHttpClient())` cho composable và query. Không import singleton.
- `runtime.spec.ts`: dựng runtime với transport mock → request có token + `Accept-Language`; `authFailure` điều hướng về `auth.login`. Đây là test cho wiring prod.

## Một Store, không có header Store

- Hệ thống chỉ có **một Store**: không có khái niệm Store đang quản lý, không có `StoreScope`, `switchStore` hay `storeId`, và HttpClient **không** gửi header `X-Store-Id`.
- Query key không chứa Store (`['products', 'list', params]`); file `*.api.ts` không cần tham số Store.
- Session chỉ giữ access token; `localStorage` không còn key `cms.session.storeId` (bootstrap Session xoá key cũ còn sót).

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../../README.md).
