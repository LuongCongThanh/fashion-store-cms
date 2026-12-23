---
status: accepted
date: 2026-12-17
implementation: complete
superseded-by: []
supersedes: []
---

# Giao ticket bằng delivering-tickets cộng overlay của repo

## Bối cảnh

Người dùng duyệt ngày 17/12/2026. Skill dùng chung [delivering-tickets](https://github.com/LuongCongThanh/delivery-ticket) v0.6 đưa một ticket qua spec → plan → G1 → code → verify → review → G2 → ship → publish, kiểm từng bước bằng CLI `dt`. Từ v0.6, skill mặc định `deliveryTarget=pr`, tự đóng G2 khi các kiểm tra đạt, commit ở phase 6, rồi push, mở PR, theo dõi CI và hỏi về merge ở publish. Repo này chỉ commit, push và mở PR qua `ship-pr` sau khi người dùng xác nhận ship tại G2; repo đã có husky + commitlint + `scripts/git-policy.mjs`, và `git-policy` xếp file lạ ở gốc vào nhóm `code`.

## Quyết định

- **Kế thừa qua overlay, không fork.** Skill dùng chung cài ở mức user. Repo commit `delivery.config.json` và overlay `.agents/skills/delivery-ticket-cms/SKILL.md` (khai ở `paths.overlay`); `dt start-run` bắt agent đọc overlay ở mọi phase, overlay thắng khi hai bên khác nhau. Overlay chỉ gọi bằng tay (`disable-model-invocation`); khi người dùng gọi ticket theo số, skill dùng chung tự kích hoạt rồi đọc overlay.
- **Trạng thái và tài liệu làm việc được commit, trong một thư mục.** Bố cục giống be-demo: `.delivery/` giữ state (`<key>/state.json`, `sources/`, `logs/`), tài liệu làm việc (`tickets/<KEY>/<KEY>-spec/plan/report.md`), evidence dạng chữ (`evidence/<KEY>/`), `gotchas/`, `onboarding.md` và retro queue; retro nằm ở `docs/supporting/reports/retro/`: ticket retro của từng ticket trong `tickets/` (từ delivering-tickets 0.6.1), báo cáo retro định kỳ ở gốc thư mục. Key là slug của file ticket (`18-delivery-ticket-overlay`, `17-03-<issue-slug>`). Tất cả đi cùng code trong PR của ticket, như mặc định của skill. `git-policy` xếp `.delivery/**` vào nhóm `docs` (ghi lại việc đã làm, không build hay test gì), `docs:check` bỏ qua chúng (`dt check-report` kiểm riêng). Ticket của repo vẫn là nơi đọc trạng thái (`Status:`, `## Comments`, `## Kết quả`), cùng [traceability](../testing/traceability.md) và mục `## 5. Verification` của PR. Ảnh chụp màn hình vẫn ở `.playwright-mcp/`, không commit.
- **Ship qua `ship-pr`.** Câu hỏi "ship?" ở G2 là xác nhận ship rõ ràng của người dùng; trước đó `deliveryTarget` là `review`. Overlay giao commit, push và PR vào `dev` cho `ship-pr`. Với target `pr`, state kết thúc ở `publish` sau khi PR được mở hoặc cập nhật; với target `review`, dừng ở G2. Không theo dõi CI hay merge.
- **Chỉ dùng guard của repo.** `guards.gitHooks: []`; không thêm agent hook của skill vào `.claude/settings.json`, không để onboarding ghi khối hướng dẫn vào `CLAUDE.md`/`AGENTS.md`.

## Các phương án đã cân nhắc

- **Fork skill vào repo.** Toàn quyền sửa, nhưng phải merge tay mọi bản mới của skill, và skill gốc không có license.
- **Cài `--project`.** Skill thành một repo git lồng trong repo này; mỗi người clone phải đồng bộ hai repo.
- **Không commit `.delivery/`.** PR gọn hơn, nhưng việc dở chỉ tiếp tục được trên máy đang giữ thư mục, và người review không thấy spec, plan, quyết định ở G1/G2. Người dùng chọn commit ngày 17/12/2026.
- **Commit ở hai thư mục như mặc định (`.delivery/`, `evidence/`).** Gom về một thư mục cho một luật nhóm thay đổi và một chỗ để tìm.

## Hệ quả

- Overlay yêu cầu shared skill từ v0.6.1 để dùng được state `publish`, `deliveryTarget` (từ 0.6.0) và ticket retro (từ 0.6.1). Bản mới của skill dùng chung có hiệu lực ngay; overlay chỉ chứa phần khác.
- Việc dở tiếp tục được trên máy khác sau khi pull branch của ticket; người review đọc được spec, plan, report trong PR.
- PR của ticket có thêm file trong `.delivery/`; chúng không làm nặng nhóm thay đổi. `dt check-staged` chặn secret trong `.delivery/` trước khi commit.
- `dt check-ship` vẫn chạy; overlay thay phần stage/commit ở phase 6 và các bước push/PR/CI ở publish bằng `ship-pr` và điểm dừng của CMS.
- Mirror skill được đồng bộ thủ công theo nguồn `.agents/skills/`; không có checker tự động trong hook hoặc delivery gate.
