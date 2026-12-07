# Tái cấu trúc CMS theo ba repo

Status: done

Spec gốc của Ticket này là map [api-restructure (lưu trữ)](../../../../archive/initiatives/api-restructure/map.md): Tier 0, Voucher và Tier 1. File này được thêm ngày 07/12/2026 để Ticket có `spec.md` như mọi Ticket khác; nội dung yêu cầu vẫn ở map và từng issue.

## Issue

| # | Issue | Status |
| --- | --- | --- |
| 01 | [Bỏ StoreScope / `X-Store-Id`](issues/01-remove-store-scope.md) | `resolved` |
| 02 | [Bỏ code prototype và màn hình chỉ dùng khi dev](issues/02-remove-prototypes.md) | `resolved` |
| 03 | [Chuyển Generated API](issues/03-move-generated-api.md) | `resolved` |
| 04 | [Bỏ feature media; bỏ logo và cài đặt Localization](issues/04-dissolve-media.md) | `resolved` |
| 05 | [Widget products của dashboard lấy từ API; menu ba nhóm](issues/05-dashboard-and-menu.md) | `resolved` |
| 06 | [Màn hình Voucher trên admin API](issues/06-vouchers.md) | `resolved` |
| 07 | [Tier 1: CMS cần gì từ API Contract](issues/07-tier1-contract-needs.md) | `resolved` |

Các issue giữ nguyên trạng thái `resolved` đã ghi (`ticket-flow.md` mục 1). PR: #70–#74; issue 07 giải không cần PR.
