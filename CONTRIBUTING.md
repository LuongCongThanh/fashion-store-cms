# Git, commit và pull request

> Quy ước cấu trúc source hiện hành: [kiến trúc](docs/canonical/architecture/README.md) và [conventions](docs/canonical/conventions/README.md); ADR ghi quyết định kiến trúc và lịch sử thay thế.

Repo này sở hữu Git flow, hook, commit policy và quy trình PR của CMS. Quy tắc chi tiết nằm ở [docs/agents/git-flow.md](docs/agents/git-flow.md); các script và workflow trong repo là nguồn thực thi, không đồng bộ từ repo khác.

## Khác biệt của CMS

- Lệnh của hook:
  - `pre-commit` chạy `npm run git-policy:test` rồi `npx lint-staged` (ESLint `--fix` và Prettier cho file `*.{ts,vue}` đã stage; xem [`lint-staged.config.ts`](lint-staged.config.ts)).
  - `pre-push` chặn push thẳng vào `main`, `dev`, `master`, kiểm tên branch, rồi chạy `npm run typecheck`. Bỏ qua typecheck khi thay đổi so với `origin/dev` chỉ gồm file nhóm `docs` hoặc `ci`. Hook không chạy test; test chạy trên CI.
- Check bắt buộc trên `main` và `dev`: `lint`, `typecheck`, `test`, `build`, `e2e`, `openapi-contract`, `knip`, `dependency-review`, `commit-message-policy` (job của [`ci.yml`](.github/workflows/ci.yml)), `conventional-title` (job của [`pr-title.yml`](.github/workflows/pr-title.yml)) và `template-sections` (job của [`pr-body.yml`](.github/workflows/pr-body.yml)). `dev` bắt buộc thêm `triage` (job của [`pr-metadata.yml`](.github/workflows/pr-metadata.yml)). Đổi tên job là đổi tên check: cập nhật required checks của branch protection trong cùng thay đổi, nếu không mọi PR sẽ bị chặn vì chờ một check không bao giờ chạy.
- `contract-bump.yml` chạy hằng ngày và mở PR nâng Contract Version khi Backend có tag `openapi-v*` mới; body của PR đó được kiểm tra bằng template và policy của CMS.

## GitHub

`.github/pull_request_template.md`:

> Nguồn: [`.github/pull_request_template.md`](.github/pull_request_template.md) — tài liệu không chép lại code, đọc file.

Mẫu issue: [`.github/ISSUE_TEMPLATE/bug_report.yml`](.github/ISSUE_TEMPLATE/bug_report.yml) và [`.github/ISSUE_TEMPLATE/feature_request.yml`](.github/ISSUE_TEMPLATE/feature_request.yml). Đọc file, tài liệu không chép lại các trường.

Tra cứu: [Mục lục chủ đề](docs/canonical/conventions/README.md) · [Toàn bộ tài liệu](docs/README.md).
