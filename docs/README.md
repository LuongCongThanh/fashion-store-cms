# Tài liệu CMS

Tài liệu chia hai nhóm theo [quy ước tài liệu của CMS](agents/docs-structure.md).

| Nhóm | Ở đâu | Dùng thế nào |
| --- | --- | --- |
| **Tài liệu chính thống** | [canonical/](canonical/), [DESIGN.md](../DESIGN.md), [GLOSSARY.md](../GLOSSARY.md), [CONTRIBUTING.md](../CONTRIBUTING.md) | Luật phải tuân theo khi viết code và xây tính năng |
| **Tài liệu bổ trợ** | [supporting/](supporting/) | Thiết kế từng tính năng, nghiên cứu, hướng dẫn thao tác, lịch sử. Chỉ tham khảo, không phải luật |
| Hướng dẫn agent | [agents/](agents/) | Issue tracker, glossary, Git flow và quy tắc tài liệu của CMS |

Khi tài liệu nói khác nhau: source/config đúng về hành vi hiện tại → ADR đúng về quyết định → guide trong `canonical/`. Tài liệu bổ trợ không bao giờ là căn cứ để viết code. Ticket đang mở là căn cứ cho riêng tính năng của nó; khi xong, quy tắc còn dùng lâu dài phải chuyển vào `canonical/`.

## Bắt đầu theo công việc

