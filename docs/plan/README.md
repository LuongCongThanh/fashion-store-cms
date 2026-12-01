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

## Thứ tự tiếp tục

Cập nhật ngày 01/12/2026. Phase 0 là Phase "Foundation" của kế hoạch release ở workspace: CMS xong nền móng rồi mới làm Feature. Chuyển cấu trúc trước, việc giao diện sau, để không sửa một màn hình hai lần.

1. **`08-phase-0-foundation`**: 01 (pin Contract Version mới nhất) làm ngay và merge trước 06/06; 02 (call-site không có contract) và 03 (Node 24) độc lập.
2. **`06-cms-architecture-design`**: 05a → 05b → 05c → 05d, rồi 06 (typed boundary), 07 (pilot products), 08. Sau pilot 07, 09–14 chạy track song song theo `Blocked by` (13 chờ 11), mỗi PR review riêng; 15 chờ 04d và 08–14. 04d độc lập. Quyết định ngày 01/12/2026 ghi ở mục Delivery của [spec](tasks/todo/06-cms-architecture-design/spec.md#delivery).
3. **`07-mvp-api-integration`**: mỗi issue sau slice 06 của module tương ứng.
4. **`01-ui-ux-hardening`**: các ticket còn mở làm sau slice chuyển cấu trúc của màn hình tương ứng. 07 cần người dùng duyệt Product list; việc duyệt không phụ thuộc migration và đang chặn 08.
5. **`05-three-repo-restructure` 07** chờ Backend phát hành API Tier 1 (đơn hàng, tồn kho, khách hàng). Effort chuyển sang `done/` khi 07 xong.

## Quy tắc cập nhật

- Effort mới đặt tại `tasks/todo/<NN>-<feature-slug>/`, `NN` là số kế tiếp sau số lớn nhất ở cả `todo/`, `done/` và `wontfix/` (không dùng lại số), và thêm một dòng vào bảng **Chưa hoàn tất**.
- Từ trạng thái: issue triển khai dùng nhãn triage (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) cùng `done` và `superseded`; ticket Wayfinder dùng `claimed`/`resolved`. Không dùng từ đồng nghĩa như `completed`.
- Khi mọi issue của effort đã `done`, `superseded` hoặc `wontfix`: `git mv` cả thư mục sang `tasks/done/`, chuyển dòng sang bảng **Đã hoàn tất** và sửa link trỏ tới nó trong cùng thay đổi.
- Khi quyết định bỏ: ghi quyết định và lý do trong spec, đặt `Status: wontfix`, rồi chuyển cả thư mục sang `tasks/wontfix/`. Chưa rõ hoặc đang bị chặn thì vẫn ở `tasks/todo/`.
- `Blocked by` ghi số issue trong cùng effort; không ghi `todo/`, `done/` hay `wontfix/`.
- Khi thay đổi nhóm, cập nhật bảng và số đếm trong README này.
