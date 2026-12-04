# Nối API thật cho MVP theo từng module

Status: needs-triage

**Nguồn:** kế hoạch release MVP ở workspace `docs/business-implementation/` (Phase 1–2, Work breakdown). Mỗi issue dưới đây là một Work Item của workspace.

## Vấn đề

Các module CMS đã hoàn tất chuyển cấu trúc ở [06-cms-architecture-design](../../done/06-cms-architecture-design/spec.md) và chuyển endpoint sang `lib/api/` ở [09-backend-code-in-modules](../../done/09-backend-code-in-modules/spec.md). Năm Work Item dưới đây hiện tập trung vào tích hợp API thật và các operation Backend còn thiếu; chúng không còn chờ migration CMS.

## Cách làm

- Migration CMS 06/09 đã hoàn tất; mỗi issue nối caller trong `lib/api/` của module sở hữu ([ADR 0005](../../../../../canonical/adr/0005-backend-code-in-owning-module.md)) mà không chờ các slice đó.
- Chỉ pin Contract Version khi operation cần thiết đã được phát hành; chạy `gen:api`, nối caller có kiểu theo contract và kiểm thử lỗi/quyền thật. Giữ blocker Backend khi operation chưa có; không đoán API.
- Backend là nguồn sự thật cho trạng thái và hành động; CMS hiển thị `allowedActions[]`, không tự dựng state machine.
- Phụ thuộc ngoài thư mục này (Ticket Backend hoặc operation/Contract Version chưa phát hành) ghi ở dòng `Cross-repo blocked by:` của từng issue; workspace audit đọc dòng đó.

## Issues

| # | Issue | Work Item | Phase |
|---|---|---|---|
| 01 | [Nghiệm thu catalog trên API thật](issues/01-catalog-acceptance.md) | P1-CAT-CMS-ACC | 1 |
| 02 | [Đăng nhập, session và quyền trên API thật](issues/02-identity-session.md) | P2-IDN-CMS | 2 |
| 03 | [Xử lý đơn COD](issues/03-cod-orders.md) | P2-ORD-CMS | 2 |
| 04 | [Tồn kho trên API thật](issues/04-inventory.md) | P2-INV-CMS | 2 |
| 05 | [Nghiệm thu quản lý Voucher trên API thật](issues/05-voucher-acceptance.md) | P2-VCH-CMS | 2 |

Phase sau thêm issue mới vào thư mục này khi workspace tách Work Item thành Ticket.
