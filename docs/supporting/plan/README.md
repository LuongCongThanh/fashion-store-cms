# Kế hoạch và tracker CMS

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../README.md).

Đối chiếu ngày 23/12/2026. Thư mục này giữ plan tổng theo chủ đề, tracker công việc và map Wayfinder. Trạng thái ở dòng `Status:` của từng issue (effort kiểu thư mục) hoặc ở frontmatter `status` (Ticket một file) là nguồn chuẩn; README này chỉ điều hướng. Cách tạo, đọc và đóng ticket: [issue tracker](../../agents/issue-tracker.md).

## Cấu trúc

```text
docs/supporting/plan/
├── README.md
├── initiatives/<slug>/     # map Wayfinder còn mở (map.md + issues/): category-end-to-end. Map đã đóng ở docs/supporting/archive/initiatives/
└── tasks/
    ├── todo/               # effort còn ít nhất một issue mở
    ├── done/               # mọi issue đã done, resolved hoặc superseded
    └── wontfix/            # effort đã quyết định không làm, lý do ghi trong spec
        ├── <NN>-<slug>.md  # Ticket một file (từ 12): frontmatter status/pr/blocked-by, ## Yêu cầu, ## Kết quả
        └── <NN>-<feature-slug>/
            ├── spec.md     # mục tiêu, phạm vi, trạng thái effort
            ├── guide.md    # thiết kế đích của effort (khi có)
            └── issues/     # mỗi ticket một file <NN>-<slug>.md, có Status: và Blocked by:
```

| Thư mục                             | Số effort | Ý nghĩa                                     |
| ----------------------------------- | --------- | ------------------------------------------- |
| [tasks/todo/](tasks/todo)           | 3         | Còn issue mở. Cùng thư mục có Ticket một file (bảng bên dưới). |
| [tasks/done/](tasks/done)           | 8         | Mọi issue đã đóng.                          |
| [tasks/wontfix/](tasks/wontfix)     | 1         | Đã quyết định không làm.                    |
| [initiatives/](initiatives)          | 1         | Map Wayfinder còn mở; `resolved` không phải merge. |

## Chưa hoàn tất (`tasks/todo/`)

