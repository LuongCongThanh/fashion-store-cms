# Tài liệu CMS

Đối chiếu ngày 26/11/2026. Mỗi file giữ một chủ đề; file mục lục giúp chọn phần cần đọc. Source/config chứng minh hành vi hiện tại; ADR giữ quyết định; tracker giữ tiến độ.

## Bắt đầu theo công việc

| Bạn đang làm gì?                 | Đọc trước                                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Làm quen kiến trúc CMS           | [Tổng quan](architecture/README.md), [cấu trúc source](conventions/project-structure.md)                               |
| Thêm hoặc sửa một module         | [Naming](conventions/naming.md), [khung module](conventions/module-structure.md), [boundary](conventions/module-boundaries.md) |
| Sửa API, Session hoặc cache      | [HTTP/Session](architecture/http-session.md), [luồng dữ liệu](architecture/data-flow.md), [xử lý lỗi](conventions/api-errors.md)   |
| Sửa form hoặc upload ảnh         | [Form và ảnh](architecture/README.md#form-và-ảnh-sản-phẩm), [luồng dữ liệu](architecture/data-flow.md)                  |
| Sửa route hoặc quyền truy cập    | [Navigation flow](architecture/navigation.md), [auth và state](architecture/README.md#auth-permission-và-state)   |
| Sửa giao diện                    | [DESIGN.md](../DESIGN.md), [UI/token/theme](conventions/ui-components.md)                                              |
| Viết test hoặc kiểm tra thay đổi | [Testing](testing/runtime.md), [kiểm giao diện ở máy local](testing/local-ui-check.md), [scripts và CI](architecture/README.md#môi-trường-scripts-và-xác-minh)              |
| Chuẩn bị commit hoặc PR          | [Git workflow](../CONTRIBUTING.md), [CLAUDE.md](../CLAUDE.md)                                                 |
| Sửa hoặc thêm tài liệu           | [Quy chuẩn tài liệu](conventions/documentation.md)                                                                     |

## Quy ước hiện hành

[Hướng dẫn phát triển](conventions/README.md) định tuyến theo naming, boundary, Git, tooling, i18n, testing, UI, HTTP/Session, lỗi, PWA và luồng dữ liệu. [Kiến trúc CMS](architecture/README.md) giữ tổng quan source, auth/state, form/media và tích hợp. Các hướng dẫn repo đọc trực tiếp hai đường dẫn này; không giữ file chuyển tiếp tên cũ.

- Phiên bản dependency/scripts: [package.json](../package.json), lockfile và [CI](../.github/workflows/ci.yml).
- Thuật ngữ kỹ thuật: [GLOSSARY.md](../GLOSSARY.md); nghĩa nghiệp vụ lấy từ Backend.
- Agent: [issue tracker](agents/issue-tracker.md) (ticket ở [plan/tasks](plan/README.md)), [domain docs](agents/domain.md).
- API readiness: [trạng thái tích hợp](architecture/README.md#trạng-thái-tài-liệu-và-tích-hợp--2026-11-26). Không dùng ví dụ prototype thay API Contract đã pin.

## Quyết định và công việc tiếp theo

| Chủ đề                                              | Nguồn                                                    |
| --------------------------------------------------- | -------------------------------------------------------- |
| Ownership và naming đích                            | [ADR 0001](adr/0001-domain-workflows-and-vue-naming.md)  |
| State, runtime và Session đích                      | [ADR 0002](adr/0002-state-runtime-and-session.md)        |
| Backend boundary và API typing đích                 | [ADR 0003](adr/0003-backend-api-boundary.md)             |
| Cây thư mục trong module (`lib/`)                   | [ADR 0004](adr/0004-module-lib-layout.md)                |
| Migration cấu trúc (đã xong)                        | [Mục lục migration](plan/tasks/done/06-cms-architecture-design/guide.md) |
| Nối API nghiệp vụ còn lại theo Contract             | [Task 07](plan/tasks/todo/07-mvp-api-integration/spec.md)     |
| UI/UX hardening còn tiếp tục; DESIGN đã có          | [Mục lục UI](plan/tasks/todo/01-ui-ux-hardening/guide.md)               |
| Tracker effort, trạng thái và thứ tự tiếp tục       | [Kế hoạch và tracker](plan/README.md)                   |
| Nguồn và đánh đổi của thiết kế Vue                  | [Mục lục research](research/cms-architecture/README.md)  |

Source chưa chuyển theo guide hiện hành; source đã chuyển theo ADR và policy được cập nhật cùng slice. Không coi thiết kế được duyệt là báo cáo migration đã xong.

## Lịch sử

Hồ sơ các đợt đã xong và đã có trong source (dựng CMS ban đầu, tích hợp auth, research cấu trúc cũ, các map đã đóng) đã xoá khỏi `docs/archive/` ngày 04/12/2026; tra lại bằng git history. Lý do của các quyết định còn hiệu lực nằm ở [ADR](adr/).

## Cây thư mục

```text
docs/
├── README.md
├── architecture/       # README, navigation, data-flow, http-session, app-capabilities, pwa
├── conventions/        # README + quy ước viết code theo chủ đề
├── testing/            # strategy, traceability, runtime, local-ui-check
├── adr/                # quyết định đã chấp nhận
├── plan/               # README, tasks/{todo,done,wontfix}, initiatives/<slug>/map.md
├── research/           # cms-architecture
└── agents/             # tracker, glossary, workspace.md + docs-structure.md (sync từ workspace)
```

Cây thư mục theo [chuẩn tài liệu chung của workspace](agents/docs-structure.md). Mỗi effort nhiều file dùng `README.md` bên trong thư mục của nó; Initiative dùng `map.md`. Tài liệu hiện hành không trộn với lịch sử; `archive/` chỉ tạo lại khi có tài liệu cần giữ mà source chưa thể hiện.

## Khác biệt của repo này

- Một ticket có thể có `audit.md` cho kết quả rà soát, và `issues/` chứa ticket con `<NN>-<slug>.md` đánh số riêng trong effort.
- `testing/runtime.md` giữ runtime kiểm thử dùng chung (setup, helper), ngoài `strategy.md` và `traceability.md`. `testing/local-ui-check.md` hướng dẫn mở CMS thật trong trình duyệt, đăng nhập và chụp màn hình.
- Hiện không có `archive/` (đã xoá ngày 04/12/2026); chưa có `business/` vì luật nghiệp vụ thuộc Backend.
- `npm run docs:check` (`scripts/CheckDocs.ts`, chạy trong CI) kiểm link và anchor; link chéo repo chỉ được kiểm khi chạy trong workspace.
