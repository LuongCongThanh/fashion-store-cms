# Kế hoạch và tracker CMS

> **Tài liệu bổ trợ**: chỉ tham khảo, không phải luật. Luật ở [tài liệu chính thống](../../README.md).

Đối chiếu ngày 01/12/2026. Thư mục này giữ plan tổng theo chủ đề, tracker công việc và map Wayfinder. Dòng `Status:` trong từng file là nguồn chuẩn; README này chỉ điều hướng. Cách tạo, đọc và đóng ticket: [issue tracker](../../agents/issue-tracker.md).

## Cấu trúc

```text
docs/supporting/plan/
├── README.md
├── initiatives/<slug>/     # map Wayfinder còn mở (map.md + issues/): category-end-to-end. Map đã đóng ở docs/supporting/archive/initiatives/
└── tasks/
    ├── todo/               # effort còn ít nhất một issue mở
    ├── done/               # mọi issue đã done, resolved hoặc superseded
    └── wontfix/            # effort đã quyết định không làm, lý do ghi trong spec
        └── <NN>-<feature-slug>/
            ├── spec.md     # mục tiêu, phạm vi, trạng thái effort
            ├── guide.md    # thiết kế đích của effort (khi có)
            └── issues/     # mỗi ticket một file <NN>-<slug>.md, có Status: và Blocked by:
```

| Thư mục                             | Số effort | Ý nghĩa                                     |
| ----------------------------------- | --------- | ------------------------------------------- |
| [tasks/todo/](tasks/todo)           | 2         | Còn issue mở.                               |
| [tasks/done/](tasks/done)           | 6         | Mọi issue đã đóng.                          |
| [tasks/wontfix/](tasks/wontfix)     | 1         | Đã quyết định không làm.                    |
| [initiatives/](initiatives)          | 1         | Map Wayfinder còn mở; `resolved` không phải merge. |

## Chưa hoàn tất (`tasks/todo/`)

| Effort                                                                  | Thiết kế đích                                              | Issue còn mở                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [01-ui-ux-hardening](tasks/todo/01-ui-ux-hardening/spec.md)                   | [guide](tasks/todo/01-ui-ux-hardening/guide.md)                 | 07 `ready-for-human`; 01, 02, 08–13, 15 `ready-for-agent`; 14 `needs-triage`. Đã xong 03–06, 16                |
| [07-mvp-api-integration](tasks/todo/07-mvp-api-integration/spec.md) | Kế hoạch release MVP ở workspace (`docs/business-implementation/`) | 01–05 `needs-triage`; mỗi issue chờ slice 06 của cùng module (dòng `Cross-repo blocked by:`) |

## Đã hoàn tất (`tasks/done/`)

Xếp theo ngày hoàn tất (ngày merge PR cuối hoặc ngày giải issue cuối); cùng ngày thì theo số effort. Effort mới xong thêm vào cuối bảng.

| Xong ngày  | Effort                                              | Nội dung                                    | PR       |
| ---------- | --------------------------------------------------- | ------------------------------------------- | -------- |
| 10/11/2026 | [03-ui-audit-fixes](tasks/done/03-ui-audit-fixes/spec.md) | Sửa lỗi giao diện theo audit 2026-11-10     | #56      |
| 12/11/2026 | [02-login-page](tasks/done/02-login-page/spec.md)         | Trang đăng nhập, quên mật khẩu, guest guard | #55, #58 |
| 02/12/2026 | [05-three-repo-restructure](tasks/done/05-three-repo-restructure/issues/) | Bỏ StoreScope, prototype, media; chuyển Generated API; dashboard, menu, vouchers; nhu cầu API Tier 1 ([api-restructure (lưu trữ)](../archive/initiatives/api-restructure/map.md)) | #70–#74; issue 07 giải không cần PR |
| 02/12/2026 | [08-phase-0-foundation](tasks/done/08-phase-0-foundation/spec.md) | Phase 0 của kế hoạch release ở workspace (`docs/business-implementation/phases/phase-0.md`) | #117–#127 |
| 03/12/2026 | [06-cms-architecture-design](tasks/done/06-cms-architecture-design/spec.md) | Migration cấu trúc CMS sang `modules/` + `integrations/` (ADR 0001, 0003, 0004) | #82–#157 |
| 04/12/2026 | [09-backend-code-in-modules](tasks/done/09-backend-code-in-modules/spec.md) | Code gọi Backend: lõi ở `shared/api/`, endpoint ở `lib/api/` của module sở hữu; bỏ `src/integrations` (ADR 0005) | #163–#167 |

## Không thực hiện (`tasks/wontfix/`)

| Effort                                                          | Lý do                                                                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [04-openapi-typed-paths](tasks/wontfix/04-openapi-typed-paths/spec.md) | Được thay bởi [issue 06 của 06-cms-architecture-design](tasks/done/06-cms-architecture-design/issues/06-typed-endpoint-proof.md) theo ADR 0003 |

## Wayfinding

| Map                                                       | Trạng thái                                                                  |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| [category-end-to-end](initiatives/category-end-to-end/map.md) | 01–05, 07 `resolved`; 06 mở, đã hết blocker. Phía Backend đã xong ở be-demo task 24 |

## Thứ tự thực hiện

Cập nhật ngày 02/12/2026. Thứ tự giữa bốn repo, các đợt (wave) và điểm chờ repo khác nằm ở mục "Execution plan" của `docs/business-implementation/roadmap.md` trong workspace. Trạng thái chỉ ghi trong từng issue. CMS xong nền móng (Phase 0) rồi mới làm Feature; chuyển cấu trúc trước, việc giao diện sau, để không sửa một màn hình hai lần. Agent chạy song song tối đa năm worktree.

