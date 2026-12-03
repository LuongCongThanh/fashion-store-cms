# Tài liệu CMS

Đối chiếu ngày 26/11/2026. Mỗi file giữ một chủ đề; file mục lục giúp chọn phần cần đọc. Source/config chứng minh hành vi hiện tại; ADR giữ quyết định; tracker giữ tiến độ.

## Bắt đầu theo công việc

| Bạn đang làm gì?                 | Đọc trước                                                                                                         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Làm quen kiến trúc CMS           | [Tổng quan](architecture/README.md), [cấu trúc source](conventions/project-structure.md)                               |
| Thêm hoặc sửa một feature        | [Naming](conventions/naming.md), [khung feature](conventions/feature-structure.md), [boundary](conventions/module-boundaries.md) |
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
| Migration cấu trúc đã duyệt, chưa triển khai source | [Mục lục migration](plan/tasks/todo/06-cms-architecture-design/guide.md) |
| Nối API nghiệp vụ theo tier, quyết định C1–C17      | [Mục lục API-first](archive/initiatives/api-restructure/map.md)     |
| UI/UX hardening còn tiếp tục; DESIGN đã có          | [Mục lục UI](plan/tasks/todo/01-ui-ux-hardening/guide.md)               |
| Tracker effort, trạng thái và thứ tự tiếp tục       | [Kế hoạch và tracker](plan/README.md)                   |
| Nguồn và đánh đổi của thiết kế Vue                  | [Mục lục research](research/cms-architecture/README.md)  |

Source chưa chuyển theo guide hiện hành; source đã chuyển theo ADR và policy được cập nhật cùng slice. Không coi thiết kế được duyệt là báo cáo migration đã xong.

## Lịch sử

[Archive](archive/README.md) giữ quyết định, tiêu chí và bằng chứng còn giá trị của giai đoạn dựng CMS ban đầu, auth và research cũ. Tên quyền, API mẫu, số đo và trạng thái PR trong đó là snapshot của đợt tương ứng.

Hồ sơ mới nhất: [bỏ file dư và chuẩn hóa cây](archive/initiatives/cms-docs-cleanup/tree-pruning.md). Các đợt trước: [audit cleanup](archive/initiatives/cms-docs-cleanup/audit.md), [chuẩn hóa theo chủ đề](archive/initiatives/cms-docs-cleanup/normalization.md).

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
├── archive/            # cms-initial-build, auth-integration, architecture-research
└── agents/             # tracker, glossary, workspace.md + docs-structure.md (sync từ workspace)
```

Cây thư mục theo [chuẩn tài liệu chung của workspace](agents/docs-structure.md). Mỗi effort nhiều file dùng `README.md` bên trong thư mục của nó; Initiative dùng `map.md`. Tài liệu hiện hành không trộn với lịch sử; archive mỗi bước ưu tiên một hồ sơ gồm đặc tả/kế hoạch và kết quả/review, không giữ bản plan lặp.

Hồ sơ archive mới nhất: [hợp nhất nền tảng và màn hình CMS](archive/initiatives/cms-docs-cleanup/archive-unification.md).

## Khác biệt của repo này

- Một ticket có thể có `audit.md` cho kết quả rà soát, và `issues/` chứa ticket con `<NN>-<slug>.md` đánh số riêng trong effort.
- `testing/runtime.md` giữ runtime kiểm thử dùng chung (setup, helper), ngoài `strategy.md` và `traceability.md`. `testing/local-ui-check.md` hướng dẫn mở CMS thật trong trình duyệt, đăng nhập và chụp màn hình.
- Có `archive/` cho giai đoạn dựng CMS ban đầu; chưa có `business/` vì luật nghiệp vụ thuộc Backend.
- `npm run docs:check` (`scripts/CheckDocs.ts`, chạy trong CI) kiểm link và anchor; link chéo repo chỉ được kiểm khi chạy trong workspace.
