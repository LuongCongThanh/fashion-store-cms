# Chuyển styles và PWA

Type: task
Status: done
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
- [Thiết kế đã duyệt](../guide.md)
- [Inventory ban đầu](../inventory.md)
- [Spec điều phối](../spec.md)

## Comments

### 30/11/2026 — việc chuyển từ 04c

04c tạm bỏ qua `src/shared/composables/UsePwa.ts` trong block đặt tên cây đích của `eslint.config.ts`. Khi chuyển file sang `src/pwa/usePwa.ts`, xoá dòng `ignores` đó cùng thay đổi.

### 02/12/2026 — report

- File chuyển (theo cột đích của inventory): `src/assets/styles/main.css` → `src/styles/main.css`; `src/shared/composables/UsePwa.ts` → `src/pwa/usePwa.ts`. `src/testing/pwaRegisterStub.ts` đã ở đích từ 04c.
- Consumer: `src/main.ts` (import CSS), `.prettierrc.json` (`tailwindStylesheet`), `src/layouts/DashboardLayout.vue` (`@pwa/usePwa`), comment `injectRegister` trong `vite.config.ts`. Alias mới `@pwa/*` trong `tsconfig.app.json` (vite và vitest đọc qua `vite-tsconfig-paths`); `@pwa` thêm vào `internalPattern` của ESLint; bỏ dòng `ignores` cho `UsePwa.ts` mà 04c để lại. `index.html` và script chống nháy theme không đọc đường dẫn nào trong số này, không phải sửa.
- `src/assets/` chỉ còn `images/`: giữ PascalCase theo naming.md cho tới khi có quyết định, không đổi.
- Gate mục 2–3: `docs/canonical/architecture/README.md` (đã có `styles`, `pwa`, public entry `usePwa`), `docs/canonical/conventions/module-boundaries.md` (dòng `pwa/usePwa.ts`), `docs/canonical/conventions/ui-components.md`, `docs/canonical/architecture/pwa.md` trỏ đường dẫn mới; `styles` và `pwa` đã nằm trong `NEW_ROOTS` của ESLint (lint tên file theo cây mới).
- Test mới `src/pwa/usePwa.spec.ts` (3 case): `needRefresh` và `reload` gọi `updateServiceWorker(true)`; kiểm bản mới mỗi 60 phút và khi tab hiện lại; không lỗi khi không có registration.
- "Không cache API sau logout": workbox chỉ precache asset build, `navigateFallbackDenylist: [/^\/api\//]`, không có `runtimeCaching` cho API: không đổi trong issue này.
- Lệnh đã chạy: `npm run lint`, `typecheck`, `test`, `build` (có `sw.js`, `manifest.webmanifest`), `knip`, `docs:check`, `format:check`, `npx playwright test` (6 pass) đạt.
