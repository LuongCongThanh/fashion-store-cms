# CLAUDE.md

## Tài liệu: chính thống và bổ trợ

- **Tài liệu chính thống** (phải tuân theo khi viết code và xây tính năng): `docs/canonical/` (ADR, conventions, architecture, testing), `DESIGN.md`, `GLOSSARY.md`, `CONTRIBUTING.md`.
- **Tài liệu bổ trợ** (chỉ tham khảo, không phải luật): `docs/supporting/` (plan, research, archive, guides).
- Khi tài liệu nói khác nhau: source/config đúng về hành vi hiện tại → ADR đúng về quyết định → guide. Tài liệu bổ trợ không bao giờ là căn cứ để viết code.
- Danh sách đầy đủ: [docs/README.md](docs/README.md). Lý do: workspace ADR 0007.

## UI

Đọc `DESIGN.md` trước khi sửa giao diện. Đó là hợp đồng thiết kế; skill thiết kế bên ngoài chỉ để góp ý hoặc audit.

## Skill cho agent

### Issue tracker

Issue và spec là file markdown trong `docs/supporting/plan/tasks/{todo,done,wontfix}/<NN>-<feature>/`; map của Wayfinder ở `docs/supporting/plan/initiatives/`. Xem `docs/agents/issue-tracker.md`.

### Domain docs

Một context: một `GLOSSARY.md` ở gốc repo. ADR ở `docs/canonical/adr/`. Xem `docs/agents/domain.md`.

## Cách làm việc trong repo

- Đọc `docs/canonical/conventions/README.md` trước khi sửa code ứng dụng, và `docs/canonical/architecture/README.md` khi thay đổi đi qua ranh giới feature hoặc API.
- Đọc `DESIGN.md` trước khi sửa UI; đó vẫn là hợp đồng giao diện.
- Kiểm UI trên trình duyệt (Playwright MCP hoặc Playwright: chạy app, đăng nhập, chụp màn hình): theo `docs/supporting/guides/local-ui-check.md`.
- Dùng `feature` cho việc triển khai, `vitest` cho việc liên quan test, và `api-security-review` chỉ để review tĩnh, chỉ đọc, API contract hoặc cách client xử lý bảo mật.
- `api-security-review` không cho phép gửi request tới service đang chạy, quét chủ động hay dùng credential. Chỉ review code và contract phía client; quyền phía Backend phải kiểm ở repo Backend.
- Chỉ dùng `.agents/skills/ship-pr/` khi người dùng bảo ship một thay đổi. Ngoài ra không commit, push hay mở PR.
- Không bao giờ ghi tên công cụ, model hay agent AI, hoặc AI attribution (`Co-Authored-By`, "Generated with …") vào commit, tiêu đề hay nội dung PR, review hoặc comment, giống Backend và Storefront. Khi cần nhắc tới agent, viết "every agent". Hook và CI kiểm việc này ([git flow](docs/agents/git-flow.md#5-không-ghi-ai-attribution)).
- Dùng npm script đã khai báo trong repo và mẫu test/config đang có. Không suy lệnh hay quy ước framework từ repo bên cạnh.
- Ngôn ngữ: tên, code, commit và tiêu đề PR viết tiếng Anh; lời văn tài liệu, comment và nội dung PR viết tiếng Việt; thuật ngữ giữ một tên tiếng Anh theo `GLOSSARY.md` ([quy chuẩn tài liệu](docs/canonical/conventions/documentation.md)).

## Cấu hình AI và skill

- Hướng dẫn chung cho cả repo đặt ở file này; `AGENTS.md` trỏ về đây. File vào của từng nền tảng dẫn link tới các file này, không chép lại luật.
- `.agents/skills/` là nguồn gốc của skill dự án. Skill được mở cho Claude Code và GitHub Copilot có bản mirror ở `.claude/skills/` và `.github/skills/`.
- Sửa skill trong `.agents/skills/`, rồi cập nhật các mirror đã chọn trong cùng thay đổi. Không sửa riêng mirror. Trước khi xong, so từng mirror với skill gốc, kể cả file tham chiếu.
- Settings/hook của Claude, settings/hook của Codex và file riêng của Copilot giữ định dạng gốc. Giữ nguyên permission, hook và workflow đang có; không chép setting local hay đường dẫn tuyệt đối của máy giữa các nền tảng.
