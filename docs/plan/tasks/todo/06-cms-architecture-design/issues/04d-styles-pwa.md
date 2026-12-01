# Chuyển styles và PWA

Type: task
Status: ready-for-agent
Blocked by: 04c

Work Item: `P0-FND-CMS-04D` trong Phase 0 (workspace `docs/business-implementation/phases/phase-0.md`).

## Mục tiêu và owner

`src/assets/styles/main.css` → `src/styles/main.css`, `src/shared/composables/UsePwa.ts` → `src/pwa/usePwa.ts`, cùng config CSS/logo/PWA/theme key, `index.html` và consumer.

Tách từ issue 04 (người dùng đồng ý 30/11/2026) vì một PR cho cả issue 04 vượt xa giới hạn ~400 dòng. Không hoàn tác sửa đổi ngoài scope; không commit/push/PR nếu chưa có yêu cầu riêng.

## Công việc

Chuyển theo inventory; cập nhật chỗ import CSS, cấu hình PWA và script chống nháy theme nếu đọc đường dẫn. Đánh giá `assets/` có chuyển sang quy ước tên mới không (asset tĩnh giữ PascalCase theo naming.md cho tới khi có quyết định).

## Tiêu chí hoàn tất

Build/assets và E2E liên quan đạt; PWA đăng ký/cập nhật và stub test hoạt động; theme không nháy; không cache API sau logout.

Áp dụng mục 2–3 của [gate chung cho slice](../spec.md#gate-chung-cho-slice) (owner docs/rules đồng bộ, public entry được ghi và lint) cho phần đã chuyển. File đích lấy đúng cột đích của inventory; sửa link docs trỏ tới file đã chuyển.

Cập nhật report với file đổi, lý do, lệnh thực sự chạy và kết quả. C11 không áp dụng (issue 01).

## Tham chiếu

- [Issue 04 gốc (đã tách)](04-shared-i18n-testing.md)
- [Thiết kế đã duyệt](../../../../initiatives/structure-migration/map.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — việc chuyển từ 04c

04c tạm bỏ qua `src/shared/composables/UsePwa.ts` trong block đặt tên cây đích của `eslint.config.ts`. Khi chuyển file sang `src/pwa/usePwa.ts`, xoá dòng `ignores` đó cùng thay đổi.
