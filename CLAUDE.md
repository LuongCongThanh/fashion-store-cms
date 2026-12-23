# CLAUDE.md

## Tài liệu: chính thống và bổ trợ

- **Tài liệu chính thống** (phải tuân theo khi viết code và xây tính năng): `docs/canonical/` (ADR, conventions, architecture, testing), `DESIGN.md`, `GLOSSARY.md`, `CONTRIBUTING.md`.
- **Tài liệu bổ trợ** (chỉ tham khảo, không phải luật): `docs/supporting/` (plan, research, archive, guides).
- Khi tài liệu nói khác nhau: source/config đúng về hành vi hiện tại → ADR đúng về quyết định → guide. Không bao giờ lấy tài liệu bổ trợ làm căn cứ để viết code.
- Danh sách đầy đủ: [docs/README.md](docs/README.md).

## UI

Đọc `DESIGN.md` trước khi sửa UI. Đây là hợp đồng thiết kế; skill thiết kế bên ngoài chỉ dùng để góp ý hoặc audit.

## Agent skills

### Issue tracker

Issue và spec là file Markdown trong `docs/supporting/plan/tasks/{todo,done,wontfix}/<NN>-<feature>/`; map Wayfinder ở `docs/supporting/plan/initiatives/`. Xem `docs/agents/issue-tracker.md`.

Giao một ticket từ spec tới PR: skill dùng chung `delivering-tickets` cộng overlay `.agents/skills/delivery-ticket-cms/` (gọi `/delivery-ticket-cms <NN|NN-II>`), theo [ADR 0007](docs/canonical/adr/0007-ticket-delivery-overlay.md).

### Domain docs

Một context, một `GLOSSARY.md` ở gốc repo. ADR ở `docs/canonical/adr/`. Xem `docs/agents/domain.md`.

ADR bị thay thì giữ lại: ADR mới ghi `supersedes`, ADR cũ ghi `superseded-by` ([docs-structure](docs/agents/docs-structure.md)). Luật này thắng câu bảo xóa ADR cũ trong skill `domain-modeling`; chỉ xóa ADR khi người dùng yêu cầu.

## Làm việc trong repo này

- Đọc `docs/canonical/conventions/README.md` trước khi sửa code ứng dụng, và `docs/canonical/architecture/README.md` khi thay đổi vượt ranh giới module hoặc API.
- Đọc `DESIGN.md` trước khi sửa UI; nó vẫn là hợp đồng UI.
- Kiểm UI trên trình duyệt (Playwright MCP hoặc Playwright: chạy app, đăng nhập, chụp màn hình) theo `docs/supporting/guides/local-ui-check.md`.
- Dùng `feature` cho việc triển khai, `vitest` cho việc liên quan tới test, và `api-security-review` chỉ để review tĩnh, chỉ đọc, API Contract hoặc phần xử lý bảo mật phía client.
- `api-security-review` không cho gửi request tới service đang chạy, quét chủ động, hay dùng credentials. Chỉ review code phía client và contract; authorization của Backend phải kiểm ở repo Backend.
- Chỉ dùng `.agents/skills/ship-pr/` khi người dùng yêu cầu ship một thay đổi. Ngoài ra, không commit, không push, không mở PR.
- Không ghi tên công cụ AI, model hay agent, hoặc AI attribution (`Co-Authored-By`, "Generated with …") vào commit, tiêu đề hay nội dung PR, review, comment. Khi nhắc tới agent, viết "every agent". Hook và CI thực thi luật này ([git flow](docs/agents/git-flow.md#5-không-ghi-ai-attribution)).
- Dùng npm script khai báo trong repo này và mẫu test/config sẵn có. Không suy lệnh hay quy ước framework từ repo bên cạnh.
- Ngôn ngữ: tên, code, commit và tiêu đề PR viết tiếng Anh; lời văn tài liệu, comment và nội dung PR viết tiếng Việt; mỗi thuật ngữ giữ một tên tiếng Anh theo `GLOSSARY.md` ([quy chuẩn tài liệu](docs/canonical/conventions/documentation.md)).

## Cấu hình AI và skill

- Hướng dẫn chung cho cả repo nằm ở file này; `AGENTS.md` trỏ về đây. File đầu vào của từng nền tảng link tới các file này, không chép lại luật.
- `.agents/skills/` là nguồn chuẩn của skill dự án. Skill bật cho Claude Code và GitHub Copilot có bản mirror ở `.claude/skills/` và `.github/skills/`.
- Sửa skill ở `.agents/skills/`, rồi cập nhật các mirror đã chọn trong cùng thay đổi. Không sửa riêng một mirror. Trước khi xong, kiểm tra thủ công các mirror khớp nguồn, gồm cả file được tham chiếu; skill của repo không dùng symlink.
- Settings/hooks của Claude, settings/hooks của Codex và file riêng của Copilot giữ định dạng gốc. Giữ nguyên permission, hook và workflow đang có; không chép settings local hay đường dẫn tuyệt đối của máy giữa các nền tảng.
