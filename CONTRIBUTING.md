# Git, commit và pull request

> Policy hiện hành cho source chưa migrate; xem [ADR](docs/canonical/adr/0001-domain-workflows-and-vue-naming.md) cho phần đã chuyển.

Repo này theo **một Git flow chung** cho Backend, CMS và Storefront: [docs/agents/git-flow.md](docs/agents/git-flow.md) (workspace ADR 0005). Branch, commit, AI attribution, PR template, merge, release, hook và bảo vệ branch đều ở đó. Hook, `commitlint.config.mjs`, `scripts/git-policy.mjs`, `scripts/check-pr-body.sh`, PR template, `pr-title.yml` và `pr-body.yml` được chép từ workspace; sửa ở workspace rồi chạy `scripts/sync.sh`, không sửa bản chép ở đây.

## Phần riêng của CMS

- Lệnh hook: `pre-commit` chạy `npm run git-policy:test` và `npx lint-staged` (ESLint `--fix` + Prettier, xem [`lint-staged.config.ts`](lint-staged.config.ts)); `pre-push` chạy `npm run typecheck` và `npm run test`.
- Check bắt buộc trên `main` và `dev`: `lint`, `typecheck`, `test`, `build`, `e2e`, `openapi-contract`, `commit-message-policy`, `conventional-title`, `template-sections`.
- `contract-bump.yml` mở PR nâng Contract Version mỗi ngày (workspace ADR 0002); body của PR đó cũng theo template chung.

## GitHub

`.github/pull_request_template.md`:

> Nguồn: [`.github/pull_request_template.md`](.github/pull_request_template.md) — tài liệu không chép lại code, đọc file.

`.github/ISSUE_TEMPLATE/bug_report.md`: Mô tả · Các bước tái hiện · Kết quả mong đợi · Kết quả thực tế · Môi trường · Ảnh/log.

`.github/ISSUE_TEMPLATE/feature_request.md`: Bối cảnh · Yêu cầu · Tiêu chí chấp nhận · Quyền (role nào dùng) · Thiết kế (link Figma).

Tra cứu: [Mục lục chủ đề](docs/canonical/conventions/README.md) · [Toàn bộ tài liệu](docs/README.md).
