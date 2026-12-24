<!-- Write the content in the config's `language`; keep these headings, section numbers and table columns as they are (scripts read them). -->
# 01-13-quality-gates: visual regression + a11y + performance budget — Spec

|  |  |
| --- | --- |
| Ticket | [01-13-quality-gates](../../../docs/supporting/plan/tasks/todo/01-ui-ux-hardening/issues/13-quality-gates.md) |
| Linked docs | Spec cha (`e8aa61f2`), baseline #01 (`01d54901`) |
| API contract | OpenAPI v0.22.0, `/me`, `/auth/refresh`, `/admin/products`, `/admin/products/{id}`, `/admin/categories` (chỉ để dựng fixture) |
| External status | — |

## 1. What the ticket does

Dựng cổng chất lượng giao diện chạy trên trình duyệt thật: ảnh chuẩn, axe và ngân sách JS theo route. Cổng chỉ báo cáo, đứng ngoài `test:e2e`. Không đổi API, luồng nghiệp vụ hay giao diện. Người dùng là developer và tech lead (user story 51–54).

Đối chiếu ticket với `src/` ngày 2026-12-24:

- **Mock auth (DEV) không còn.** `VITE_MOCK_AUTH` chỉ còn trong `playwright.config.ts`, không code nào đọc. Cách thay: `e2e/MockApi.ts` giả `/auth/refresh` và `/me`.
- **Màn Design system không còn**: #70 đã xoá; `navigation.md` ghi không có route `/design-system` (Q1). Bảy màn còn lại đều còn.
- **Blocker:** 09 và 12 đã merge phần giao diện. 07 đang đổi Product list, nên ảnh chuẩn của màn này tạo sau cùng.

Ngoài phạm vi: sửa vi phạm tương phản có sẵn (Q2), icon tải từ dịch vụ ngoài (mục 4), E2E với Backend thật.

## 2. AC table

| AC | Short text (bound to the source wording) | Owner | Other service does | This project does | Screen / area | Mockup |
| --- | --- | --- | --- | --- | --- | --- |
| AC01 | Screenshot cho Login, Dashboard, Product list, Product edit, Category tree, Order detail, Design system, App shell mobile | local | — | Ảnh chuẩn cho 7 màn còn tồn tại (Q1) | 7 màn; CMS-UI-07.a (đề xuất) | — |
| AC02 | Kích thước 375 / 768 / 1280; light + dark | local | — | Ma trận 3 rộng × 2 theme; App shell chỉ 375 và 768 | như AC01; CMS-UI-07.a | — |
| AC03 | Fixture ổn định (fixture xấu nhất); không cần backend: chặn API bằng `page.route()` | local | — | Fixture dùng chung, giờ cố định, tắt animation, icon phục vụ tại chỗ | `e2e/quality/` | — |
| AC04 | Thêm `@axe-core/playwright` (đo lại tương phản thật, so với tính toán trong audit) | local | — | Quét axe WCAG A/AA; chỉ đỏ khi có vi phạm mới | 7 màn; CMS-UI-07.b (đề xuất) | — |
| AC05 | Performance budget theo baseline của #01 | local | — | Đo JS gzip mỗi route, so với #01 | Build | — |
| AC06 | Chế độ chỉ báo cáo trước; check ổn định, có người phụ trách mới chặn merge | local | — | Workflow riêng, không nằm trong required checks | CI | — |
| AC07 | Quyết định và ghi vào `strategy.md`: cho phép E2E layout, hay chuyển về component test | local | — | Ghi quyết định (Q3) | `strategy.md`; CMS-FORM-02.b, CMS-UI-04.c–.d | — |

To code: AC01–AC07. External: —.

## 3. API

| API | New / changed | Request / response change | AC |
| --- | --- | --- | --- |
| — | Không đổi | Fixture Product, Category theo v0.22.0; Order, tồn kho, `/dashboard/*` là pending-api, lấy shape từ E2E sẵn có | AC03 |

New errors to handle: none.

## 4. Screens / modules

Đo thử trên bản build production (Chromium trên Windows, 40 ảnh, fixture xấu nhất):

- **Ổn định:** hai lần chụp liên tiếp giống nhau từng byte ở cả 40 ảnh; không màn nào tràn ngang.
- **Dung lượng:** 40 ảnh khoảng 2,8 MB; `.git` hiện 7,7 MB.
- **Trang cuộn trong khung, không cuộn `document`**: `fullPage` chỉ chụp được viewport, nên mỗi màn cần chiều cao viewport khai báo riêng.
- **Phụ thuộc giờ:** năm bản quyền ở `AuthLayout.vue`; ngày giờ theo múi giờ máy (`format.ts`).
- **Font:** Inter và Plus Jakarta Sans đi kèm bản build; `font-mono` (SKU) là font hệ thống nên khác nhau giữa Windows và Linux.
- **Icon:** 22 icon không nằm trong bundle, bản production tải từ `api.iconify.design`. Bộ test phục vụ chúng từ `@iconify-json/lucide`. Đây là lỗi có sẵn của app, cần ticket riêng.
- **Tương phản light không đạt 4.5:1** (dark đạt), đo bằng canvas, chưa phải axe: badge `warning` 1.96, `success` 2.24, `error` 3.28, `primary` 4.00, header bảng `text-muted` 4.35. `DESIGN.md` đang ghi các badge này đạt AA.

