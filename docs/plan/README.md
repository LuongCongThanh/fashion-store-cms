# Kế hoạch và tracker CMS

Đối chiếu ngày 01/12/2026. Thư mục này giữ plan tổng theo chủ đề, tracker công việc và map Wayfinder. Dòng `Status:` trong từng file là nguồn chuẩn; README này chỉ điều hướng. Cách tạo, đọc và đóng ticket: [issue tracker](../agents/issue-tracker.md).

## Cấu trúc

```text
docs/plan/
├── README.md
├── initiatives/<slug>/     # plan tổng và map Wayfinder (map.md + issues/): api-restructure, structure-migration, ui-hardening, cms-docs-cleanup, category-end-to-end
└── tasks/
    ├── todo/               # effort còn ít nhất một issue mở
    ├── done/               # mọi issue đã done, resolved hoặc superseded
    └── wontfix/            # effort đã quyết định không làm, lý do ghi trong spec
        └── <NN>-<feature-slug>/
            ├── spec.md     # mục tiêu, phạm vi, trạng thái effort
            └── issues/     # mỗi ticket một file <NN>-<slug>.md, có Status: và Blocked by:
```

| Thư mục                             | Số effort | Ý nghĩa                                     |
| ----------------------------------- | --------- | ------------------------------------------- |
| [tasks/todo/](tasks/todo)           | 5         | Còn issue mở.                               |
| [tasks/done/](tasks/done)           | 2         | Mọi issue đã đóng.                          |
| [tasks/wontfix/](tasks/wontfix)     | 1         | Đã quyết định không làm.                    |
| [initiatives/](initiatives)          | 5         | Plan tổng và map Wayfinder; `resolved` không phải merge. |

## Chưa hoàn tất (`tasks/todo/`)

