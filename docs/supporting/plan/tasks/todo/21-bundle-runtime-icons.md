---
status: needs-triage
pr:
blocked-by: []
---

# Bundle the icons that production loads from api.iconify.design

## Yêu cầu

**Vấn đề.** Khi mở các màn của `e2e/quality/Screens.ts` trên bản build production (ngày 24/12/2026), app gọi `https://api.iconify.design` để lấy 22 icon Lucide, dù `@iconify-json/lucide` đã cài. Mất mạng hoặc host bị chặn thì icon không hiện, và trình duyệt của người dùng gọi tới bên thứ ba. Bộ chất lượng đang trả icon này từ package cài sẵn (`e2e/quality/Icons.ts`) để ảnh chuẩn không phụ thuộc mạng.

**Phạm vi.**

- [ ] Tìm vì sao 22 icon này không vào bản build, rồi đóng gói chúng.
- [ ] Bản build production không còn request nào tới `api.iconify.design`.
- [ ] Xoá `e2e/quality/Icons.ts` và route của nó, để một request ra ngoài làm TC-FIX-001 đỏ.
- [ ] Mỗi route vẫn trong hạn mức ở `scripts/bundle-budget.json`; không nâng hạn mức để qua.

**Ngoài phạm vi.** Đổi bộ icon.

**Tiêu chí hoàn tất.**

- [ ] `npm run lint`, `typecheck`, `test`, `test:e2e`, `docs:check` đạt.
- [ ] `npm run test:quality` trong image Playwright: TC-FIX-001 không báo request ra ngoài, TC-BUD-001 xanh, ảnh chuẩn không đổi.
