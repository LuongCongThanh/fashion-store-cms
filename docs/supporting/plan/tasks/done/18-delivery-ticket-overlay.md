---
status: done
pr: 188
blocked-by: []
---

# Deliver tickets through delivering-tickets with a project overlay

Quyết định: [ADR 0007](../../../../canonical/adr/0007-ticket-delivery-overlay.md).

## Yêu cầu

**Vấn đề.** Giao một ticket từ spec tới PR đang dựa vào trí nhớ của từng agent: đọc ticket, chạy kiểm tra, cập nhật traceability, đóng ticket và ship đều làm tay, dễ sót. Skill dùng chung [delivering-tickets](https://github.com/LuongCongThanh/delivery-ticket) (v0.2.3) có sẵn vòng spec → plan → G1 → code → verify → review → G2 → ship, nhưng mặc định khác repo này: ticket ở `docs/tickets/<KEY>/`, base `main`, tự push sau G2, git hook riêng, commit trạng thái vào repo.

**Phạm vi.**

- [x] `delivery.config.json` ở gốc repo: base `dev`, luồng `pr`, key `NN` hoặc `NN-II`, mẫu branch của pre-push, lệnh npm của repo, capability `i18n`, `api-contract`, `e2e`, `a11y`, `related-tests`, `real-api` (chỉ Backend local); tắt git hook của skill.
- [x] Overlay `.agents/skills/delivery-ticket-cms/` (chỉ gọi bằng tay), mirror bản copy thật ở `.claude/skills/` và `.github/skills/`: ánh xạ ticket của repo, ship qua `ship-pr`, traceability, vòng đời ticket, kiểm trên trình duyệt.
- [x] `.delivery/` (state, tài liệu làm việc, evidence dạng chữ, retro queue) được commit trong PR của ticket: `git-policy` xếp `.delivery/**` vào nhóm `docs`, `docs:check` bỏ qua thư mục này; chỉ `e2e/.auth/` vào `.gitignore`.
- [x] `.claude/skills/ship-pr` thành bản copy thật (symlink không chạy khi `core.symlinks=false`).
- [x] `npm run agents:check` (`scripts/CheckAgents.ts`): mirror skill khớp nguồn, skill của repo không dùng symlink; pre-commit đã gọi script này khi có.
- [x] Một dòng trỏ tới overlay trong `CLAUDE.md`.

**Ngoài phạm vi.** Sửa skill dùng chung; vendor skill dùng chung hay companion mới vào repo; thêm `@axe-core/playwright` (capability `a11y` chạy bằng kiểm thủ công và assertion theo role/label tới khi có ticket riêng).

**Tiêu chí hoàn tất.**

- [x] `npm run lint`, `typecheck`, `test`, `docs:check`, `git-policy:test`, `agents:check` đạt.
- [x] `dt start-run` đọc được `delivery.config.json` và in dòng `READ` của overlay.

## Kết quả

PR #188 vào `dev`. Overlay `delivery-ticket-cms` (`.agents/skills/` cùng mirror) và `delivery.config.json` đưa ticket qua vòng của `delivering-tickets` theo luật repo: base `dev`, ship qua `ship-pr` sau G2, `.delivery/` commit theo bố cục be-demo, guard của repo. Thêm `npm run agents:check`; mirror `ship-pr` thành bản copy thật. Kiểm: lint, format:check, typecheck, `npm test` (525 test), build, docs:check, agents:check, git-policy:test đạt; `dt start-run` nạp overlay.

Chưa kiểm: giao một ticket thật qua đủ G1, G2.

## Comments

### 17/12/2026: kiểm tra trên branch `chore/18-delivery-ticket-overlay`

- `npm run lint`, `npm run typecheck`, `npm run docs:check`, `npm run agents:check`: đạt.
- `npm test`: 62 file, 525 test đạt (gồm 4 test mới của `scripts/CheckAgents.spec.ts`). `npm run git-policy:test`: 15 test đạt.
- `agents:check` chạy trên checkout cũ báo đúng `.claude/skills/ship-pr: là symlink`.
- `dt start-run --key 18` (delivering-tickets 0.2.3): `COMPANIONS OK (12)`, in `READ .agents/skills/delivery-ticket-cms/SKILL.md`.
- Chưa chạy: giao thử một ticket thật qua đủ G1, G2.

### 17/12/2026: commit `.delivery/`

Người dùng đổi quyết định: `.delivery/` được commit cùng PR của ticket thay vì gitignore. Đã sửa `.gitignore`, ADR 0007, overlay (`SKILL.md`, `SHIP.md`), `scripts/git-policy.mjs` (`.delivery/**` → nhóm `docs`, thêm test), `scripts/CheckDocs.ts` (bỏ qua `.delivery/`), bảng nhóm thay đổi trong `docs/agents/git-flow.md`.

### 17/12/2026: bố cục `.delivery/` giống be-demo

`paths.gotchas` → `.delivery/gotchas`, `paths.onboarding` → `.delivery/onboarding.md`, `paths.retro` → `docs/supporting/reports/retro`. Key là slug của file ticket (`keyPattern` `\d+`), nên thư mục là `.delivery/18-delivery-ticket-overlay/` như `.delivery/101-back-office-customers/` của be-demo; người dùng vẫn gọi bằng `NN` / `NN-II`.
