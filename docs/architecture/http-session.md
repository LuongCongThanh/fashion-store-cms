# HTTP client và Session

> Policy hiện hành cho source chưa migrate; xem [ADR](../adr/0001-domain-workflows-and-vue-naming.md) cho phần đã chuyển.

## HTTP client và seam với auth

`integrations/` không được import `modules/` hay `features/`. HttpClient nhận auth qua một collaborator `Session` (`integrations/backend/session/`) và locale qua `getLocale`; mọi thứ được nối trong `createAppRuntime()` (`app/runtime.ts`, D37).

## Interface hẹp, không lộ axios

> Nguồn: [`src/integrations/backend/client/httpClient.ts`](../../src/integrations/backend/client/httpClient.ts) — tài liệu không chép lại code, đọc file.

- Không trả `AxiosInstance`: caller không đổi được `validateStatus`, không gắn interceptor riêng, không đi vòng qua chuẩn hoá lỗi. Thay transport tập trung ở `httpClient.ts`, giữ interface của caller.
- `HTTP_CLIENT_KEY` và `useHttpClient()` nằm chung `httpClient.ts` (một module, một file interface).
- `HttpClientDeps` không có kiểu axios. Test thay transport bằng `deps.transport` (qua `createAppRuntime({ transport })`), không có hàm nội bộ riêng cho test.
- **Một module** (`httpClient.ts`): không tách `AxiosTransport` / `RefreshQueue` / `NormalizeError`, không cần rule ESLint `noClientInternals` (D40). Chỉ tách khi file > ~300 dòng **và** phần tách ra có spec riêng có ích.
- `skipAuth` là cách duy nhất để gọi API không kèm token; refresh vì thế vẫn có `Accept-Language` và lỗi vẫn là `ApiError`.
- Endpoint đã chuyển gọi Backend qua [`ContractClient`](../../src/integrations/backend/client/contractClient.ts) (`createContractClient(http)`, issue 06): method, path (bỏ tiền tố `/api/v1` vì `baseURL` đã có), path params, query, body và response 2xx suy từ `paths` của Generated API đang pin. Path lạ, method sai, thiếu body/path param, field lạ đều lỗi lúc `npm run typecheck`; ca mẫu ở [`contractClient.spec.ts`](../../src/integrations/backend/client/contractClient.spec.ts). Không ép kiểu `as DTO` ở endpoint: kiểu response lấy từ `ContractResponse`, kiểu body từ `ContractBody`. Transport, refresh 401, `ApiError`, `signal`, `skipAuth`, `noRefresh` vẫn là của HttpClient.
- Endpoint chưa chuyển vẫn gọi HttpClient với `HasPaths = false` (path tự do, body/response `unknown`) cho tới slice của nó; slice 07–14 đổi endpoint của mình sang `createContractClient` và đánh dấu dòng checklist `typed`. Chạy generator không tự bật kiểm kiểu caller. Quyết định nằm ở [ADR 0003](../adr/0003-backend-api-boundary.md).
- `OPENAPI_URL` trong `.env.development` pin asset `openapi.json` của một tag `openapi-v*` của be-demo. Đổi hợp đồng = đổi tag ở đây rồi chạy `npm run gen:api`; job CI `openapi-contract` sinh lại và fail khi `api.generated.ts` lệch. Muốn sinh từ BE local thì ghi đè `OPENAPI_URL` trong `.env.local`.
- Flow Contract Version/Breaking Change/merge order theo [workspace](../../../shared/agents/workspace.md). Automation thực thi ở [contract-bump.yml](../../.github/workflows/contract-bump.yml) và [contract-bump.sh](../../scripts/contract-bump.sh); không chép thêm một policy bump tag khác ở đây.
- Quyền: `Permission` là enum của API (`integrations/backend/permission.ts`). `meta.permission`, `can()` và widget chỉ nhận `Permission` hoặc `PendingPermission` (quyền của màn hình chưa có API, không bao giờ được cấp). Không tự đặt chuỗi quyền mới, không kiểm theo tên Vai trò.
- Upload ảnh trực tiếp lên storage không qua HttpClient: [storageUpload.service.ts](../../src/modules/products/images/services/storageUpload.service.ts) dùng XHR POST với fields/file, có progress và hủy, không gắn token/credentials. [Form và ảnh](README.md) giữ mô tả lifecycle.

## Session và composition root

**Session** = ai đang đăng nhập (token) và điều xảy ra khi token đổi. Một module sâu ở `integrations/backend/session/session.ts`, không phụ thuộc Vue context (interceptor gọi nó ngoài `setup`) và không import Vue Query hay `app/`: nó chỉ biết token và các callback runtime truyền vào (`callRefresh`, `clearCache`, `onAuthFailure`, `onLoggedOut`):

> Nguồn: [`src/integrations/backend/session/session.ts`](../../src/integrations/backend/session/session.ts) — tài liệu không chép lại code, đọc file.

- State nằm trong `useSessionStore` (Pinia, `session.store.ts`, nội bộ `session/`; lint chặn import từ ngoài), chỉ gồm token. Thông tin user nằm ở `modules/auth` (store nội bộ), type `CurrentUser` ở endpoint `integrations/backend/endpoints/auth.api.ts`.
- `modules/auth` **bọc** Session: `useAuth().login()` gọi API rồi `session.signIn()`; `useAuth().logout()` thu hồi refresh cookie theo best-effort, xóa user rồi gọi `session.logout()`. Không còn `createAuthAdapter`.
- Xoá cache khi logout chỉ xảy ra **trong Session** — một chỗ duy nhất: `logout()` gọi `clearCache`, runtime nối nó với `queryClient.clear()`.
- Composable lấy Session qua `useSession()` (inject); Vue component không gọi `useSessionStore` trực tiếp.

**Composition root — `createAppRuntime()` (D37):**

> Nguồn: [`src/app/runtime.ts`](../../src/app/runtime.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/main.ts`](../../src/main.ts) — tài liệu không chép lại code, đọc file.

- `transport` là override nội bộ dành cho test (không lộ kiểu axios ra feature).
- Một cách duy nhất: `*.api.ts` lấy client bằng `useHttpClient()` trong composable; không nhận client làm tham số, không import singleton.
- `Runtime.spec.ts`: dựng runtime với transport mock → request có token + `Accept-Language`; `authFailure` điều hướng về `auth.login`. Đây là test cho wiring prod.

## Một Store, không có header Store

- Hệ thống chỉ có **một Store**: không có khái niệm Store đang quản lý, không có `StoreScope`, `switchStore` hay `storeId`, và HttpClient **không** gửi header `X-Store-Id`.
- Query key không chứa Store (`['products', 'list', params]`); file `*.api.ts` không cần tham số Store.
- Session chỉ giữ access token; `localStorage` không còn key `cms.session.storeId` (bootstrap Session xoá key cũ còn sót).

---

Tra cứu: [Mục lục chủ đề](../conventions/README.md) · [Toàn bộ tài liệu](../README.md).
