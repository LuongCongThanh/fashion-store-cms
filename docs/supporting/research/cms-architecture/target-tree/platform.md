# Cây đích: phần ngoài modules/

> **Ảnh chụp research lịch sử (nhãn được rà soát 04/12/2026), không phải inventory hay policy hiện hành.** Cây và ví dụ `integrations/backend/` bên dưới ghi lại cấu trúc được giả định trước migration, không phải source hiện tại. ADR 0004 không quyết định các thư mục này; xem [ADR 0005](../../../../canonical/adr/0005-backend-code-in-owning-module.md), [kiến trúc CMS](../../../../canonical/architecture/README.md) và [conventions](../../../../canonical/conventions/README.md) để biết vị trí hiện hành. [Mục lục research](README.md).

```text
src/
├── app/
│   ├── config/
│   │   ├── env.config.spec.ts
│   │   ├── env.config.ts
│   │   └── ui.config.ts
│   ├── providers/
│   │   ├── errorHandling.spec.ts
│   │   ├── errorHandling.ts
│   │   ├── queryClient.ts
│   │   └── vueQuery.d.ts
│   ├── router/
│   │   ├── guards.spec.ts
│   │   ├── guards.ts
│   │   ├── routeMeta.d.ts
│   │   ├── router.ts
│   │   └── routes.ts
│   ├── views/
│   │   ├── cmsRouting.spec.ts
│   │   ├── ForbiddenView.vue
│   │   ├── layout.spec.ts
│   │   └── NotFoundView.vue
│   ├── runtime.spec.ts
│   └── runtime.ts
├── assets/
│   └── images/
│       └── Logo.svg
├── i18n/
│   ├── locales/
│   │   ├── en.json
│   │   └── vi.json
│   ├── i18n.spec.ts
│   └── i18n.ts
├── integrations/
│   └── backend/
│       ├── client/
│       │   ├── contractClient.spec.ts
│       │   ├── contractClient.ts
│       │   ├── httpClient.spec.ts
│       │   └── httpClient.ts
│       ├── endpoints/
│       │   ├── auth.api.spec.ts
│       │   ├── auth.api.ts
│       │   ├── catalogOptions.api.spec.ts
│       │   ├── categories.api.ts
│       │   ├── productOptions.api.ts
│       │   ├── products.api.spec.ts
│       │   ├── products.api.ts
│       │   ├── roles.api.ts
│       │   ├── salePrices.api.ts
│       │   ├── staff.api.ts
│       │   ├── staffRoles.api.spec.ts
│       │   ├── vouchers.api.spec.ts
│       │   └── vouchers.api.ts
│       ├── errors/
│       │   ├── apiError.ts
│       │   ├── errorCode.ts
│       │   ├── errorPolicy.spec.ts
│       │   └── errorPolicy.ts
│       ├── generated/
│       │   └── api.generated.ts
│       ├── mappers/
│       │   ├── auth.mapper.spec.ts
│       │   ├── auth.mapper.ts
│       │   ├── category.mapper.ts
│       │   ├── color.mapper.ts
│       │   ├── internalAccount.mapper.ts
│       │   ├── product.mapper.ts
│       │   ├── role.mapper.ts
│       │   ├── size.mapper.ts
│       │   └── voucher.mapper.ts
│       ├── session/
│       │   ├── session.spec.ts
│       │   ├── session.store.ts
│       │   └── session.ts
│       └── permission.ts
├── layouts/
│   ├── components/
│   │   ├── AppBreadcrumb.vue
│   │   ├── AppHeader.vue
│   │   ├── AppShell.vue
│   │   ├── AppSidebar.vue
│   │   ├── LanguageSwitcher.vue
│   │   ├── SidebarNav.vue
│   │   ├── ThemeSwitcher.vue
│   │   └── UserMenu.vue
│   ├── AuthLayout.vue
│   ├── DashboardLayout.vue
│   ├── navigation.spec.ts
│   └── navigation.ts
├── pwa/
│   ├── usePwa.spec.ts
│   └── usePwa.ts
├── shared/
│   ├── components/
│   │   ├── confirm/
│   │   │   ├── ConfirmDialog.vue
│   │   │   ├── useConfirm.spec.ts
│   │   │   └── useConfirm.ts
│   │   ├── feedback/
│   │   │   ├── EmptyState.vue
│   │   │   ├── ErrorState.spec.ts
│   │   │   ├── ErrorState.vue
│   │   │   ├── LoadingState.vue
│   │   │   ├── OfflineBanner.spec.ts
│   │   │   ├── OfflineBanner.vue
│   │   │   └── StatusBadge.vue
│   │   ├── form/
│   │   │   ├── FormActions.vue
│   │   │   └── FormSection.vue
│   │   ├── list/
│   │   │   ├── ActiveFilterTags.vue
│   │   │   ├── FilterBar.vue
│   │   │   ├── FilterDateRange.vue
│   │   │   ├── FilterSelect.vue
│   │   │   └── ListSearch.vue
│   │   ├── page/
│   │   │   ├── PageContainer.vue
│   │   │   ├── PageHeader.vue
│   │   │   └── PageTabs.vue
│   │   └── table/
│   │       ├── DataTable.vue
│   │       ├── DataTablePagination.spec.ts
│   │       ├── DataTablePagination.vue
│   │       ├── DataTableToolbar.vue
│   │       ├── RowActions.vue
│   │       ├── sortHeader.ts
│   │       ├── TableFoundationView.spec.ts
│   │       └── TableLink.vue
│   ├── composables/
│   │   ├── useHydrateForm.ts
│   │   ├── useListState.spec.ts
│   │   ├── useListState.ts
│   │   ├── useNotify.spec.ts
│   │   ├── useNotify.ts
│   │   ├── useTheme.ts
│   │   └── useUnsavedGuard.ts
│   ├── form/
│   │   └── applyApiErrorToForm.ts
│   ├── formatting/
│   │   ├── dateTimeLocal.ts
│   │   ├── format.spec.ts
│   │   └── format.ts
│   └── types/
│       └── pagination.types.ts
├── styles/
│   └── main.css
├── testing/
│   ├── factories/
│   │   ├── category.factory.ts
│   │   └── user.factory.ts
│   ├── intl.ts
│   ├── numberField.ts
│   ├── pwaRegisterStub.ts
│   ├── render.ts
│   ├── renderFeature.ts
│   ├── select.ts
│   └── setup.ts
├── App.vue
├── env.d.ts
└── main.ts
```
