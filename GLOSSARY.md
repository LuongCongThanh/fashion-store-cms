# Glossary

Thuật ngữ **kỹ thuật** của app CMS. Nghĩa nghiệp vụ (Product, Variant, Voucher, Order, Internal account, …) do Backend sở hữu và được ghi trong [GLOSSARY.md của Backend](https://github.com/LuongCongThanh/be-demo/blob/dev/GLOSSARY.md); CMS không định nghĩa lại các thuật ngữ đó.

| Thuật ngữ | Nghĩa |
| --- | --- |
| **Session** | Ai đang đăng nhập (token) và hệ quả khi nó đổi (refresh, xoá cache, chuyển về trang đăng nhập). Là module `shared/api/session/` (public entry `session/session`, ADR 0002). Không phải "thông tin tài khoản": phần đó thuộc `modules/auth` (`useAuth`). |
| **App runtime** | Object đầy đủ dựng một lần cho app (pinia, i18n, router, notifier, Session, HttpClient, QueryClient), do `createAppRuntime()` trong `app/runtime.ts` tạo (ADR 0002). Production và test dùng cùng hàm này, khác nhau ở override. |
| **Shared module** | Code dùng lại trong `shared/`: có ít nhất hai consumer thật và không chứa tri thức nghiệp vụ (hiện có `shared/components`, `shared/composables`, `shared/form`, `shared/formatting`, `shared/types`; ADR 0001). Code nghiệp vụ nhiều module dùng không phải Shared module: nó là public entry của module sở hữu (ví dụ query đếm Product do `products` sở hữu, `dashboard` dùng). |
| **Module lib** | Thư mục `lib/` trong một module, chứa mọi file hỗ trợ các màn hình của module đó; gốc module chỉ còn view và routes (ADR 0004). `lib/components/common/` chứa component dùng chung giữa các màn hình của **một** module; nó không phải Shared module. |
| **Access token** | JWT sống ngắn, gửi trong header `Authorization` cho request cần bảo vệ. CMS chỉ giữ token này trong memory, không ghi vào Web Storage. Token mang Vai trò cố định (`ADMIN` hoặc `STAFF`) của Internal account; CMS đọc `permissions` từ `GET /me`. |
| **Refresh cookie** | Cookie `HttpOnly` do Backend sở hữu, dùng để đổi lấy Access token ở endpoint refresh. Frontend không đọc được và không gửi nó trong body JSON. |
| **Expired session** | Backend từ chối refresh token (401): người dùng phải đăng nhập lại. Chỉ xảy ra khi đã có phiên: đăng nhập đúng nhưng không nạp được Tài khoản là đăng nhập thất bại, không phải Expired session. Không nhầm với Connection loss. |
| **Connection loss** | Không gọi được Backend hoặc Backend trả lỗi (mạng, timeout, 5xx). Session được giữ; người dùng thử lại. Không phải Expired session. |
| **Generated API** | `api.generated.ts` (trong `shared/api/generated/`, ADR 0005), sinh từ định nghĩa OpenAPI của Backend bằng `npm run gen:api`; không sửa tay. DTO chỉ được import trong `shared/api/` và code gọi Backend (endpoint, mapper); mapper là nơi duy nhất chuyển DTO → model, và type đi theo owner (ADR 0003). Tài liệu migration phải dùng đúng tên này, không dùng "generated contract". |

Đã bỏ (không còn trong phạm vi): Store, StoreScope, `X-Store-Id`, Promotion và Coupon (dùng **Voucher**), User và Staff user (dùng **Internal account**), Content Page.