| Bạn đang làm gì? | Đọc trước |
| --- | --- |
| Làm quen kiến trúc CMS | [Tổng quan](canonical/architecture/README.md), [cấu trúc source](canonical/conventions/project-structure.md) |
| Thêm hoặc sửa một module | [Naming](canonical/conventions/naming.md), [khung module](canonical/conventions/module-structure.md), [boundary](canonical/conventions/module-boundaries.md) |
| Sửa API, Session hoặc cache | [HTTP/Session](canonical/architecture/http-session.md), [luồng dữ liệu](canonical/architecture/data-flow.md), [xử lý lỗi](canonical/conventions/api-errors.md) |
| Sửa form hoặc upload ảnh | [Form và ảnh](canonical/architecture/README.md#form-và-ảnh-sản-phẩm), [luồng dữ liệu](canonical/architecture/data-flow.md) |
| Sửa route hoặc quyền truy cập | [Navigation flow](canonical/architecture/navigation.md), [auth và state](canonical/architecture/README.md#auth-permission-và-state) |
| Sửa giao diện | [DESIGN.md](../DESIGN.md), [UI/token/theme](canonical/conventions/ui-components.md) |
| Viết test hoặc kiểm tra thay đổi | [Chiến lược kiểm thử](canonical/testing/strategy.md), [traceability](canonical/testing/traceability.md), [runtime kiểm thử](canonical/testing/runtime.md), [kiểm giao diện ở máy local](supporting/guides/local-ui-check.md) |
| Chuẩn bị commit hoặc PR | [Git workflow](../CONTRIBUTING.md), [CLAUDE.md](../CLAUDE.md) |
| Sửa hoặc thêm tài liệu | [Quy chuẩn tài liệu](canonical/conventions/documentation.md) |

## Tài liệu chính thống

[Hướng dẫn phát triển](canonical/conventions/README.md) định tuyến theo naming, boundary, Git, tooling, i18n, testing, UI, HTTP/Session, lỗi, PWA và luồng dữ liệu. [Kiến trúc CMS](canonical/architecture/README.md) giữ tổng quan source, auth/state, form/media và tích hợp. [Chiến lược kiểm thử](canonical/testing/strategy.md) và [traceability](canonical/testing/traceability.md) giữ cách kiểm.

| Quyết định | ADR |
| --- | --- |
| Ownership theo module và naming Vue | [ADR 0001](canonical/adr/0001-domain-workflows-and-vue-naming.md) |
| State, runtime và Session | [ADR 0002](canonical/adr/0002-state-runtime-and-session.md) |
| Ranh giới Backend và kiểu API | [ADR 0003](canonical/adr/0003-backend-api-boundary.md) |
| Cây thư mục trong module (`lib/`) | [ADR 0004](canonical/adr/0004-module-lib-layout.md) |
| Code gọi Backend nằm ở module sở hữu | [ADR 0005](canonical/adr/0005-backend-code-in-owning-module.md) |
| Khai báo nơi hiển thị lỗi API | [ADR 0006](canonical/adr/0006-declarative-error-display.md) |

- Phiên bản dependency/scripts: [package.json](../package.json), lockfile và [CI](../.github/workflows/ci.yml).
- Thuật ngữ kỹ thuật: [GLOSSARY.md](../GLOSSARY.md); nghĩa nghiệp vụ lấy từ Backend.
- API readiness: [trạng thái tích hợp](canonical/architecture/README.md#trạng-thái-tài-liệu-và-tích-hợp). Không dùng ví dụ prototype thay API Contract đã pin.

## Tài liệu bổ trợ

| Thư mục | Giữ gì |
| --- | --- |
| [supporting/plan/](supporting/plan/README.md) | Tracker: Ticket đang làm, đã làm và Initiative (`tasks/{todo,done,wontfix}`, `initiatives/`) |
| [supporting/research/](supporting/research/cms-architecture/README.md) | Nguồn và đánh đổi của thiết kế Vue; [đề xuất tiện ích vận hành chưa làm](supporting/research/app-capabilities-proposal.md). Chỉ thành luật khi Ticket hoặc ADR chấp nhận |
| [supporting/guides/](supporting/guides/local-ui-check.md) | Hướng dẫn thao tác: mở CMS thật trong trình duyệt, đăng nhập, chụp màn hình |
| [supporting/archive/](supporting/archive/README.md) | Lịch sử các đợt đã xong: dựng CMS ban đầu, auth, research cũ, các Initiative đã đóng. Tên quyền, API mẫu, số đo trong đó là snapshot |

## Cây thư mục

```text
docs/
├── README.md
├── agents/             # issue tracker, glossary, git-flow, docs-structure
├── canonical/          # TÀI LIỆU CHÍNH THỐNG
│   ├── adr/            # quyết định đã chấp nhận
│   ├── architecture/   # README, navigation, data-flow, http-session, app-capabilities, pwa
│   ├── conventions/    # README + quy ước viết code theo chủ đề
│   └── testing/        # strategy, traceability, runtime
└── supporting/         # TÀI LIỆU BỔ TRỢ
    ├── plan/           # README, tasks/{todo,done,wontfix}, initiatives/<slug>/map.md
    ├── research/       # cms-architecture, app-capabilities-proposal.md
    ├── guides/         # local-ui-check
    └── archive/        # cms-initial-build, auth-integration, architecture-research, initiatives
```

Mỗi effort nhiều file dùng `README.md` bên trong thư mục của nó; Initiative dùng `map.md`.

## Khác biệt của repo này

- Trạng thái nằm ở dòng `Status:` của từng file `issues/<NN>-<slug>.md`; mỗi issue là một Ticket con, đánh số riêng trong effort.
- Ngoài bộ file chung (`spec.md`, `plan.md`, `guide.md`, `issues/`…), Ticket của CMS có thể có:
  - `map.md`: nhật ký câu hỏi và quyết định thiết kế (ví dụ `done/06-cms-architecture-design/map.md`).
  - `inventory.md`, `baseline.md`: kiểm kê và số đo trước khi làm.
  - `api-contract-checklist.md`: checklist operation của API Contract.
  - `audit.md`, `audit-*.md`: kết quả rà soát (ví dụ `todo/01-ui-ux-hardening/audit-taste.md`).
  - `mockup-decision.md`, `design-skills.md`: quyết định và công cụ thiết kế của Ticket UI.
- `canonical/testing/runtime.md` giữ runtime kiểm thử dùng chung (setup, helper), ngoài `strategy.md` và `traceability.md`.
- Chưa có `canonical/business/` vì luật nghiệp vụ thuộc Backend.
- `npm run docs:check` (`scripts/CheckDocs.ts`, chạy trong CI) kiểm link và anchor trong repo này; tài liệu hiện hành phải dùng URL cho tài liệu bên ngoài. Hồ sơ lịch sử được miễn kiểm tra liên kết tương đối thoát khỏi repo để giữ nguyên snapshot.