JS gzip mỗi route (KB), gồm mọi chunk import tĩnh. Cột #01 có được bằng cách build lại commit `9725bd0`; bản build này khớp số `index` 192,95 trong `baseline.md`:

| Route | #01 | Hôm nay | Lệch |
| --- | --- | --- | --- |
| login | 205,5 | 214,1 | +4% |
| dashboard | 274,7 | 355,6 | +29% (thư viện chart của #12) |
| products | 308,1 | 338,6 | +10% |
| products/:id/edit | 331,0 | 355,3 | +7% |
| categories | 274,0 | 302,4 | +10% |
| orders/:id | 275,0 | 298,7 | +9% |

Bảng chunk trong `baseline.md` không so trực tiếp được: cách chia chunk đã đổi và bảng đó bỏ qua chunk dùng chung nhỏ.

## 5. Questions and decisions

The only home of ticket decisions; plan and report never copy them. Each cell ≤ 120 characters; reasoning in `state.notes`.

| # | AC | What is unclear | Options | Recommendation (bound to the AC) | Decision | Source (doc / user, date / default: rule) | Long-lived? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Q1 | AC01 | Màn Design system đã bị xoá (#70) | a) bỏ khỏi danh sách b) dựng lại trang chỉ cho DEV | a: `navigation.md` ghi không có route này | a: bỏ màn Design system khỏi danh sách. | user, 2026-12-24 (G1) | no |
| Q2 | AC04 | Badge ở light không đạt AA, có sẵn | a) ghi vi phạm đã biết, mở ticket riêng b) sửa màu ngay | a: sửa màu đổi mọi màn và `DESIGN.md`, đụng lane 07 | a: ghi là vi phạm đã biết; mở ticket riêng, không sửa màu ở đây. | user, 2026-12-24 (G1) | no |
| Q3 | AC07 | E2E layout ở đâu | a) cho phép, giữ trong `test:e2e` b) gộp vào bộ ảnh c) về component test | a: bộ ảnh không chặn merge; jsdom không đo được layout | a: cho phép, giữ trong test:e2e. | user, 2026-12-24 (G1) | `strategy.md` |
| Q4 | AC01, AC02 | Ảnh chuẩn khác nhau giữa Windows và CI | a) tạo và so trong image Playwright b) tăng ngưỡng c) ảnh riêng mỗi OS | a: cùng font, cùng Chromium; cần tải image khoảng 1 GB | a: ảnh chuẩn tạo trong image Playwright Linux, commit vào git; Windows không so ảnh. | user, 2026-12-24 (G1) | no |
| Q5 | AC05 | Mức ngân sách | a) #01 +15%, dashboard 375 KB b) đúng #01 c) hôm nay +5% | a: bám #01; b đỏ ngay ở cả 6 route | a: #01 +15%, dashboard 375 KB. | user, 2026-12-24 (G1) | no |
| Q6 | AC06 | Khi nào check được chặn merge, ai phụ trách | a) 10 PR liền không đỏ sai và có tên người phụ trách b) để sau | a, ghi vào `strategy.md`; user nêu tên | a: 10 PR liên tiếp không báo nhầm và có người phụ trách; hiện chưa có ai phụ trách. | user, 2026-12-24 (G1) | `strategy.md` |
| Q7 | AC01, AC02, AC04 | Chưa có criterion traceability | a) thêm CMS-UI-07.a, .b b) không thêm | a; lane 07 đã đề xuất CMS-UI-06 | a: thêm CMS-UI-07.a và CMS-UI-07.b, trạng thái đầu Not assessed. | user, 2026-12-24 (G1) | no |
| Q8 | AC03 | Đăng nhập khi Mock auth không còn | `mockApi` / dựng lại mock | Dùng `mockApi` | Dùng `mockApi`, không sửa. | default: code hiện tại; `strategy.md` | no |
| Q9 | AC03 | Dashboard, Order detail cần quyền pending | `/me` riêng / sửa MockApi | `/me` riêng | `/me` riêng. | default: 01-09 Q6, 01-12 Q9 | no |
| Q10 | AC06 | Chạy trên dev server hay bản build | dev / build | Bản build | `vite build` và `vite preview`, cổng 4175. | default: `strategy.md` (entrypoint production) | no |
| Q11 | AC04, AC01 | Capability `a11y`, `visual` của `delivery.config.json` | bật / giữ | `a11y` đổi sang axe; `visual` vẫn tắt | `a11y.tool` là axe; `visual` tắt khi còn báo cáo. | default: `reason` trong config; AC06 | no |
| Q12 | AC03 | Product edit tràn ngang | a) ticket riêng b) sửa ở đây | a | a: Ticket 22; TC-FIX-001 giữ đỏ. | user, 2026-12-24 | no |
| Q13 | AC04 | Tên nút tài khoản | a) đã biết b) giữ đỏ | a | a: Ticket 20; đúng rule, đúng phần tử. | user, 2026-12-24 | no |

New glossary terms: none.

## 6. Plan (lite mode only)

Mode: full (7 AC). Xem [plan](01-13-quality-gates-plan.md).

## 7. Source change history

| Date | Source (old → new version) | AC | Kind (added / changed / removed / wording) | Change (quote) | Impact (slice, file, test) | Found in phase |
| --- | --- | --- | --- | --- | --- | --- |
