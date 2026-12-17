---
status: accepted
date: 2026-12-17
implementation: complete
superseded-by: []
supersedes: []
---

# Giao ticket bằng delivering-tickets cộng overlay của repo

## Bối cảnh

Người dùng duyệt ngày 17/12/2026. Skill dùng chung [delivering-tickets](https://github.com/LuongCongThanh/delivery-ticket) đưa một ticket qua spec → plan → G1 → code → verify → review → G2 → ship → done, kiểm từng bước bằng CLI `dt`. Mặc định của nó khác repo này ở năm chỗ: ticket ở `docs/tickets/<KEY>/`, base `main`, tự commit và push sau G2, cài git hook riêng (mẫu `\bclaude\b` chặn cả commit nhắc `.claude/`), và commit `.delivery/<key>/state.json` cùng `evidence/` vào repo. Repo này chỉ commit, push qua `ship-pr` khi người dùng yêu cầu ship, đã có husky + commitlint + `scripts/git-policy.mjs`, và `git-policy` xếp file lạ ở gốc vào nhóm `code`.

## Quyết định

- **Kế thừa qua overlay, không fork.** Skill dùng chung cài ở mức user. Repo commit `delivery.config.json` và overlay `.agents/skills/delivery-ticket-cms/SKILL.md` (khai ở `paths.overlay`); `dt start-run` bắt agent đọc overlay ở mọi phase, overlay thắng khi hai bên khác nhau. Overlay chỉ gọi bằng tay (`disable-model-invocation`); khi người dùng gọi ticket theo số, skill dùng chung tự kích hoạt rồi đọc overlay.
- **Trạng thái và tài liệu làm việc được commit, trong một thư mục.** Bố cục giống be-demo: `.delivery/` giữ state (`<key>/state.json`, `sources/`, `logs/`), tài liệu làm việc (`tickets/<KEY>/<KEY>-spec/plan/report.md`), evidence dạng chữ (`evidence/<KEY>/`), `gotchas/`, `onboarding.md` và retro queue; chỉ báo cáo retro ở `docs/supporting/reports/retro/`. Key là slug của file ticket (`18-delivery-ticket-overlay`, `17-03-<issue-slug>`). Tất cả đi cùng code trong PR của ticket, như mặc định của skill. `git-policy` xếp `.delivery/**` vào nhóm `docs` (ghi lại việc đã làm, không build hay test gì), `docs:check` bỏ qua chúng (`dt check-report` kiểm riêng). Ticket của repo vẫn là nơi đọc trạng thái (`Status:`, `## Comments`, `## Kết quả`), cùng [traceability](../testing/traceability.md) và mục `## 5. Verification` của PR. Ảnh chụp màn hình vẫn ở `.playwright-mcp/`, không commit.
- **Ship qua `ship-pr`.** Câu hỏi "ship?" ở G2 là yêu cầu ship của người dùng; overlay giao commit, push, PR vào `dev` cho `ship-pr`. Merge vẫn luôn hỏi lại.
- **Chỉ dùng guard của repo.** `guards.gitHooks: []`; không thêm agent hook của skill vào `.claude/settings.json`, không để onboarding ghi khối hướng dẫn vào `CLAUDE.md`/`AGENTS.md`.

## Các phương án đã cân nhắc

- **Fork skill vào repo.** Toàn quyền sửa, nhưng phải merge tay mọi bản mới của skill, và skill gốc không có license.
- **Cài `--project`.** Skill thành một repo git lồng trong repo này; mỗi người clone phải đồng bộ hai repo.
- **Không commit `.delivery/`.** PR gọn hơn, nhưng việc dở chỉ tiếp tục được trên máy đang giữ thư mục, và người review không thấy spec, plan, quyết định ở G1/G2. Người dùng chọn commit ngày 17/12/2026.
- **Commit ở hai thư mục như mặc định (`.delivery/`, `evidence/`).** Gom về một thư mục cho một luật nhóm thay đổi và một chỗ để tìm.

## Hệ quả

- Bản mới của skill dùng chung có hiệu lực ngay; overlay chỉ chứa phần khác. Overlay ghi phiên bản tối thiểu; phiên bản cũ hơn → cập nhật skill trước khi giao.
- Việc dở tiếp tục được trên máy khác sau khi pull branch của ticket; người review đọc được spec, plan, report trong PR.
- PR của ticket có thêm file trong `.delivery/`; chúng không làm nặng nhóm thay đổi. `dt check-staged` chặn secret trong `.delivery/` trước khi commit.
- `dt check-ship` vẫn chạy; bước commit `-F` và push của phase 6, 7 do overlay thay bằng `ship-pr`.
- Mirror skill được `npm run agents:check` kiểm trong pre-commit.
