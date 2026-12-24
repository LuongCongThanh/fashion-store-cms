# Nối API thật cho MVP theo từng module

Status: needs-triage

**Nguồn:** nhu cầu tích hợp API thật của CMS và các operation Backend còn thiếu. Đây là các Ticket do tracker CMS sở hữu; Backend vẫn là nguồn chuẩn cho business rules và API Contract.

## Vấn đề

Các module CMS đã hoàn tất chuyển cấu trúc ở [06-cms-architecture-design](../../done/06-cms-architecture-design/spec.md) và chuyển endpoint sang `lib/api/` ở [09-backend-code-in-modules](../../done/09-backend-code-in-modules/spec.md). Năm Ticket dưới đây tập trung vào tích hợp API thật và các operation Backend còn thiếu; chúng không còn chờ migration CMS.

## Cách làm

- Migration CMS 06/09 đã hoàn tất; mỗi issue nối caller trong `lib/api/` của module sở hữu ([ADR 0005](../../../../../canonical/adr/0005-backend-code-in-owning-module.md)) mà không chờ các slice đó.
- Chỉ pin Contract Version khi operation cần thiết đã được phát hành; chạy `gen:api`, nối caller có kiểu theo contract và kiểm thử lỗi/quyền thật. Giữ blocker Backend khi operation chưa có; không đoán API.
- Backend là nguồn sự thật cho trạng thái và hành động; CMS hiển thị `allowedActions[]`, không tự dựng state machine.
- Phụ thuộc Backend (Ticket hoặc operation/Contract Version chưa phát hành) ghi ở dòng `Cross-repo blocked by:` của từng issue theo quy ước [issue tracker](../../../../../agents/issue-tracker.md).

## Issues

| # | Issue |
|---|---|
| 01 | [Nghiệm thu catalog trên API thật](issues/01-catalog-acceptance.md) |
| 02 | [Đăng nhập, session và quyền trên API thật](issues/02-identity-session.md) |
| 03 | [Xử lý đơn COD](issues/03-cod-orders.md) |
| 04 | [Tồn kho trên API thật](issues/04-inventory.md) |
| 05 | [Nghiệm thu quản lý Voucher trên API thật](issues/05-voucher-acceptance.md) |

Thêm issue CMS mới vào thư mục này khi có nhu cầu tích hợp đã được triage.
