# Chuẩn hoá ADR, tài liệu chính thống và file gốc của CMS

Status: in-progress

Cross-repo blocked by: — (khuôn ADR ở workspace#07; merge theo thứ tự nào cũng được)

Nguồn: rà soát tài liệu bốn repo ngày 07/12/2026. Ticket cùng đợt: workspace#07, be-demo#85, storefront#79. Ticket này làm tiếp [10-cms-docs-review](../../done/10-cms-docs-review/spec.md) ở những chỗ đợt đó chưa chạm tới.

## Vấn đề

- `architecture/app-capabilities.md` viết luật cho tính năng không có trong `src/`: CommandPalette, ShortcutsHelpModal, recent items, ExportCsv, CopyText, saved filters, `dayjs`, và các nhóm Dependabot không có trong `.github/dependabot.yml`.
- `CONTRIBUTING.md:9-10` mô tả hook sai: pre-push chỉ chạy typecheck. Tên required check sai: tên thật là `pr-title / conventional-title` và `pr-body / template-sections`.
- `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `GLOSSARY.md` viết tiếng Anh, trái luật ngôn ngữ.
- Luật lệch với code:
  - `http-session.md:41` (endpoint không nhận client làm tham số).
  - ADR 0005 và `data-flow.md` (mọi mapper có test; thực tế 7/8 chưa có).
  - `module-boundaries.md:44` (component sanitize DOMPurify chưa có).
  - `project-structure.md:21` (PWA nằm ở `src/pwa`, không phải `shared/`).
- `testing/strategy.md` và `traceability.md` trỏ sai path sang workspace và Backend; `testing/runtime.md` ví dụ tên spec cũ.
- ADR không có trạng thái, và heading không đều.
- Trạng thái Ticket lệch:
  - Spec của `done/08` ghi `ready-for-agent`.
  - `done/02` dùng `resolved`.
  - `done/05` thiếu `spec.md`.
  - `todo/10` còn issue tổng 01 ở `ready-for-agent`, nằm ngoài mọi Phase, dù issue 02–07 đã `done`.

## Issue

| # | Issue |
|---|---|
| 01 | [Khuôn ADR](issues/01-adr-format.md) |
| 02 | [Tài liệu chính thống khớp code](issues/02-canonical-matches-code.md) |
| 03 | [File gốc tiếng Việt và hook đúng](issues/03-root-files-vietnamese.md) |
| 04 | [Trạng thái Ticket và header chỉ mục](issues/04-tracker-status-and-headers.md) |
| 05 | [Test cho mapper chưa có spec](issues/05-mapper-tests.md) |
| 06 | [Đóng issue tổng của Ticket 10](issues/06-close-docs-review-umbrella.md) |

## Ngoài phạm vi

- Không sửa code (ví dụ thêm test mapper). Chỉ sửa luật cho đúng, rồi ghi phần còn thiếu thành issue mới nếu cần.
- Không tạo `canonical/business/`; `docs/README.md` đã ghi lý do.
