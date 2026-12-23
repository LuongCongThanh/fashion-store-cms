# Delivery onboarding — fashion-store-cms

| | |
| --- | --- |
| Date | 2026-12-23 (onboarding gốc 2026-12-17, PR #188; file này ghi lại sau, theo `dt onboard --scan` 0.6.1) |
| Skill version | delivering-tickets 0.6.1 |
| Agents | claude, codex, copilot |
| Config | `delivery.config.json` |

Quyết định nền: [ADR 0007](../docs/canonical/adr/0007-ticket-delivery-overlay.md). Overlay `.agents/skills/delivery-ticket-cms/SKILL.md` (`paths.overlay`) thắng skill dùng chung khi hai bên khác nhau.

## 1. Scan result

| Area | Item | Found at | Verdict (use / adapt / create / reference only / skip) | Reason |
| --- | --- | --- | --- | --- |
| instructions | Hướng dẫn agent | `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md` | use | `AGENTS.md` và file Copilot trỏ về `CLAUDE.md`; không ghi khối hướng dẫn của skill (ADR 0007) |
| instructions | Skill dự án | `.agents/skills/` (nguồn), `.claude/skills/`, `.github/skills/` (mirror) | use | Overlay `delivery-ticket-cms` và các companion `feature`, `vitest`, `tdd`, `ship-pr` |
| domain | Glossary | `GLOSSARY.md` | use | `glossaryPath` |
| domain | ADR | `docs/canonical/adr/` | use | Scan không thấy vì không ở đường dẫn mặc định; khai ở `paths.adr` |
| standards | Chuẩn code và kiến trúc | `docs/canonical/conventions/README.md`, `docs/canonical/architecture/README.md`, `DESIGN.md` | use | `docs.standards` |
| standards | Tài liệu test | `docs/canonical/testing/strategy.md`, `runtime.md`, `traceability.md` | use | `docs.testing`; scan không thấy vì không ở đường dẫn mặc định |
| standards | Test runner, E2E, lint, typecheck | `vitest.config.ts`, `playwright.config.ts`, `eslint.config.ts`, `tsconfig.json` | use | Lệnh lấy từ `package.json` |
| git | Hook và luật commit | `.husky/` (commit-msg, pre-commit, pre-push), `commitlint.config.mjs`, `scripts/git-policy.mjs` | use | Guard của repo; hook của skill tắt |
| git | PR template | `.github/pull_request_template.md` | use | `docs.prTemplate` |
| sources | API Contract | Release `openapi-v0.22.0` của be-demo | use | `capabilities.api-contract.source` |
| sources | File env (chỉ tên) | `.env.development`, `.env.example`, `.env.production` | reference only | Chỉ chứa `VITE_API_BASE_URL`, `OPENAPI_URL`; được git theo dõi |
| folders | Ticket docs, evidence, gotchas, retro queue | `.delivery/` | create | Bố cục giống be-demo (ADR 0007) |
| folders | Báo cáo retro, ticket retro | `docs/supporting/reports/retro/` | create | `paths.retro`; ticket retro trong `tickets/` |

## 2. Commands and project scripts

| Flow step | Command | Source (project script / skill script) |
| --- | --- | --- |
| install | `npm ci` | npm |
| lint / lint file | `npm run lint` / `npx eslint {files}` | project script / binary |
| format | `npm run format:check` | project script |
| typecheck | `npm run typecheck` | project script |
| test / test file | `npm test` / `npx vitest run {files} {exclude}` | project script / binary |
| e2e / e2e spec | `npm run test:e2e` / `npx playwright test {specs} {exclude}` | project script / binary |
| dev | `npm run dev` (`http://localhost:3001`) | project script |
| verify bắt buộc | `npm run docs:check` | project script |
| verify theo change group | `git-policy:test`, `test`, `format`, `build`, `contract-diff` | `gate.verification` khớp `scripts/git-policy.mjs` |

Reference only (never run without permission): `npm run gen:api`, nhóm change group (`node scripts/git-policy.mjs group -`), kiểm PR body (`scripts/check-pr-body.sh`).

## 3. Capabilities

| Capability | On? | Tool | Reason |
| --- | --- | --- | --- |
| i18n | yes | `dt check-i18n-keys` | `vi.json` và `en.json` |
| api-contract | yes | OpenAPI release của be-demo | Generated API sinh từ contract |
| e2e | yes | Playwright | `e2e/` |
| a11y | yes | manual | Chưa có axe; thêm là ticket riêng |
| related-tests | yes | `npx vitest related --run {files}` | |
| real-api | yes | be-demo local `http://localhost:8080/api/v1` | Không bao giờ môi trường dùng chung |
| scoped-typecheck | no | | `npm run typecheck` sạch trên `dev` |
| boundaries | no | | eslint đã thực thi boundary |
| design-assets | no | | `DESIGN.md` là hợp đồng UI |
| visual | no | | Chưa có baseline ảnh |
| evidence-media | no | | Ảnh ở `.playwright-mcp/`, không commit |

## 4. Hooks and guards

| Guard | Project hook today | Skill hook | Decision (keep project / use skill / merge) | Why |
| --- | --- | --- | --- | --- |
| Tên branch, Conventional Commits, AI attribution | husky + commitlint + `scripts/git-policy.mjs` | có | keep project | ADR 0007: `guards.gitHooks: []` |
| Bí mật khi stage | — | `dt check-staged` | use skill | `guards.secretPaths` khớp `.gitignore`: `.env`, `.env.local`, `.env.*.local`, `**/.auth/**`, khoá |
| Agent hook của skill | `.claude/settings.json` (1 hook của repo) | có | keep project | Không thêm hook của skill (ADR 0007) |

## 5. Docs and paths

| Purpose | Path |
| --- | --- |
| State, sources, logs | `.delivery/<key>/` |
| Ticket docs | `.delivery/tickets/<KEY>/` |
| Evidence | `.delivery/evidence/<KEY>/` |
| Gotchas | `.delivery/gotchas/` |
| Retro queue | `.delivery/retro-queue.md` |
| Retro, ticket retro | `docs/supporting/reports/retro/`, `docs/supporting/reports/retro/tickets/` |
| Overlay | `.agents/skills/delivery-ticket-cms/SKILL.md` |
| Ticket của repo | `docs/supporting/plan/tasks/{todo,done,wontfix}/` |
| Kiểm UI local | `docs/supporting/guides/local-ui-check.md` |

## 6. Created or changed

| File | Action | Approved |
| --- | --- | --- |
| `delivery.config.json` | create (PR #188), cập nhật theo retro 1 và retro 2 | yes |
| `.agents/skills/delivery-ticket-cms/` và mirror | create (PR #188), cập nhật theo retro | yes |
| `.delivery/onboarding.md` | create (2026-12-23) | yes |
| Khối hướng dẫn agent của skill | skip | ADR 0007 |
