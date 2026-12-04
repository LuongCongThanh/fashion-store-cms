# Cây đích: phần ngoài modules/

> Các thư mục này giữ nguyên vị trí và tên file; ADR 0004 không áp cho chúng. Chỉ nội dung một số file đổi theo migration: `app/router/routes.ts` import route từ `@modules/`, `eslint.config.ts` (ngoài `src/`) đổi allowlist. [Mục lục](README.md).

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
