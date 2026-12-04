# Cây đích: 7 module đã chuyển

> Phần của [issue 16](../../../plan/tasks/done/06-cms-architecture-design/issues/16-module-lib-layout.md); `products` ở [file riêng](modules-products.md). [Mục lục](README.md).

Cách đọc:

- File trong `lib/` đều chuyển từ thư mục cùng tên ở gốc module; chỉ ghi `← <đường dẫn cũ>` khi tên file hoặc nhánh khác (workflow cũ, đổi tên, `api/`); view trong `views/` lên gốc module. Đường dẫn cũ tính từ gốc module.
- `lib/components/common/`: component mà từ 2 màn hình trở lên dùng được tới, kể cả gián tiếp, tính theo import thật.
- `(public)`: có trong allowlist `MODULE_PUBLIC` của [`eslint.config.ts`](../../../../../eslint.config.ts), đường dẫn mới trong `lib/`.
- Spec (`*.spec.ts`) đi cùng file nó kiểm.

```text
src/modules/
├── accounts/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── InternalAccountForm.vue
│   │   │   ├── InternalAccountRoles.vue
│   │   │   └── InternalAccountTable.vue
│   │   ├── composables/
│   │   │   ├── useInternalAccountCreate.ts
│   │   │   └── useInternalAccountEditor.ts
│   │   ├── queries/
│   │   │   └── useInternalAccountsQuery.ts  ← queries/useInternalAccounts.ts
│   │   └── schemas/
│   │       └── internalAccount.schema.ts
│   ├── accounts.routes.ts  ← internalAccounts.routes.ts
│   ├── InternalAccountCreateView.vue
│   ├── InternalAccountEditView.spec.ts
│   ├── InternalAccountEditView.vue
│   ├── InternalAccountListView.spec.ts
│   └── InternalAccountListView.vue
├── auth/
│   ├── lib/
│   │   ├── components/
│   │   │   └── LoginForm.vue
│   │   ├── composables/
│   │   │   ├── useAuth.spec.ts
│   │   │   └── useAuth.ts  (public)
│   │   ├── queries/
│   │   │   └── useAuthMutations.ts
│   │   ├── schemas/
│   │   │   ├── login.schema.spec.ts
│   │   │   └── login.schema.ts
│   │   ├── stores/
│   │   │   └── auth.store.ts
│   │   ├── types/
│   │   │   └── permission.types.ts  (public)
│   │   ├── safeRedirect.spec.ts
│   │   └── safeRedirect.ts
│   ├── auth.routes.ts
│   ├── ForgotPasswordView.spec.ts
│   ├── ForgotPasswordView.vue
│   ├── LoginView.spec.ts
│   ├── LoginView.vue
│   ├── ResetPasswordView.spec.ts
│   └── ResetPasswordView.vue
├── categories/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   └── CategoryForm.vue
│   │   │   ├── CategoryTree.vue
│   │   │   └── CategoryTreeToolbar.vue
│   │   ├── composables/
│   │   │   └── useCategoryEditor.ts
│   │   ├── queries/
│   │   │   ├── categoryKeys.ts
│   │   │   ├── useCategoriesQuery.ts  (public)
│   │   │   └── useCategoryMutations.ts
│   │   └── schemas/
│   │       ├── category.schema.ts
│   │       └── categoryTree.ts
│   ├── categories.routes.ts
│   ├── CategoryCreateView.vue
│   ├── CategoryEditView.spec.ts
│   ├── CategoryEditView.vue
│   ├── CategoryListView.spec.ts
│   └── CategoryListView.vue
├── colors/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── ColorForm.vue
│   │   │   └── ColorTable.vue
│   │   ├── composables/
│   │   │   └── useColorEditor.ts
│   │   ├── queries/
│   │   │   ├── useColorMutations.ts  ← queries/useSaveColorMutation.ts
│   │   │   └── useColorsQuery.ts  (public)
│   │   └── schemas/
│   │       └── color.schema.ts
│   ├── ColorEditView.spec.ts
│   ├── ColorEditView.vue
│   ├── ColorListView.vue
│   └── colors.routes.ts
├── roles/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── PermissionMatrix.vue
│   │   │   │   └── RoleForm.vue
│   │   │   └── RoleTable.vue
│   │   ├── composables/
│   │   │   └── useRoleEditor.ts
│   │   ├── queries/
│   │   │   ├── useRoleMutations.ts
│   │   │   └── useRolesQuery.ts  (public)
│   │   └── schemas/
│   │       └── role.schema.ts
│   ├── RoleCreateView.spec.ts
│   ├── RoleCreateView.vue
│   ├── RoleEditView.spec.ts
│   ├── RoleEditView.vue
│   ├── RoleListView.spec.ts
│   ├── RoleListView.vue
│   └── roles.routes.ts
├── sizes/
│   ├── lib/
│   │   ├── components/
│   │   │   ├── SizeForm.vue
│   │   │   └── SizeTable.vue
│   │   ├── composables/
│   │   │   └── useSizeEditor.ts
│   │   ├── queries/
│   │   │   ├── useSizeMutations.ts  ← queries/useSaveSizeMutation.ts
│   │   │   └── useSizesQuery.ts  (public)
│   │   └── schemas/
│   │       └── size.schema.ts
│   ├── SizeEditView.spec.ts
│   ├── SizeEditView.vue
│   ├── SizeListView.vue
│   └── sizes.routes.ts
└── vouchers/
    ├── lib/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── VoucherForm.vue
    │   │   │   └── VoucherStatusBadge.vue
    │   │   ├── VoucherFilters.vue
    │   │   └── VoucherTable.vue
    │   ├── composables/
    │   │   └── useVoucherEditor.ts
    │   ├── queries/
    │   │   └── useVouchersQuery.ts  ← queries/useVouchers.ts
    │   └── schemas/
    │       └── voucher.schema.ts
    ├── VoucherCreateView.vue
    ├── VoucherEditView.spec.ts
    ├── VoucherEditView.vue
    ├── VoucherListView.vue
    └── vouchers.routes.ts
```