| Effort                                                                  | Thiết kế đích                                              | Issue còn mở                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [01-ui-ux-hardening](tasks/todo/01-ui-ux-hardening/spec.md) | [guide](tasks/todo/01-ui-ux-hardening/guide.md) | 09, 12 `in-progress` (giao một phần ở #191, #195); 14, 17 `needs-triage`. Đã xong 01–08, 10, 11, 13, 15, 16 |
| [07-mvp-api-integration](tasks/todo/07-mvp-api-integration/spec.md) | Tích hợp API thật và các operation Backend còn thiếu | 02 `in-progress` (đủ tiêu chí sau Ticket 23, chờ đóng); 01, 03–05 `needs-triage`; 03, 04, 05 chờ issue 02. Mọi blocker Backend đã đóng |
| [11-docs-normalization](tasks/todo/11-docs-normalization/spec.md) | Chuẩn hoá ADR và tài liệu CMS theo quy ước trong repo | 05 `needs-triage` (test mapper). Đã xong 01–04, 06 |

### Ticket một file (`tasks/todo/NN-<slug>.md`)

Ticket một file mới theo khuôn tại [docs-structure](../../agents/docs-structure.md): trạng thái ở frontmatter `status`, không có thư mục `issues/`. Effort kiểu thư mục ở trên giữ nguyên tới khi repo CMS chuyển chúng.

| Ticket | Nội dung | Trạng thái | Phụ thuộc |
| --- | --- | --- | --- |
| [19](tasks/todo/19-refresh-throttled-blank-page.md) | Màn hình thử lại khi phục hồi phiên bị `429` lúc khởi động | needs-triage | — |
| [20](tasks/todo/20-light-contrast-and-account-menu-name.md) | Tương phản badge và header bảng ở light mode; tên truy cập của nút tài khoản | needs-triage | — |
| [21](tasks/todo/21-bundle-runtime-icons.md) | Đóng gói 22 icon đang tải từ `api.iconify.design` lúc chạy | needs-triage | — |
| [22](tasks/todo/22-product-edit-overflow.md) | Form sửa Sản phẩm tràn ngang khi tên Danh mục dài | needs-triage | — |
| [24](tasks/todo/24-clear-account-data-on-session-expiry.md) | Hết phiên giữa chừng không xoá dữ liệu đã tải: tài khoản đăng nhập sau trong cùng tab có thể thấy thoáng (mới đọc mã) | needs-triage | — |
| [25](tasks/todo/25-product-list-filter-chips-overflow.md) | Danh sách Sản phẩm: từ tìm kiếm dài đẩy chip lọc ra ngoài thanh lọc ở 640 và 1280px | needs-triage | — |

## Đã hoàn tất (`tasks/done/`)

Xếp theo ngày hoàn tất (ngày merge PR cuối hoặc ngày giải issue cuối); cùng ngày thì theo số effort. Effort mới xong thêm vào cuối bảng.

| Xong ngày  | Effort                                              | Nội dung                                    | PR       |
| ---------- | --------------------------------------------------- | ------------------------------------------- | -------- |
| 10/11/2026 | [03-ui-audit-fixes](tasks/done/03-ui-audit-fixes/spec.md) | Sửa lỗi giao diện theo audit 2026-11-10     | #56      |
| 12/11/2026 | [02-login-page](tasks/done/02-login-page/spec.md)         | Trang đăng nhập, quên mật khẩu, guest guard | #55, #58 |
| 02/12/2026 | [05-three-repo-restructure](tasks/done/05-three-repo-restructure/spec.md) | Bỏ StoreScope, prototype, media; chuyển Generated API; dashboard, menu, vouchers; nhu cầu API Tier 1 ([api-restructure (lưu trữ)](../archive/initiatives/api-restructure/map.md)) | #70–#74; issue 07 giải không cần PR |
| 02/12/2026 | [08-phase-0-foundation](tasks/done/08-phase-0-foundation/spec.md) | Phase 0 của kế hoạch release MVP (lịch sử) | #117–#127 |
| 03/12/2026 | [06-cms-architecture-design](tasks/done/06-cms-architecture-design/spec.md) | Migration cấu trúc CMS sang `modules/` + `integrations/` (ADR 0001, 0003, 0004) | #82–#157 |
| 04/12/2026 | [09-backend-code-in-modules](tasks/done/09-backend-code-in-modules/spec.md) | Code gọi Backend: lõi ở `shared/api/`, endpoint ở `lib/api/` của module sở hữu; bỏ `src/integrations` (ADR 0005) | #163–#167 |
| 07/12/2026 | [10-cms-docs-review](tasks/done/10-cms-docs-review/spec.md) | Rà soát và đồng bộ tài liệu CMS; issue tổng 01 đóng `superseded` (cms#11/06) | #174 |
| 17/12/2026 | [18-delivery-ticket-overlay](tasks/done/18-delivery-ticket-overlay.md) | Giao ticket bằng `delivering-tickets` cộng overlay `delivery-ticket-cms` (ADR 0007), `agents:check` | #188 |
| 22/12/2026 | [13-set-password-page](tasks/done/13-set-password-page.md) | Một trang đặt mật khẩu cho Lời mời và link đặt lại; mở phiên sau khi đặt | #203 |
| 22/12/2026 | [12-remove-role-screens](tasks/done/12-remove-role-screens.md) | Gỡ màn hình Vai trò tuỳ biến, dùng hai Vai trò cố định | #185, #207 |
| 22/12/2026 | [15-login-surface-and-profile](tasks/done/15-login-surface-and-profile.md) | `X-Client-Surface`, `/me`, Hồ sơ của tôi, đổi mật khẩu và đăng xuất mọi thiết bị | #185, #210 |
| 22/12/2026 | [14-staff-invitations](tasks/done/14-staff-invitations.md) | Mời Quản lý shop bằng email, quản lý Lời mời: cột Lời mời, gửi lại, sửa email có xác nhận, bật/tắt | #211 |
| 23/12/2026 | [16-customers-view-and-lock](tasks/done/16-customers-view-and-lock.md) | Xem và khoá Khách hàng trên API thật; Contract `openapi-v0.22.0` | #212 |
| 24/12/2026 | [17-declarative-error-handling](tasks/done/17-declarative-error-handling/spec.md) | Lỗi khai báo trên mutation, view chỉ hiển thị; ESLint chặn view tự xử lý lỗi (ADR 0006) | #186, #199, #200, #201, #205, #206, #209, #223 |
| 24/12/2026 | [23-logout-expired-token-keeps-session](tasks/done/23-logout-expired-token-keeps-session.md) | Đăng xuất khi access token đã hết hạn vẫn thu hồi phiên ở Backend; báo khi không thu hồi được | #229 |

## Không thực hiện (`tasks/wontfix/`)

| Effort                                                          | Lý do                                                                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [04-openapi-typed-paths](tasks/wontfix/04-openapi-typed-paths/spec.md) | Được thay bởi [issue 06 của 06-cms-architecture-design](tasks/done/06-cms-architecture-design/issues/06-typed-endpoint-proof.md) theo ADR 0003 |

## Wayfinding

| Map                                                       | Trạng thái                                                                  |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| [category-end-to-end](initiatives/category-end-to-end/map.md) | 01–05, 07 `resolved`; 06 mở, đã hết blocker. Phía Backend đã xong ở be-demo task 24 |

## Hiện hành: issue còn mở

Trạng thái và blocker chuẩn nằm trong từng spec/issue; README chỉ tổng hợp chúng. Các Ticket vẫn thuộc tracker CMS; dòng `Cross-repo blocked by:` chỉ ghi nhận phụ thuộc Backend, không chuyển quyền sở hữu hay trạng thái Ticket sang repo khác.

- **01 UI/UX hardening:** 09, 12 `in-progress`; 14, 17 `needs-triage`. 13 `done` (#225): cổng chất lượng giao diện chỉ báo cáo; lỗi có sẵn mà cổng tìm thấy nằm ở Ticket 20, 21, 22. 14 không còn chờ 13, chỉ chờ đề xuất cụ thể. 17 không còn blocker (chỉ cần `OrderItems`, đã có từ #191). 07 `done` (#224): user đã duyệt Product list làm reference, nên 08 không còn blocker; 08 `done` (#227). Blocker của 09 và 12 đã hoàn tất. 09 và 12 mới giao một phần (#191, #195): AC02 của 09 cần màn Order chuyển sang API thật (07/03); phần đơn và tồn kho của 12 cần list Order và tồn kho thật, còn báo cáo doanh thu và delta vẫn chưa có trong Contract `openapi-v0.22.0`.
- **07 API MVP:** 02 `in-progress`; 01, 03–05 `needs-triage`. Issue 01 không có blocker. 02 viết lại theo ADR 0022 của be-demo; Ticket CMS 12–15 và các Backend Ticket của nó đều đã xong, nên 02 hết blocker. Tiêu chí 3, 4 của 02 đã chạy thật ở Ticket 13–15; tiêu chí 2, 5, 6 đạt ngày 24/12/2026; tiêu chí 1 chờ Ticket 23 (đăng xuất khi access token hết hạn). 03, 04, 05 chỉ còn chờ issue 02: Backend Ticket 53 đã xong; Backend Ticket 65 đã `wontfix` vì được gộp vào Ticket 51, mà 51 đã xong. Contract `openapi-v0.22.0` đang pin đã có Order và tồn kho cho admin, nhưng code vẫn gọi `orders.pending-api.ts` và `inventory.pending-api.ts`.
- **Định danh theo ADR 0022 của be-demo (Ticket 12–16):** Contract Version `openapi-v0.14.1` đã phát hành. Ticket 12 đã gỡ màn hình Vai trò và đóng ở #207. Ticket 15 (`X-Client-Surface`, `/me` và hồ sơ) đã đóng ở #210. Ticket 13 đã xong ở #203. Ticket 14 (Lời mời) đã đóng ở #211. Ticket 16 (Khách hàng, nâng Contract lên `openapi-v0.22.0`) đã đóng ở #212.
- **11 Docs normalization:** 01–04, 06 `done`; 05 `needs-triage` (spec cho sáu mapper).
- **17 Declarative error handling:** 01–09 `done`, đóng ở #223; ADR 0006 `implementation: done`.

## Lịch sử Phase 0–5

Các Phase 0–5 và thứ tự theo đợt dưới đây là lịch sử lập kế hoạch, không phải hàng đợi hiện hành. Phần lớn Foundation, migration cấu trúc và các lát cắt chuyển module đã hoàn tất; các issue đã xong vẫn ở đúng effort và vị trí, không đưa lại vào kế hoạch tương lai. Tham khảo hồ sơ hoàn tất: [Phase 0 foundation](tasks/done/08-phase-0-foundation/spec.md), [CMS architecture design](tasks/done/06-cms-architecture-design/spec.md), [three-repo restructure](tasks/done/05-three-repo-restructure/spec.md) và [Backend code in modules](tasks/done/09-backend-code-in-modules/spec.md).

Thứ tự Phase ban đầu: Phase 0 (Foundation), Phase 1 (catalog/UI), Phase 2 (identity, orders, inventory, vouchers), rồi Phase 3–5. Đây là nhãn lịch sử, không phải hàng đợi CMS hiện hành; dùng danh sách issue còn mở ở trên để xác định công việc.

## Quy tắc cập nhật

- Effort mới đặt tại `tasks/todo/<NN>-<feature-slug>/`, `NN` là số kế tiếp sau số lớn nhất ở cả `todo/`, `done/` và `wontfix/` (không dùng lại số), và thêm một dòng vào bảng **Chưa hoàn tất**.
- Từ trạng thái: issue triển khai dùng nhãn triage (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) cùng `in-progress` (đã giao một phần, còn tiêu chí mở), `done` và `superseded`; ticket Wayfinder dùng `claimed`/`resolved`. Không dùng từ đồng nghĩa như `completed`.
- Khi mọi issue của effort đã `done`, `superseded` hoặc `wontfix`: `git mv` cả thư mục sang `tasks/done/`, chuyển dòng xuống cuối bảng **Đã hoàn tất** kèm ngày xong và sửa link trỏ tới nó trong cùng thay đổi.
- Khi quyết định bỏ: ghi quyết định và lý do trong spec, đặt `Status: wontfix`, rồi chuyển cả thư mục sang `tasks/wontfix/`. Chưa rõ hoặc đang bị chặn thì vẫn ở `tasks/todo/`.
- `Blocked by` ghi số issue trong cùng effort; không ghi `todo/`, `done/` hay `wontfix/`.
- Khi thay đổi nhóm, cập nhật bảng và số đếm trong README này.