| Effort                                                                  | Plan tổng                                              | Issue còn mở                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| [06-cms-architecture-design](tasks/todo/06-cms-architecture-design/spec.md)   | [structure-migration](initiatives/structure-migration/map.md)   | 05a–05d `ready-for-agent` (tuần tự); 04d, 06–10 `ready-for-agent` (Phase 0, ngày 01/12/2026); 11–15 `needs-triage`. Đã xong 01–03, 04a–04c; 04, 05 `superseded`. Sau pilot 07 chạy track song song theo `Blocked by` |
| [01-ui-ux-hardening](tasks/todo/01-ui-ux-hardening/spec.md)                   | [ui-hardening](initiatives/ui-hardening/map.md)                 | 07 `ready-for-human`; 01, 02, 08–13, 15 `ready-for-agent`; 14 `needs-triage`. Đã xong 03–06, 16                |
| [05-three-repo-restructure](tasks/todo/05-three-repo-restructure/issues/)     | [api-restructure](initiatives/api-restructure/map.md)           | 07 `ready-for-human` (nhu cầu API Tier 1). Đã xong 01–06 (#70–#74)                                             |
| [07-mvp-api-integration](tasks/todo/07-mvp-api-integration/spec.md) | Kế hoạch release MVP ở workspace (`docs/business-implementation/`) | 01–05 `needs-triage`; mỗi issue chờ slice 06 của cùng module (dòng `Cross-repo blocked by:`) |
| [08-phase-0-foundation](tasks/todo/08-phase-0-foundation/spec.md) | Kế hoạch release ở workspace, Phase 0 (`docs/business-implementation/phases/phase-0.md`) | 01–05 `ready-for-agent`; 01 merge trước 06/06; 04, 05 từ retro 01/12/2026 |

## Đã hoàn tất (`tasks/done/`)

| Effort                                              | Nội dung                                    | PR       |
| --------------------------------------------------- | ------------------------------------------- | -------- |
| [02-login-page](tasks/done/02-login-page/spec.md)         | Trang đăng nhập, quên mật khẩu, guest guard | #55, #58 |
| [03-ui-audit-fixes](tasks/done/03-ui-audit-fixes/spec.md) | Sửa lỗi giao diện theo audit 2026-11-10     | #56      |

## Không thực hiện (`tasks/wontfix/`)

| Effort                                                          | Lý do                                                                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [04-openapi-typed-paths](tasks/wontfix/04-openapi-typed-paths/spec.md) | Được thay bởi [issue 06 của 06-cms-architecture-design](tasks/todo/06-cms-architecture-design/issues/06-typed-endpoint-proof.md) theo ADR 0003 |

## Wayfinding

| Map                                                       | Trạng thái                                                                  |
| --------------------------------------------------------- | --------------------------------------------------------------------------- |
| [cms-docs-cleanup](initiatives/cms-docs-cleanup/map.md)    | 01–04 `resolved`; kết quả đã merge ở #83                                    |
| [category-end-to-end](initiatives/category-end-to-end/map.md) | 01–05, 07 `resolved`; 06 mở, đã hết blocker. Phía Backend đã xong ở be-demo task 24 |

## Thứ tự thực hiện

Cập nhật ngày 02/12/2026. Thứ tự giữa bốn repo, các đợt (wave) và điểm chờ repo khác nằm ở mục "Execution plan" của `docs/business-implementation/roadmap.md` trong workspace. Trạng thái chỉ ghi trong từng issue. CMS xong nền móng (Phase 0) rồi mới làm Feature; chuyển cấu trúc trước, việc giao diện sau, để không sửa một màn hình hai lần. Agent chạy song song tối đa năm worktree.

**Phase 0 (Foundation)**

1. **Đợt 1 (làm ngay, song song):**
   - [08/01 Pin Contract Version mới nhất](tasks/todo/08-phase-0-foundation/issues/01-contract-pin-latest.md): merge trước 06/06.
   - [06/04d Styles và PWA](tasks/todo/06-cms-architecture-design/issues/04d-styles-pwa.md) và [06/05a Runtime, providers](tasks/todo/06-cms-architecture-design/issues/05a-runtime-providers.md): mở đầu chuỗi restructure.
   - Độc lập, xen vào khi rảnh: [08/02 Call-site không có contract](tasks/todo/08-phase-0-foundation/issues/02-no-contract-call-sites.md), [08/03 Node 24](tasks/todo/08-phase-0-foundation/issues/03-node-24.md), [08/04 Test chạm timeout](tasks/todo/08-phase-0-foundation/issues/04-test-timeouts.md), [08/05 Hướng dẫn kiểm UI local](tasks/todo/08-phase-0-foundation/issues/05-local-ui-check-guide.md), [01/01 Đối chiếu baseline](tasks/todo/01-ui-ux-hardening/issues/01-reconcile-inventory-baseline.md), [01/02 Formatter dùng chung](tasks/todo/01-ui-ux-hardening/issues/02-shared-formatters.md).
2. **Đợt 2 (lần lượt):** [05b Session](tasks/todo/06-cms-architecture-design/issues/05b-session.md) → [05c Auth module](tasks/todo/06-cms-architecture-design/issues/05c-auth-module.md) → [05d Layouts và router](tasks/todo/06-cms-architecture-design/issues/05d-layouts-router.md).
3. **Đợt 3:** [06 Typed endpoint](tasks/todo/06-cms-architecture-design/issues/06-typed-endpoint-proof.md) (cần 05d và 08/01) → [07 Products pilot](tasks/todo/06-cms-architecture-design/issues/07-products-pilot.md) → song song [08 Categories và options](tasks/todo/06-cms-architecture-design/issues/08-categories-options.md), [09 Accounts và roles](tasks/todo/06-cms-architecture-design/issues/09-accounts-roles.md), [10 Vouchers](tasks/todo/06-cms-architecture-design/issues/10-vouchers.md).
4. **Quyết định của người dùng:** duyệt [Product list reference](tasks/todo/01-ui-ux-hardening/issues/07-product-list-reference.md) trên code sau 06/07 (map `phase-0-decisions` của workspace). [05/07 Nhu cầu Tier 1](tasks/todo/05-three-repo-restructure/issues/07-tier1-contract-needs.md) đóng khi ticket "Xử lý chỗ thiếu của Tier 1" của map đó giải xong.

**Phase 1:** [07/01 Nghiệm thu catalog trên API thật](tasks/todo/07-mvp-api-integration/issues/01-catalog-acceptance.md) sau 06/08; [category-end-to-end 06](initiatives/category-end-to-end/issues/06-handoff-acceptance.md); UI hardening [01/08](tasks/todo/01-ui-ux-hardening/issues/08-list-rollout.md) (sau 01/07), [01/10](tasks/todo/01-ui-ux-hardening/issues/10-product-editor-reference.md), [01/11](tasks/todo/01-ui-ux-hardening/issues/11-tree-matrix.md), [01/13](tasks/todo/01-ui-ux-hardening/issues/13-quality-gates.md).

**Phase 2:** restructure [06/11 Orders](tasks/todo/06-cms-architecture-design/issues/11-orders.md) và [06/12 Inventory](tasks/todo/06-cms-architecture-design/issues/12-inventory.md) sau 06/07; [07/02 Login và quyền](tasks/todo/07-mvp-api-integration/issues/02-identity-session.md) sau 06/09; [07/03 Đơn COD](tasks/todo/07-mvp-api-integration/issues/03-cod-orders.md) sau 06/11 và be-demo task 53; [07/04 Tồn kho](tasks/todo/07-mvp-api-integration/issues/04-inventory.md) sau 06/12; [07/05 Vouchers](tasks/todo/07-mvp-api-integration/issues/05-voucher-acceptance.md) sau 06/10; [01/09 Order detail](tasks/todo/01-ui-ux-hardening/issues/09-order-detail-reference.md).

**Phase 3–5:** 06/13–15 và các issue UI hardening còn lại theo Phase của màn hình trong workspace.

## Quy tắc cập nhật

- Effort mới đặt tại `tasks/todo/<NN>-<feature-slug>/`, `NN` là số kế tiếp sau số lớn nhất ở cả `todo/`, `done/` và `wontfix/` (không dùng lại số), và thêm một dòng vào bảng **Chưa hoàn tất**.
- Từ trạng thái: issue triển khai dùng nhãn triage (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) cùng `done` và `superseded`; ticket Wayfinder dùng `claimed`/`resolved`. Không dùng từ đồng nghĩa như `completed`.
- Khi mọi issue của effort đã `done`, `superseded` hoặc `wontfix`: `git mv` cả thư mục sang `tasks/done/`, chuyển dòng sang bảng **Đã hoàn tất** và sửa link trỏ tới nó trong cùng thay đổi.
- Khi quyết định bỏ: ghi quyết định và lý do trong spec, đặt `Status: wontfix`, rồi chuyển cả thư mục sang `tasks/wontfix/`. Chưa rõ hoặc đang bị chặn thì vẫn ở `tasks/todo/`.
- `Blocked by` ghi số issue trong cùng effort; không ghi `todo/`, `done/` hay `wontfix/`.
- Khi thay đổi nhóm, cập nhật bảng và số đếm trong README này.