**Phase 0 (Foundation)**

1. **Đợt 1 (làm ngay, song song):**
   - [08/01 Pin Contract Version mới nhất](tasks/done/08-phase-0-foundation/issues/01-contract-pin-latest.md): merge trước 06/06.
   - [06/04d Styles và PWA](tasks/done/06-cms-architecture-design/issues/04d-styles-pwa.md) và [06/05a Runtime, providers](tasks/done/06-cms-architecture-design/issues/05a-runtime-providers.md): mở đầu chuỗi restructure.
   - Độc lập, xen vào khi rảnh: [08/02 Call-site không có contract](tasks/done/08-phase-0-foundation/issues/02-no-contract-call-sites.md), [08/03 Node 24](tasks/done/08-phase-0-foundation/issues/03-node-24.md), [08/04 Test chạm timeout](tasks/done/08-phase-0-foundation/issues/04-test-timeouts.md), [08/05 Hướng dẫn kiểm UI local](tasks/done/08-phase-0-foundation/issues/05-local-ui-check-guide.md), [01/01 Đối chiếu baseline](tasks/todo/01-ui-ux-hardening/issues/01-reconcile-inventory-baseline.md), [01/02 Formatter dùng chung](tasks/todo/01-ui-ux-hardening/issues/02-shared-formatters.md).
2. **Đợt 2 (lần lượt):** [05b Session](tasks/done/06-cms-architecture-design/issues/05b-session.md) → [05c Auth module](tasks/done/06-cms-architecture-design/issues/05c-auth-module.md) → [05d Layouts và router](tasks/done/06-cms-architecture-design/issues/05d-layouts-router.md).
3. **Đợt 3:** [06 Typed endpoint](tasks/done/06-cms-architecture-design/issues/06-typed-endpoint-proof.md) (cần 05d và 08/01) → [07 Products pilot](tasks/done/06-cms-architecture-design/issues/07-products-pilot.md) → song song [08 Categories và options](tasks/done/06-cms-architecture-design/issues/08-categories-options.md), [09 Accounts và roles](tasks/done/06-cms-architecture-design/issues/09-accounts-roles.md), [10 Vouchers](tasks/done/06-cms-architecture-design/issues/10-vouchers.md).
4. **Quyết định của người dùng:** duyệt [Product list reference](tasks/todo/01-ui-ux-hardening/issues/07-product-list-reference.md) trên code sau 06/07 (map `phase-0-decisions` của workspace). [05/07 Nhu cầu Tier 1](tasks/done/05-three-repo-restructure/issues/07-tier1-contract-needs.md) đã giải ngày 2026-12-02 (`resolved`).

**Phase 1:** [07/01 Nghiệm thu catalog trên API thật](tasks/todo/07-mvp-api-integration/issues/01-catalog-acceptance.md) sau 06/08; [category-end-to-end 06](initiatives/category-end-to-end/issues/06-handoff-acceptance.md); UI hardening [01/08](tasks/todo/01-ui-ux-hardening/issues/08-list-rollout.md) (sau 01/07), [01/10](tasks/todo/01-ui-ux-hardening/issues/10-product-editor-reference.md), [01/11](tasks/todo/01-ui-ux-hardening/issues/11-tree-matrix.md), [01/13](tasks/todo/01-ui-ux-hardening/issues/13-quality-gates.md).

**Phase 2:** restructure [06/11 Orders](tasks/done/06-cms-architecture-design/issues/11-orders.md) và [06/12 Inventory](tasks/done/06-cms-architecture-design/issues/12-inventory.md) sau 06/07; [07/02 Login và quyền](tasks/todo/07-mvp-api-integration/issues/02-identity-session.md) sau 06/09; [07/03 Đơn COD](tasks/todo/07-mvp-api-integration/issues/03-cod-orders.md) sau 06/11 và be-demo task 53; [07/04 Tồn kho](tasks/todo/07-mvp-api-integration/issues/04-inventory.md) sau 06/12; [07/05 Vouchers](tasks/todo/07-mvp-api-integration/issues/05-voucher-acceptance.md) sau 06/10; [01/09 Order detail](tasks/todo/01-ui-ux-hardening/issues/09-order-detail-reference.md).

**Phase 3–5:** 06/13–15 đã xong (#155–#157); các issue UI hardening còn lại theo Phase của màn hình trong workspace.

## Quy tắc cập nhật

- Effort mới đặt tại `tasks/todo/<NN>-<feature-slug>/`, `NN` là số kế tiếp sau số lớn nhất ở cả `todo/`, `done/` và `wontfix/` (không dùng lại số), và thêm một dòng vào bảng **Chưa hoàn tất**.
- Từ trạng thái: issue triển khai dùng nhãn triage (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) cùng `done` và `superseded`; ticket Wayfinder dùng `claimed`/`resolved`. Không dùng từ đồng nghĩa như `completed`.
- Khi mọi issue của effort đã `done`, `superseded` hoặc `wontfix`: `git mv` cả thư mục sang `tasks/done/`, chuyển dòng xuống cuối bảng **Đã hoàn tất** kèm ngày xong và sửa link trỏ tới nó trong cùng thay đổi.
- Khi quyết định bỏ: ghi quyết định và lý do trong spec, đặt `Status: wontfix`, rồi chuyển cả thư mục sang `tasks/wontfix/`. Chưa rõ hoặc đang bị chặn thì vẫn ở `tasks/todo/`.
- `Blocked by` ghi số issue trong cùng effort; không ghi `todo/`, `done/` hay `wontfix/`.
- Khi thay đổi nhóm, cập nhật bảng và số đếm trong README này.
