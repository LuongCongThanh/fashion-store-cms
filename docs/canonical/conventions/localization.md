# Ngôn ngữ giao diện

## Cấu hình i18n (vue-i18n)

- Dùng Composition API (`legacy: false`), locale mặc định `vi`, fallback `en`.
- Locale do **instance** sở hữu: `createAppI18n()` trả về plugin; khi `app.use()` nó đọc/persist `localStorage` (key `cms.locale`), đồng bộ `<html lang>` và locale Nuxt UI. `useLocale()` → `{ locale, uiLocale, setLocale }` inject chính instance đó. Không store nào khác giữ locale.
- **Không** export singleton `i18n`, **không** side effect lúc import. Mỗi app/test có đúng một instance do `createAppRuntime()` tạo (D37). Code ngoài setup (HttpClient) nhận `getLocale` do runtime truyền vào, đọc đúng instance đó.
- Một file JSON cho mỗi ngôn ngữ ở `src/i18n/locales/`; tách theo module khi file > ~500 dòng (`i18n/locales/vi/products.json`).
- Key theo [§B.2](naming.md) (`module.scope.key`); nhóm dùng chung là `common.*` (nút, trạng thái), `validation.*` (lỗi Zod), `errors.*` (mã lỗi API, lý do của toast lỗi), `errorContext.<namespace>.<thao tác>` (namespace i18n sẵn có của tính năng, VD `internalAccounts`, `salePrices`; thao tác lỗi, tiêu đề của toast lỗi và `ErrorState`, [§O.4](api-errors.md)).
- Type-safe key: `MessageSchema = typeof vi`; component dùng `useT()` (trong `i18n.ts`) thay `useI18n()` — `t(key: MessageKey)` chỉ nhận key có thật nên `t('sai.key')` báo lỗi typecheck (`t` của vue-i18n nhận mọi `string`). Key động (`errors.<code>`) ép `as MessageKey` sau khi qua `messageKeyOf`.
- Nuxt UI: truyền locale tương ứng (`vi`, `en` từ `@nuxt/ui/locale`) vào `<UApp :locale>`.
- Format số/tiền/ngày: `numberFormats` (`currency: 'VND'`), `datetimeFormats`; không tự ghép chuỗi.
- Không hard-code text tiếng Việt/Anh trong `.vue` (kiểm tra khi review; có thể thêm `@intlify/eslint-plugin-vue-i18n` sau).

> Nguồn: [`src/i18n/i18n.ts`](../../../src/i18n/i18n.ts) — tài liệu không chép lại code, đọc file.

> Nguồn: [`src/App.vue`](../../../src/App.vue) — tài liệu không chép lại code, đọc file.

---

Tra cứu: [Mục lục chủ đề](README.md) · [Toàn bộ tài liệu](../../README.md).
