# Best practices cây thư mục Vue/Vite cho CMS

Ngày đối chiếu: **03/12/2026**. Đây là research bổ trợ; quyết định kiến trúc hiện hành vẫn thuộc ADR và conventions của repository.

## Kết luận

CMS là Vue 3 SPA chạy trực tiếp bằng Vite, không phải ứng dụng Nuxt: scripts dùng `vite`, entry đi từ `index.html` tới `src/main.ts`, và `@nuxt/ui` được nạp bằng Vite plugin. Nuxt UI hỗ trợ standalone Vue/Vite, nên việc dùng thư viện này không kéo theo các convention như `pages/`, `server/` hoặc auto-routing của Nuxt ([Nuxt UI](https://ui.nuxt.com/docs/getting-started/)).

Vue và Vite không ban hành một cây thư mục ứng dụng bắt buộc. Vue khuyến nghị Vite cho project mới và Single-File Components cho SPA không tầm thường; vì vậy cây dưới đây là thiết kế suy ra cho CMS dựa trên ownership và dependency boundary, không phải convention bắt buộc của framework ([Vue tooling](https://vuejs.org/guide/scaling-up/tooling), [Vue SFC](https://vuejs.org/guide/scaling-up/sfc)).

Khuyến nghị cho CMS là **domain-first, mỗi module một `lib/`** ([ADR 0004](../../adr/0004-module-lib-layout.md)), với một root domain duy nhất là `modules/`. Gốc module chỉ chứa view và route; mọi file hỗ trợ nằm trong `lib/`, không chia thư mục theo workflow. Giữ các trách nhiệm xuyên domain ở `app/`, `layouts/`, `integrations/`, `shared/`, `i18n/` và `testing/`.

## Cây khuyến nghị

```text
cms/
├── public/                         # file phải giữ nguyên tên/URL
├── e2e/                            # browser journey toàn ứng dụng
├── scripts/                        # generator và kiểm tra repository
├── src/
│   ├── app/
│   │   ├── config/                 # env, UI config
│   │   ├── providers/              # query client, global error handling
│   │   ├── router/                 # router, guards, route composition
│   │   ├── views/                  # fallback 403/404 cấp ứng dụng
│   │   └── runtime.ts              # composition root
│   ├── layouts/                    # shell và navigation
│   ├── modules/
│   │   ├── auth/
│   │   ├── products/
│   │   │   ├── lib/
│   │   │   │   ├── components/
│   │   │   │   │   ├── common/     # dùng ở từ 2 màn hình trở lên
│   │   │   │   │   └── *.vue       # chỉ 1 màn hình dùng, để phẳng
│   │   │   │   ├── composables/
│   │   │   │   ├── queries/        # useXxxQuery, useXxxMutations, xxxKeys
│   │   │   │   ├── schemas/
│   │   │   │   ├── services/
│   │   │   │   └── types/
│   │   │   ├── ProductCreateView.vue
│   │   │   ├── ProductEditView.vue
│   │   │   ├── ProductListView.vue
│   │   │   └── products.routes.ts
│   │   ├── orders/
│   │   ├── inventory/
│   │   └── ...                     # các domain nghiệp vụ còn lại
│   ├── integrations/
│   │   └── backend/
│   │       ├── client/             # HTTP transport
│   │       ├── endpoints/          # API boundary
│   │       ├── generated/          # generated, không sửa tay
│   │       ├── mappers/
│   │       ├── errors/
│   │       └── session/
│   ├── shared/
│   │   ├── components/             # UI không biết domain
│   │   ├── composables/            # stateful logic dùng nhiều domain
│   │   ├── formatting/
│   │   ├── form/
│   │   └── types/                  # technical contracts thật sự dùng chung
│   ├── i18n/locales/
│   ├── testing/                    # render helpers, factories, setup
│   ├── pwa/
│   ├── styles/
│   ├── assets/                     # asset đi qua build graph
│   ├── App.vue
│   ├── env.d.ts
│   └── main.ts
├── index.html
├── vite.config.ts
└── package.json
```

## Nguyên tắc

1. **Colocate theo domain.** Separation of concerns không đồng nghĩa chia toàn ứng dụng thành các folder HTML/CSS/JS; Vue SFC chủ ý colocate các phần gắn với một component để tăng cohesion ([Vue SFC — separation of concerns](https://vuejs.org/guide/scaling-up/sfc#what-about-separation-of-concerns)). Với CMS, mọi file của một domain nằm trong module của nó.
2. **Mỗi module một `lib/`, view ở gốc** ([ADR 0004](../../adr/0004-module-lib-layout.md)). Áp cho mọi module, kể cả module nhỏ; không chia thư mục theo màn hình hay workflow. Component dùng chung giữa các màn hình của một module nằm ở `lib/components/common/`. Chỉ tạo thư mục con trong `lib/` khi có file. Quy tắc này đồng nhất với Storefront (`_lib/`) và không cần phán đoán domain nào "đủ lớn".
3. **Chỉ có một root domain.** `features/` và `modules/` hiện cùng biểu diễn ownership. Vì boundary đích của repo đã chọn `modules/`, nên hoàn tất migration theo slice thay vì duy trì hai taxonomy lâu dài.
4. **`app/` chỉ chứa composition và policy toàn app.** Nghiệp vụ cụ thể thuộc module.
5. **`integrations/` sở hữu external boundary.** Transport, generated DTO, endpoint adapter, mapper và session không lan vào UI. Module giữ query/workflow orchestration và chỉ dùng interface được phép.
6. **`shared/` không biết domain.** Không chuyển code vào đây chỉ vì muốn “dùng chung”; component shared nhận props/phát emits, còn orchestration nằm ở module.
7. **Composable chỉ là stateful Composition API logic.** Vue định nghĩa composable là hàm đóng gói và tái sử dụng stateful logic, với convention `useCamelCase`; helper thuần nên có folder/tên theo trách nhiệm ([Vue composables](https://vuejs.org/guide/reusability/composables), [Vue glossary](https://vuejs.org/glossary/#composable)).
8. **Một component mỗi file, PascalCase và tên nhiều từ.** Đây là convention chính thức được Vue khuyến nghị khi có build system ([component files](https://vuejs.org/style-guide/rules-strongly-recommended#component-files), [component casing](https://vuejs.org/guide/components/registration#component-name-casing), [multi-word names](https://vuejs.org/style-guide/rules-essential#use-multi-word-component-names)).
9. **Đặt unit/component test cạnh source.** Hạ tầng test dùng chung ở `src/testing/`, browser journeys ở `e2e/`. Vitest đặc biệt phù hợp với ứng dụng Vite ([Vue testing tooling](https://vuejs.org/guide/scaling-up/tooling#testing)).
10. **Phân biệt `src/assets` và `public`.** Asset được import để Vite transform/hash nằm trong `src/assets`; `public` dành cho file không được source import hoặc phải giữ nguyên tên ([Vite assets](https://vite.dev/guide/assets)).
11. **Env client phải typed và không chứa secret.** Vite chỉ expose `VITE_*`, giá trị được đọc như string; type nên augment qua `.d.ts` và parse tập trung tại config ([Vite env](https://vite.dev/guide/env-and-mode)).
12. **Nuxt UI không quyết định architecture.** Với standalone Vue, đây là UI library dùng qua Vite plugin; explicit imports hiện tại là lựa chọn hợp lệ ([Nuxt UI](https://ui.nuxt.com/docs/getting-started/)).

## Đánh đổi

| Lựa chọn | Lợi ích | Chi phí / rủi ro |
| --- | --- | --- |
| Domain-first, mỗi module một `lib/` | Ownership rõ; cùng quy tắc với Storefront; không phải phán đoán ngưỡng tách | Cần boundary/public API rõ; file của một workflow lớn (products) trải ra nhiều folder kỹ thuật |
| Một root `modules/` | Giảm cognitive load và rule kép | Migration tạo rename churn, phải làm theo slice |
| `integrations/backend` tập trung | DTO/transport không lan vào UI | Endpoint có thể nằm xa consumer |
| Test colocated | Dễ tìm và refactor cùng source | Cây source có nhiều file hơn |
| Explicit Nuxt UI imports | Dependency rõ và khớp config hiện tại | Nhiều import hơn auto-import |
| Strict public module entries | Giảm coupling giữa domain | Cần cập nhật ESLint allowlist khi API module đổi |

## Migration từ cây hiện tại

1. Không big-bang. Giữ alias `@features/*` và `@modules/*` trong giai đoạn chuyển tiếp.
2. Chuyển từng domain trọn vẹn: route, view, component, composable, query, schema, type và test; cập nhật router/import trong cùng slice.
3. Chuyển lại các module đã làm sang mẫu `lib/` (issue 16 của Ticket 06), rồi chuyển phần còn lại trong `features/`: `dashboard`, `orders`, `inventory`, `customers`, `settings`. Với route chưa có endpoint trong API Contract, chỉ chuyển view/component và giữ gating; không tạo `lib/queries/` hay endpoint.
4. Khi di chuyển, chuẩn hóa folder kebab-case, SFC PascalCase, composable `useCamelCase.ts`; không đổi tên hàng loạt ngoài slice.
5. Không kéo endpoint/generated/backend plumbing về module; tiếp tục giữ tại `integrations/backend`.
6. Sau slice cuối, chỉ xóa alias/rule `features` khi `rg "@features/" src` không còn consumer.
7. Mỗi slice chạy `npm run typecheck`, `npm run lint`, `npm test` và E2E liên quan. Vue khuyến nghị `vue-tsc` cho SFC type checking và Vitest cho Vite project ([Vue tooling](https://vuejs.org/guide/scaling-up/tooling)).

## Nguồn chính thức

- [Vue: Tooling](https://vuejs.org/guide/scaling-up/tooling)
- [Vue: Single-File Components](https://vuejs.org/guide/scaling-up/sfc)
- [Vue: Composables](https://vuejs.org/guide/reusability/composables)
- [Vue: Style Guide](https://vuejs.org/style-guide/)
- [Vite: Static Asset Handling](https://vite.dev/guide/assets)
- [Vite: Env Variables and Modes](https://vite.dev/guide/env-and-mode)
- [Nuxt UI: Getting Started](https://ui.nuxt.com/docs/getting-started/)
