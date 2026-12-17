# 11 — Phase 4.4: Category tree + permission matrix

Status: done
PR: #192
Blocked by: 06

- Category tree: thêm cách sắp xếp bằng bàn phím/menu thay cho kéo-thả.
- Permission matrix: header và nhãn dính, xử lý tràn, điều hướng focus bằng phím mũi tên.

Test: spec cho di chuyển category bằng bàn phím.

## Comments
- 2026-12-17: Bỏ phần permission matrix khỏi ticket. Màn này đã bị xoá cùng module `roles` ở #185 (API Contract v0.14.1: Vai trò cố định, không còn endpoint role). Ticket chỉ còn phần Category tree.
- 2026-12-18: Xong phần Category tree. Mỗi dòng có menu ⋯ để đưa lên, xuống, vào trong, ra ngoài, dùng được chỉ bằng bàn phím; kéo-thả giữ nguyên.
  - Lệnh đã chạy: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run docs:check`, `npm run agents:check`, `npm run git-policy:test` đạt; `npm test` 568/568; `npm run test:e2e` 25/25 với API mock.
  - Trình duyệt với API mock: vi/en, sáng/tối, 375px và 1280px; Admin có menu, Staff không có menu.
  - be-demo local (Admin): đưa lên và đưa xuống được lưu đúng; chuyển vào Category đang có Sản phẩm bị Backend từ chối (409), CMS báo lỗi và giữ nguyên cây. Vào trong và ra ngoài thành công chỉ mới kiểm với API mock.
  - Traceability: thêm CMS-CAT-02.a, trạng thái `PASS`.

## Kết quả

- Đã làm: menu ⋯ trên mỗi dòng Category để đưa lên, xuống, vào trong, ra ngoài chỉ bằng bàn phím; focus ở lại đúng dòng, vị trí mới được đọc lên; lỗi thì hoàn tác. PR [#192](https://github.com/LuongCongThanh/fashion-store-cms/pull/192).
- Bỏ khỏi ticket: permission matrix, vì màn đó đã bị xoá ở #185.
- Chưa kiểm với Backend thật: vào trong và ra ngoài thành công (mới kiểm với API mock). Menu vẫn hiện "Chuyển vào" với Category đang có Sản phẩm; Backend từ chối và CMS báo lỗi.
