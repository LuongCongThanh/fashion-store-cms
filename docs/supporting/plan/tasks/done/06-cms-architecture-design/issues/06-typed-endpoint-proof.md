# Chứng minh endpoint typed theo API Contract

Type: task
Status: done
Blocked by: 05a, 05b, 05c, 05d
Cross-repo blocked by: cms#08/01

Work Item: `P0-FND-CMS-06` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

Backend client typing, endpoint proof `POST /auth/login` (`AuthController_login_v1`: có body, response và `skipAuth`, đủ để chứng minh cả request lẫn response checking) và toàn bộ operation auth/session đã chuyển ở issue 05, kể cả runtime refresh; compile-time contract cases.

Không hoàn tác sửa đổi ngoài scope. Source migration chỉ bắt đầu sau mapping/baseline của issue 01; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Kiểm method/path/path params/query/body/response, success 200/201/204, signal/error semantics; giữ Axios. Không chỉ bật HasPaths. Proof dùng `POST /auth/login`; nếu issue 01 phát hiện operation này không còn đúng contract đã pin thì chọn lại một operation auth có body + response và ghi lý do. Phần API chưa có tiếp tục bị chặn/ghi riêng. Issue 07 là pilot cấu trúc module products, không phải proof typing.

Sau khi proof, áp dụng typed boundary cho **mọi operation auth/session đã phát hành** được issue 05 bàn giao: login, me, forgot/reset password, logout và refresh tại runtime, theo [checklist operation](../api-contract-checklist.md). Rà mọi direct HTTP/cast/wrapper của phạm vi này; không giới hạn kết quả vào endpoint pilot. Giữ contract thiếu ở trạng thái blocked có evidence, không giả định toàn bộ operation đã release.

## Tiêu chí hoàn tất

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển trong slice.

Ca typecheck reject request sai và accept request đúng; transport runtime tests giữ refresh/errors/cancellation; không as-cast để che contract gap, không tạo endpoint đoán. Mọi operation auth/session đã phát hành trong checklist phải typed, kể cả callRefresh; không còn unverified/legacy-untyped trong phạm vi hoàn tất. Ghi evidence signature/call sites/typecheck và handoff các slice 07–14; pilot xanh riêng lẻ không đủ đóng issue.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. Đánh giá C11 của plan cũ đúng phase trước khi thêm test; không dùng nó để bỏ regression proof hoặc tự cho quyền vượt phase. Nếu vướng quy trình, ghi vào inventory và giải quyết trước edit.

## Tham chiếu

- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 01/12/2026 — blocker sau khi tách 05

Issue 05 tách thành 05a–05d; issue này chờ cả bốn. 05c bàn giao sáu dòng auth/session trong [checklist](../api-contract-checklist.md) ở trạng thái `legacy-untyped`, mọi path auth (kể cả refresh) nằm trong `src/integrations/backend/endpoints/auth.api.ts`. Chờ thêm cms#08/01 (pin `openapi-v0.7.1`) để proof typed trên Contract Version mới nhất.

### 02/12/2026 — report

- **Cách nối kiểu:** `src/integrations/backend/client/contractClient.ts` (`createContractClient(http)`) là lớp mỏng trên HttpClient. Path là key của `paths` trong `generated/api.generated.ts` bỏ tiền tố `/api/v1` (`baseURL` đã chứa nó); `ContractPath<M>` chỉ nhận path có operation cho method đó. Từ operation suy ra: path params (bắt buộc khi có), query (tuỳ chọn, đúng field và kiểu), body (bắt buộc khi contract bắt buộc, cấm khi không có), response = union các body 2xx (204 không body là `undefined`). `NoInfer` giữ cho `init` không kéo `P` sang path khác. Giữ Axios; transport, refresh 401, `ApiError`, `signal`, `skipAuth`, `noRefresh` vẫn của HttpClient. `HasPaths = false` không đổi, để endpoint chưa chuyển vẫn chạy tới slice của nó.
- **Ép kiểu:** mỗi method một chỗ trong `createContractClient` (HttpClient trả `unknown`, kiểu response đã do chữ ký suy từ contract). Endpoint auth không còn `as DTO`.
- **Proof `POST /auth/login`** và toàn bộ auth/session: `createAuthApi` (`login`, `refresh`, `me`, `forgotPassword`, `resetPassword`, `logout`) gọi qua ContractClient; runtime `callRefresh` dùng `createAuthApi.refresh` (từ 05c). `LoginPayload`, `ResetPasswordPayload` đổi thành alias `ContractBody<…>` (trước là interface trùng DTO). Không còn lời gọi `/auth/*` nào ngoài `endpoints/auth.api.ts` (`git grep "'/auth"` trong `src/` trừ spec và generated).
- **Ca compile-time** (`contractClient.spec.ts`, kiểm bằng `npm run typecheck`, `@ts-expect-error` không dùng thì lỗi): chấp nhận login có body + `skipAuth`, `GET /auth/me`, refresh không body, `GET /admin/products` có query, `GET /admin/products/{id}` có path; từ chối path không có trong contract, method sai (`GET /auth/login`), thiếu body, body thiếu field, field lạ, body cho operation không nhận body, thiếu path param, query lạ, kiểu query sai. `expectTypeOf`: body/response của login, refresh, me, và `DELETE …/images/{imageId}` (204) là `undefined`.
- **Ca runtime:** `contractClient.spec.ts` (gửi body, fill path param có mã hoá, query, refresh một lần khi 401, `ApiError`, huỷ bằng `signal`); `endpoints/auth.api.spec.ts` mới (6 operation: path, body, có/không `Authorization`, logout 401 không refresh). Test của `httpClient`, Session, runtime, `useAuth`, ba view giữ nguyên và đạt.
- **Checklist operation:** sáu dòng auth/session `typed`, ghi DTO của từng dòng.
- **Docs:** `docs/canonical/architecture/http-session.md` (cách endpoint đã chuyển dùng ContractClient, endpoint cũ giữ `HasPaths = false` tới slice của nó), `guide.md` (ghi kết quả issue 06).
- **Bàn giao slice 07–14:** đổi endpoint của module sang `createContractClient(http)` trong `integrations/backend/endpoints/<x>.api.ts`; type body/response lấy bằng `ContractBody`/`ContractResponse` thay vì `components['schemas'][…]` + `as`; đánh dấu dòng checklist `typed`. Operation chưa có contract giữ `blocked-no-contract`, không thêm path đoán (ContractClient không cho gọi path ngoài contract). Header param (ví dụ `X-Cart-Session` của Storefront) chưa có slot; CMS hiện không dùng operation nào có header param.
- C11 của plan cũ: không áp dụng thêm; proof regression nằm ở các ca trên.
- Lệnh: `npm run lint`, `typecheck`, `test` (47 file, 401 test), `build`, `knip`, `docs:check`, `format:check`, `git diff --check` đạt.
