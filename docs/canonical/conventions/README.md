# Hướng dẫn phát triển CMS

> **Tài liệu chính thống**: phải tuân theo khi viết code và xây tính năng.

Quy ước hiện hành được chia theo chủ đề bên dưới; không cần đọc toàn bộ để sửa một module. Toàn bộ `src/` đã theo [ADR 0001–0005](../adr/0001-domain-workflows-and-vue-naming.md): nghiệp vụ trong `src/modules/` với một `lib/` mỗi module ([ADR 0004](../adr/0004-module-lib-layout.md)), code gọi Backend ở `lib/api/` của module sở hữu và lõi ở `shared/api/` ([ADR 0005](../adr/0005-backend-code-in-owning-module.md)). Các ký hiệu §A–§U trong tài liệu cũ được đối chiếu sang file chủ đề ở bảng cuối trang.

## Theo chủ đề

- [Quy chuẩn tài liệu](documentation.md)

- [Cấu trúc source và import alias](project-structure.md)
- [Quy tắc đặt tên](naming.md)
- [Ranh giới module và ESLint](module-boundaries.md)
- [Tổ chức một module](module-structure.md)
- [Git, commit và pull request](../../../CONTRIBUTING.md)
- [Toolchain và dependency](tooling.md)
- [Ngôn ngữ giao diện](localization.md)
- [Kiểm thử và runtime dùng chung](../testing/runtime.md)
- [Chiến lược kiểm thử](../testing/strategy.md) và [traceability](../testing/traceability.md)
- [UI, token và theme](ui-components.md)
- [HTTP client và Session](../architecture/http-session.md)
- [Lỗi API, dialog và toast](api-errors.md)
- [PWA và chặn index](../architecture/pwa.md)
- [Navigation và tiện ích vận hành](../architecture/app-capabilities.md)
- [Luồng dữ liệu và trách nhiệm code](../architecture/data-flow.md)

- [Trạng thái tài liệu và tích hợp](../architecture/README.md)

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
| §I              | [Testing](../testing/runtime.md)                                         |
| §J, §L          | [UI/token/theme](ui-components.md); visual rules thuộc DESIGN |
| §M              | [HTTP/Session](../architecture/http-session.md)                               |
| §O, §P          | [Lỗi và feedback](api-errors.md)                              |
| §R              | [PWA](../architecture/pwa.md)                                                 |
| §S              | [Navigation và capabilities](../architecture/app-capabilities.md)             |
| §T, §U          | [Luồng dữ liệu và trách nhiệm](../architecture/data-flow.md)                  |

Đây chỉ là bảng điều hướng, không phải bản policy thứ hai. Các mục chưa chuyển source vẫn giữ nội dung hiện hành trong guide; ADR sở hữu đích migration.
