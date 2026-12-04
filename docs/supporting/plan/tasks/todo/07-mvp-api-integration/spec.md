# Nối API thật cho MVP theo từng module

Status: needs-triage

**Nguồn:** kế hoạch release MVP ở workspace `docs/business-implementation/` (Phase 1–2, Work breakdown). Mỗi issue dưới đây là một Work Item của workspace.

## Vấn đề

Màn hình và API caller của CMS đã có, nhưng chưa được chứng minh chạy với API thật theo Contract Version đã phát hành. [06-cms-architecture-design](../../done/06-cms-architecture-design/spec.md) chuyển cấu trúc từng module và giữ nguyên hành vi: nó không mở tính năng mới. Tính năng nghiệp vụ còn thiếu (thao tác đơn COD, tồn kho trên API thật) cần issue riêng.

## Cách làm

- Mỗi module làm sau slice chuyển cấu trúc của chính module đó trong 06, để không sửa một màn hình hai lần.
- Endpoint mới viết thẳng vào `lib/api/` của module sở hữu ([ADR 0005](../../../../../canonical/adr/0005-backend-code-in-owning-module.md)), nên mỗi issue chờ issue tương ứng của [task 09](../../done/09-backend-code-in-modules/spec.md).
- Mỗi issue pin Contract Version chứa API mình cần, chạy `gen:api`, nối caller có kiểu theo contract và có test với lỗi/quyền thật.
- Backend là nguồn sự thật cho trạng thái và hành động; CMS hiển thị `allowedActions[]`, không tự dựng state machine.
- Phụ thuộc ngoài thư mục này (slice của 06, Ticket Backend, Contract Version) ghi ở dòng `Cross-repo blocked by:` của từng issue; workspace audit đọc dòng đó.

## Issues

| # | Issue | Work Item | Phase |
|---|---|---|---|
| 01 | [Nghiệm thu catalog trên API thật](issues/01-catalog-acceptance.md) | P1-CAT-CMS-ACC | 1 |
| 02 | [Đăng nhập, session và quyền trên API thật](issues/02-identity-session.md) | P2-IDN-CMS | 2 |
| 03 | [Xử lý đơn COD](issues/03-cod-orders.md) | P2-ORD-CMS | 2 |
| 04 | [Tồn kho trên API thật](issues/04-inventory.md) | P2-INV-CMS | 2 |
| 05 | [Nghiệm thu quản lý Voucher trên API thật](issues/05-voucher-acceptance.md) | P2-VCH-CMS | 2 |

Phase sau thêm issue mới vào thư mục này khi workspace tách Work Item thành Ticket.
