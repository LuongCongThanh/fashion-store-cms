# Hướng dẫn phát triển CMS

> **Tài liệu chính thống**: phải tuân theo khi code.

Quy ước hiện hành được chia theo chủ đề bên dưới; không cần đọc toàn bộ để sửa một module. Theo [ADR 0001](../adr/0001-domain-workflows-and-vue-naming.md), nghiệp vụ trong `src/modules/` với một `lib/` mỗi module ([ADR 0004](../adr/0004-module-lib-layout.md)), code gọi Backend ở `lib/api/` của module sở hữu và lõi ở `shared/api/` ([ADR 0005](../adr/0005-backend-code-in-owning-module.md)). Cách khai báo nơi hiển thị lỗi API theo [ADR 0006](../adr/0006-declarative-error-display.md). Các ký hiệu §A–§U trong tài liệu cũ được đối chiếu sang file chủ đề ở bảng cuối trang.

## Theo chủ đề

| Chủ đề | Tài liệu chuẩn | Phạm vi |
| --- | --- | --- |
| Tài liệu | [Quy chuẩn tài liệu](documentation.md) | Cấu trúc, ngôn ngữ và cách cập nhật docs |
| Cấu trúc source | [Cấu trúc và import alias](project-structure.md) | Thư mục, alias và quy tắc import |
| Naming | [Quy tắc đặt tên](naming.md) | Tên module, file, component và symbol |
| Boundary | [Ranh giới module và ESLint](module-boundaries.md) | Ownership, public API và luật import |
| Module | [Tổ chức một module](module-structure.md) | Cấu trúc thư mục và trách nhiệm trong module |
| Git | [Commit và pull request](../../../CONTRIBUTING.md) | Branch, commit, kiểm tra và PR |
| Toolchain | [Toolchain và dependency](tooling.md) | Runtime, package manager, scripts và dependency |
| Ngôn ngữ giao diện | [Localization](localization.md) | Locale, translation key và nội dung UI |
| Kiểm thử | [Chiến lược](../testing/strategy.md), [traceability](../testing/traceability.md), [runtime](../testing/runtime.md) | Phạm vi, bằng chứng còn thiếu và cách dựng test |
| Giao diện | [UI, token và theme](ui-components.md) | Component dùng chung, token và theme |
| HTTP và Session | [HTTP client và Session](../architecture/http-session.md) | Request, authentication và vòng đời Session |
| Lỗi và phản hồi | [Lỗi API, dialog và toast](api-errors.md) | Chuẩn hóa lỗi và thông báo cho người dùng |
| PWA | [PWA và chặn index](../architecture/pwa.md) | Cài đặt, cache và khả năng được index |
| Navigation | [Sơ đồ điều hướng](../architecture/navigation.md), [Navigation và tiện ích vận hành](../architecture/app-capabilities.md) | Route và quyền truy cập; sidebar, title suy từ route meta; cảnh báo rời trang; tool cho dev |
| Luồng dữ liệu | [Luồng dữ liệu và trách nhiệm code](../architecture/data-flow.md) | Hướng dữ liệu và vị trí xử lý |
| Tài liệu và tích hợp | [Trạng thái tài liệu và tích hợp](../architecture/README.md) | Tình trạng hiện hành và readiness tích hợp |

Mỗi chủ đề có một nơi giữ nội dung chuẩn. Khi sửa policy, cập nhật file chủ đề và source/config thực thi trong cùng thay đổi.

## Tra tham chiếu cũ

| Mục cũ          | Nơi giữ nội dung hiện hành                                    |
| --------------- | ------------------------------------------------------------- |
| §A, §N          | [Cấu trúc và alias](project-structure.md)                     |
| §B.1–§B.2       | [Naming](naming.md)                                           |
| §B.3, §E, §Q.3  | [Boundary và public API](module-boundaries.md)                |
| §C, §D, §F.1    | [Git workflow](../../../CONTRIBUTING.md)                               |
| §F.2, §Q.1–§Q.2 | [Khung module](module-structure.md)                          |
| §G, §K          | [Toolchain](tooling.md)                                       |
| §H              | [i18n](localization.md)                                       |
| §I              | [Testing](../testing/strategy.md)                                        |
| §J, §L          | [UI/token/theme](ui-components.md); visual rules thuộc DESIGN |
| §M              | [HTTP/Session](../architecture/http-session.md)                               |
| §O, §P          | [Lỗi và feedback](api-errors.md)                              |
| §R              | [PWA](../architecture/pwa.md)                                                 |
| §S              | [Navigation và capabilities](../architecture/app-capabilities.md)             |
| §T, §U          | [Luồng dữ liệu và trách nhiệm](../architecture/data-flow.md)                  |

Đây chỉ là bảng điều hướng, không phải bản policy thứ hai. Quy tắc source hiện hành nằm trong các file chủ đề phía trên và source/config tương ứng; ADR ghi quyết định và các phần đã bị thay thế.
