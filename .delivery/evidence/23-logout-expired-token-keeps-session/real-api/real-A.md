# real-A: Backend local thật (2026-12-24T10:57:24.012Z)

- CMS: build từ mã của nhánh, phục vụ ở cổng 3104, proxy tới be-demo `http://localhost:8080`. Contract đang pin: `openapi-v0.22.0`.
- Tài khoản: Quản lý shop thử `t0702-mgr-…`. Mật khẩu, token và link không được ghi ra đâu.
- Token: chờ tới `exp` + 5 giây của access token thật.
- Lệnh: `MODE=real node real-a.cjs` (script Playwright headless, ngoài repo). Lượt này chạy một lần, mọi bước đạt.

| Bước | Kiểm | Quan sát | |
| --- | --- | --- | --- |
| L0 | access tokens are past exp | `{"mode":"real"}` | PASS |
| L1 | sign out: 401, one refresh, revoked, plain login, no notice | `{"calls":["/auth/logout 401","/auth/refresh 200","/auth/logout 200"],"url":"/login","notice":0}` | PASS |
| L1 | reload stays on login | `{"calls":["/auth/refresh 401"],"path":"/login"}` | PASS |
| L2 | control: the third browser is still signed in before sign out of all devices | `{"calls":["/auth/refresh 200"],"path":"/"}` | PASS |
| L2 | sign out of all devices: 401, one refresh, revoked, plain login, no notice | `{"calls":["/auth/logout-all 401","/auth/refresh 200","/auth/logout-all 200"],"url":"/login","notice":0}` | PASS |
| L2 | reload stays on login | `{"calls":["/auth/refresh 401"],"path":"/login"}` | PASS |
| L2 | the third browser is signed out too | `{"calls":["/auth/refresh 401"],"path":"/login?redirect=/"}` | PASS |

L1 chạy ở vi, nền sáng, 1280, bằng bàn phím. L2 chạy ở en, nền tối, 375.

Trước lượt này, script được thử nhanh với token bị làm hỏng ở lần gọi đầu; các lần thử đó không phải bằng chứng.
