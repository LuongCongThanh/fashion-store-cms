---
status: needs-triage
pr:
blocked-by: []
---

# Fix light-mode contrast and the accessible name of the account menu

## Yêu cầu

**Vấn đề.** Bộ axe của [issue 01/13](01-ui-ux-hardening/issues/13-quality-gates.md) (WCAG 2 A/AA, ngày 24/12/2026) tìm thấy hai lỗi có sẵn:

- **Tương phản ở light mode** (chữ thường cần 4.5:1), trên Dashboard, Product list, Category tree và Order detail. Dark mode không có lỗi này. [DESIGN.md](../../../../../DESIGN.md) đang ghi chữ của badge `subtle`/`soft` "dùng bước đậm, nên đạt AA", trái với số đo.

  | Chỗ | Tỷ lệ đo được |
  | --- | --- |
  | Badge `warning` | 1.97 |
  | Badge `success` | 2.24 |
  | Badge `error` | 3.3 |
  | Badge `primary` | 4.0 |
  | Header bảng | 4.34 |

- **Tên truy cập của nút tài khoản** (WCAG 2.5.3, rule `label-content-name-mismatch`), trên mọi màn sau đăng nhập ở 1280px: nút hiện tên người dùng nhưng `aria-label` là "Menu tài khoản" (`src/layouts/components/UserMenu.vue`), nên người dùng điều khiển bằng giọng nói không gọi được nút theo chữ họ thấy.

**Phạm vi.**

- [ ] Chữ badge và header bảng đạt ít nhất 4.5:1 ở light mode; dark mode không giảm. Sửa ở token hoặc `ui.config.ts`, không sửa từng view.
- [ ] Tên truy cập của nút tài khoản chứa tên đang hiển thị (vi + en).
- [ ] `DESIGN.md` khớp số đo mới.
- [ ] Xoá `KNOWN_CONTRAST` và `KNOWN_ELEMENT` trong `e2e/quality/KnownViolations.ts`.
- [ ] Tạo lại và xem từng ảnh chuẩn đã đổi ([runtime](../../../../canonical/testing/runtime.md#cổng-chất-lượng-giao-diện)).

**Ngoài phạm vi.** Đổi màu thương hiệu hoặc bố cục.

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `test:e2e`, `docs:check` đạt.
- [ ] `npm run test:quality` trong image Playwright: TC-AXE-001 tới TC-AXE-007 xanh khi không còn vi phạm đã biết.
