# Cây thư mục Vue CMS

> Chuyển từ bản HTML ngày 03/12/2026. Cột "Đề xuất" bên dưới (thư mục con theo màn hình như `order-list/`, `customer-list/`) đã được thay bằng [ADR 0004](../../adr/0004-module-lib-layout.md): mỗi module một `lib/`, view và route ở gốc module. Đọc tài liệu này như ảnh chụp hiện trạng, không phải cây đích.

03/12/2026 · Hiện trạng từ Git, cây đích theo ADR 0001–0003 và đề xuất gom file theo màn hình.

## Toàn repository

Mở từng nhánh để xem toàn bộ thư mục và file do Git theo dõi hoặc chưa được theo dõi nhưng thuộc phạm vi Git.

### .agents/

```text
└── .agents/
    └── skills/
        ├── api-security-review/
        │   └── SKILL.md
        ├── feature/
        │   └── SKILL.md
        ├── playwright-best-practices/
        │   ├── advanced/
        │   │   ├── authentication-flows.md
        │   │   ├── authentication.md
        │   │   ├── clock-mocking.md
        │   │   ├── mobile-testing.md
        │   │   ├── multi-context.md
        │   │   ├── multi-user.md
        │   │   ├── network-advanced.md
        │   │   └── third-party.md
        │   ├── architecture/
        │   │   ├── pom-vs-fixtures.md
        │   │   ├── test-architecture.md
        │   │   └── when-to-mock.md
        │   ├── browser-apis/
        │   │   ├── browser-apis.md
        │   │   ├── iframes.md
        │   │   ├── service-workers.md
        │   │   └── websockets.md
        │   ├── core/
        │   │   ├── annotations.md
        │   │   ├── assertions-waiting.md
        │   │   ├── configuration.md
        │   │   ├── fixtures-hooks.md
        │   │   ├── global-setup.md
        │   │   ├── locators.md
        │   │   ├── page-object-model.md
        │   │   ├── projects-dependencies.md
        │   │   ├── test-data.md
        │   │   ├── test-suite-structure.md
        │   │   └── test-tags.md
        │   ├── debugging/
        │   │   ├── console-errors.md
        │   │   ├── debugging.md
        │   │   ├── error-testing.md
        │   │   └── flaky-tests.md
        │   ├── frameworks/
        │   │   ├── angular.md
        │   │   ├── nextjs.md
        │   │   ├── react.md
        │   │   └── vue.md
        │   ├── infrastructure-ci-cd/
        │   │   ├── ci-cd.md
        │   │   ├── docker.md
        │   │   ├── github-actions.md
        │   │   ├── gitlab.md
        │   │   ├── other-providers.md
        │   │   ├── parallel-sharding.md
        │   │   ├── performance.md
        │   │   ├── reporting.md
        │   │   └── test-coverage.md
        │   ├── testing-patterns/
        │   │   ├── accessibility.md
        │   │   ├── api-testing.md
        │   │   ├── browser-extensions.md
        │   │   ├── canvas-webgl.md
        │   │   ├── component-testing.md
        │   │   ├── drag-drop.md
        │   │   ├── electron.md
        │   │   ├── file-operations.md
        │   │   ├── file-upload-download.md
        │   │   ├── forms-validation.md
        │   │   ├── graphql-testing.md
        │   │   ├── i18n.md
        │   │   ├── performance-testing.md
        │   │   ├── security-testing.md
        │   │   └── visual-regression.md
        │   └── SKILL.md
        ├── ship-pr/
        │   ├── agents/
        │   │   └── openai.yaml
        │   └── SKILL.md
        ├── vitest/
        │   └── SKILL.md
        ├── vue-best-practices/
        │   ├── references/
        │   │   ├── animation-class-based-technique.md
        │   │   ├── animation-state-driven-technique.md
        │   │   ├── component-async.md
        │   │   ├── component-data-flow.md
        │   │   ├── component-fallthrough-attrs.md
        │   │   ├── component-keep-alive.md
        │   │   ├── component-slots.md
        │   │   ├── component-suspense.md
        │   │   ├── component-teleport.md
        │   │   ├── component-transition-group.md
        │   │   ├── component-transition.md
        │   │   ├── composables.md
        │   │   ├── directives.md
        │   │   ├── perf-avoid-component-abstraction-in-lists.md
        │   │   ├── perf-v-once-v-memo-directives.md
        │   │   ├── perf-virtualize-large-lists.md
        │   │   ├── plugins.md
        │   │   ├── reactivity.md
        │   │   ├── render-functions.md
        │   │   ├── sfc.md
        │   │   ├── state-management.md
        │   │   └── updated-hook-performance.md
        │   └── SKILL.md
        └── vue-testing-best-practices/
            ├── reference/
            │   ├── async-component-testing.md
            │   ├── teleport-testing-complexity.md
            │   ├── testing-async-await-flushpromises.md
            │   ├── testing-browser-vs-node-runners.md
            │   ├── testing-component-blackbox-approach.md
            │   ├── testing-composables-helper-wrapper.md
            │   ├── testing-e2e-playwright-recommended.md
            │   ├── testing-no-snapshot-only.md
            │   ├── testing-pinia-store-setup.md
            │   ├── testing-suspense-async-components.md
            │   └── testing-vitest-recommended-for-vue.md
            └── SKILL.md
```

### .claude/

```text
└── .claude/
    └── skills/
        ├── api-security-review/
        │   └── SKILL.md
        ├── feature/
        │   └── SKILL.md
        ├── vitest/
        │   └── SKILL.md
        ├── playwright-best-practices
        ├── ship-pr
        ├── vue-best-practices
        └── vue-testing-best-practices
```

### .github/

```text
└── .github/
    ├── ISSUE_TEMPLATE/
    │   ├── bug_report.yml
    │   ├── config.yml
    │   └── feature_request.yml
    ├── skills/
    │   ├── api-security-review/
    │   │   └── SKILL.md
    │   ├── feature/
    │   │   └── SKILL.md
    │   ├── ship-pr/
    │   │   ├── agents/
    │   │   │   └── openai.yaml
    │   │   └── SKILL.md
    │   ├── vitest/
    │   │   └── SKILL.md
    │   ├── playwright-best-practices
    │   ├── vue-best-practices
    │   └── vue-testing-best-practices
    ├── workflows/
    │   ├── ci.yml
    │   ├── contract-bump.yml
    │   ├── pr-body.yml
    │   ├── pr-metadata.yml
    │   └── pr-title.yml
    ├── CODEOWNERS
    ├── copilot-instructions.md
    ├── dependabot.yml
    └── pull_request_template.md
```

### .husky/

```text
└── .husky/
    ├── commit-msg
    ├── pre-commit
    └── pre-push
```

### .vscode/

```text
└── .vscode/
    ├── extensions.json
    └── settings.json
```

### docs/

```text
└── docs/
    ├── adr/
    │   ├── 0001-domain-workflows-and-vue-naming.md
    │   ├── 0002-state-runtime-and-session.md
    │   └── 0003-backend-api-boundary.md
    ├── agents/
    │   ├── docs-structure.md
    │   ├── domain.md
    │   ├── git-flow.md
    │   ├── issue-tracker.md
    │   ├── ticket-flow.md
    │   └── workspace.md
    ├── architecture/
    │   ├── app-capabilities.md
    │   ├── data-flow.md
    │   ├── http-session.md
    │   ├── navigation.md
    │   ├── pwa.md
    │   └── README.md
    ├── archive/
    │   ├── architecture-research/
    │   │   ├── delivery.md
    │   │   ├── evidence.md
    │   │   ├── README.md
    │   │   └── structure-and-state.md
    │   ├── auth-integration/
    │   │   ├── decisions.md
    │   │   ├── README.md
    │   │   ├── report.md
    │   │   └── spec.md
    │   ├── cms-initial-build/
    │   │   ├── catalog/
    │   │   │   ├── catalog-01.md
    │   │   │   ├── catalog-02.md
    │   │   │   ├── catalog-03.md
    │   │   │   └── README.md
    │   │   ├── foundation/
    │   │   │   ├── 01-init-project.md
    │   │   │   ├── 02-lint-format-hooks.md
    │   │   │   ├── 03-github-ci.md
    │   │   │   ├── 04-test-env-foundation.md
    │   │   │   ├── 05-session-http-runtime.md
    │   │   │   ├── 06-errors-toast-dialog.md
    │   │   │   ├── 07-css-design-system.md
    │   │   │   ├── 08-i18n.md
    │   │   │   ├── 09-auth-skeleton.md
    │   │   │   ├── 10-e2e-coverage.md
    │   │   │   ├── 11-pwa-noindex.md
    │   │   │   ├── 12-navigation-devtools.md
    │   │   │   ├── 13-gen-api-types.md
    │   │   │   └── 14-reconcile-finalize.md
    │   │   ├── metrics/
    │   │   │   ├── foundation.md
    │   │   │   ├── screens.md
    │   │   │   ├── token-metrics.json
    │   │   │   └── validation-metrics.json
    │   │   ├── reference/
    │   │   │   ├── aliases.md
    │   │   │   ├── app-capabilities.md
    │   │   │   ├── data-flow.md
    │   │   │   ├── decision-rationale.md
    │   │   │   ├── decisions.md
    │   │   │   ├── delivery-app.md
    │   │   │   ├── delivery-foundation.md
    │   │   │   ├── dependencies.md
    │   │   │   ├── design-tokens-02.md
    │   │   │   ├── design-tokens.md
    │   │   │   ├── errors-02.md
    │   │   │   ├── errors.md
    │   │   │   ├── features-02.md
    │   │   │   ├── features-03.md
    │   │   │   ├── features.md
    │   │   │   ├── feedback.md
    │   │   │   ├── git.md
    │   │   │   ├── http-session-02.md
    │   │   │   ├── http-session.md
    │   │   │   ├── lint-02.md
    │   │   │   ├── lint.md
    │   │   │   ├── localization.md
    │   │   │   ├── naming.md
    │   │   │   ├── project-tree-02.md
    │   │   │   ├── project-tree.md
    │   │   │   ├── pwa.md
    │   │   │   ├── styling.md
    │   │   │   ├── templates.md
    │   │   │   ├── testing.md
    │   │   │   └── tooling.md
    │   │   ├── screens/
    │   │   │   ├── 01-layout-completion.md
    │   │   │   ├── 02-dashboard.md
    │   │   │   ├── 03-list-table-foundation.md
    │   │   │   ├── 04-form-media-foundation.md
    │   │   │   ├── 05-products-list.md
    │   │   │   ├── 06-categories.md
    │   │   │   ├── 07-products-form-detail.md
    │   │   │   ├── 08-orders.md
    │   │   │   ├── 09-customers.md
    │   │   │   ├── 10-inventory.md
    │   │   │   ├── 11-promotions.md
    │   │   │   ├── 12-users-roles.md
    │   │   │   ├── 13-settings.md
    │   │   │   └── 14-reconcile-finalize.md
    │   │   ├── api-contracts.md
    │   │   ├── foundation.md
    │   │   ├── pull-requests.md
    │   │   ├── README.md
    │   │   ├── review.md
    │   │   └── screens.md
    │   ├── initiatives/
    │   │   ├── api-restructure/
    │   │   │   ├── decisions.md
    │   │   │   ├── delivery.md
    │   │   │   ├── feature-disposition.md
    │   │   │   └── map.md
    │   │   └── cms-docs-cleanup/
    │   │       ├── issues/
    │   │       │   ├── 01-reconcile-docs.md
    │   │       │   ├── 02-topic-documentation.md
    │   │       │   ├── 03-prune-and-tree.md
    │   │       │   └── 04-unify-initial-build.md
    │   │       ├── archive-unification.md
    │   │       ├── audit.md
    │   │       ├── map.md
    │   │       ├── normalization.md
    │   │       └── tree-pruning.md
    │   └── README.md
    ├── conventions/
    │   ├── api-errors.md
    │   ├── documentation.md
    │   ├── feature-structure.md
    │   ├── localization.md
    │   ├── module-boundaries.md
    │   ├── naming.md
    │   ├── project-structure.md
    │   ├── README.md
    │   ├── tooling.md
    │   └── ui-components.md
    ├── plan/
    │   ├── initiatives/
    │   │   └── category-end-to-end/
    │   │       ├── issues/
    │   │       │   ├── 01-taxonomy-scope.md
    │   │       │   ├── 02-store-content-scope.md
    │   │       │   ├── 03-slug-lifecycle.md
    │   │       │   ├── 04-visibility-product-contract.md
    │   │       │   ├── 05-cms-management.md
    │   │       │   ├── 06-handoff-acceptance.md
    │   │       │   └── 07-translation-lifecycle.md
    │   │       └── map.md
    │   ├── tasks/
    │   │   ├── done/
    │   │   │   ├── 02-login-page/
    │   │   │   │   ├── issues/
    │   │   │   │   │   ├── 01-session-remember-me.md
    │   │   │   │   │   ├── 02-mock-auth.md
    │   │   │   │   │   ├── 03-login-view.md
    │   │   │   │   │   ├── 04-forgot-password-view.md
    │   │   │   │   │   └── 05-guest-guard-docs.md
    │   │   │   │   └── spec.md
    │   │   │   ├── 03-ui-audit-fixes/
    │   │   │   │   ├── issues/
    │   │   │   │   │   ├── 01-contrast-and-states.md
    │   │   │   │   │   ├── 02-gallery-and-product-detail.md
    │   │   │   │   │   └── 03-type-scale.md
    │   │   │   │   ├── audit.md
    │   │   │   │   └── spec.md
    │   │   │   └── 08-phase-0-foundation/
    │   │   │       ├── issues/
    │   │   │       │   ├── 01-contract-pin-latest.md
    │   │   │       │   ├── 02-no-contract-call-sites.md
    │   │   │       │   ├── 03-node-24.md
    │   │   │       │   ├── 04-test-timeouts.md
    │   │   │       │   └── 05-local-ui-check-guide.md
    │   │   │       └── spec.md
    │   │   ├── todo/
    │   │   │   ├── 01-ui-ux-hardening/
    │   │   │   │   ├── issues/
    │   │   │   │   │   ├── 01-reconcile-inventory-baseline.md
    │   │   │   │   │   ├── 02-shared-formatters.md
    │   │   │   │   │   ├── 03-mobile-nav-header.md
    │   │   │   │   │   ├── 04-nuxt-ui-controls.md
    │   │   │   │   │   ├── 05-shared-table-pattern.md
    │   │   │   │   │   ├── 06-shared-states-tokens.md
    │   │   │   │   │   ├── 07-product-list-reference.md
    │   │   │   │   │   ├── 08-list-rollout.md
    │   │   │   │   │   ├── 09-order-detail-reference.md
    │   │   │   │   │   ├── 10-product-editor-reference.md
    │   │   │   │   │   ├── 11-tree-matrix.md
    │   │   │   │   │   ├── 12-dashboard-reference.md
    │   │   │   │   │   ├── 13-quality-gates.md
    │   │   │   │   │   ├── 14-motion-policy.md
    │   │   │   │   │   ├── 15-command-palette.md
    │   │   │   │   │   └── 16-form-controls.md
    │   │   │   │   ├── audit-break-ui.md
    │   │   │   │   ├── audit-hallmark.md
    │   │   │   │   ├── audit-taste.md
    │   │   │   │   ├── baseline.md
    │   │   │   │   ├── design-skills.md
    │   │   │   │   ├── guide.md
    │   │   │   │   ├── inventory.md
    │   │   │   │   ├── mockup-decision.md
    │   │   │   │   └── spec.md
    │   │   │   ├── 05-three-repo-restructure/
    │   │   │   │   └── issues/
    │   │   │   │       ├── 01-remove-store-scope.md
    │   │   │   │       ├── 02-remove-prototypes.md
    │   │   │   │       ├── 03-move-generated-api.md
    │   │   │   │       ├── 04-dissolve-media.md
    │   │   │   │       ├── 05-dashboard-and-menu.md
    │   │   │   │       ├── 06-vouchers.md
    │   │   │   │       └── 07-tier1-contract-needs.md
    │   │   │   ├── 06-cms-architecture-design/
    │   │   │   │   ├── issues/
    │   │   │   │   │   ├── 01-inventory-baseline.md
    │   │   │   │   │   ├── 02-naming-boundaries.md
    │   │   │   │   │   ├── 03-backend-foundation.md
    │   │   │   │   │   ├── 04-shared-i18n-testing.md
    │   │   │   │   │   ├── 04a-testing.md
    │   │   │   │   │   ├── 04b-i18n.md
    │   │   │   │   │   ├── 04c-shared.md
    │   │   │   │   │   ├── 04d-styles-pwa.md
    │   │   │   │   │   ├── 05-runtime-layout-auth.md
    │   │   │   │   │   ├── 05a-runtime-providers.md
    │   │   │   │   │   ├── 05b-session.md
    │   │   │   │   │   ├── 05c-auth-module.md
    │   │   │   │   │   ├── 05d-layouts-router.md
    │   │   │   │   │   ├── 06-typed-endpoint-proof.md
    │   │   │   │   │   ├── 07-products-pilot.md
    │   │   │   │   │   ├── 08-categories-options.md
    │   │   │   │   │   ├── 09-accounts-roles.md
    │   │   │   │   │   ├── 10-vouchers.md
    │   │   │   │   │   ├── 11-orders.md
    │   │   │   │   │   ├── 12-inventory.md
    │   │   │   │   │   ├── 13-customers.md
    │   │   │   │   │   ├── 14-settings-dashboard.md
    │   │   │   │   │   └── 15-final-reconcile.md
    │   │   │   │   ├── api-contract-checklist.md
    │   │   │   │   ├── guide.md
    │   │   │   │   ├── inventory.md
    │   │   │   │   ├── map.md
    │   │   │   │   └── spec.md
    │   │   │   └── 07-mvp-api-integration/
    │   │   │       ├── issues/
    │   │   │       │   ├── 01-catalog-acceptance.md
    │   │   │       │   ├── 02-identity-session.md
    │   │   │       │   ├── 03-cod-orders.md
    │   │   │       │   ├── 04-inventory.md
    │   │   │       │   └── 05-voucher-acceptance.md
    │   │   │       └── spec.md
    │   │   └── wontfix/
    │   │       └── 04-openapi-typed-paths/
    │   │           └── spec.md
    │   └── README.md
    ├── research/
    │   └── cms-architecture/
    │       ├── boundaries.md
    │       ├── README.md
    │       ├── runtime-and-delivery.md
    │       ├── structure.md
    │       └── vue-vite-directory-best-practices.md
    ├── testing/
    │   ├── local-ui-check.md
    │   ├── runtime.md
    │   ├── strategy.md
    │   └── traceability.md
    └── README.md
```

### e2e/

```text
└── e2e/
    ├── MockApi.ts
    ├── Smoke.spec.ts
    └── UiAudit.spec.ts
```

### public/

```text
└── public/
    ├── favicon.svg
    └── robots.txt
```

### scripts/

```text
└── scripts/
    ├── check-pr-body.sh
    ├── CheckDocs.ts
    ├── contract-bump.sh
    ├── GenApi.ts
    ├── git-policy.mjs
    └── git-policy.test.mjs
```

### src/

```text
└── src/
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
    ├── features/
    │   ├── customers/
    │   │   ├── api/
    │   │   │   └── Customers.api.ts
    │   │   ├── components/
    │   │   │   ├── CustomerActivity.vue
    │   │   │   ├── CustomerAddressList.vue
    │   │   │   ├── CustomerFilters.vue
    │   │   │   ├── CustomerOrderTable.vue
    │   │   │   ├── CustomerProfile.vue
    │   │   │   └── CustomerTable.vue
    │   │   ├── schemas/
    │   │   │   └── CustomerList.schema.ts
    │   │   ├── types/
    │   │   │   └── Customer.types.ts
    │   │   ├── views/
    │   │   │   ├── CustomerDetailView.spec.ts
    │   │   │   ├── CustomerDetailView.vue
    │   │   │   ├── CustomerListView.spec.ts
    │   │   │   └── CustomerListView.vue
    │   │   └── Customers.routes.ts
    │   ├── dashboard/
    │   │   ├── api/
    │   │   │   └── Dashboard.api.ts
    │   │   ├── components/
    │   │   │   ├── DashboardList.vue
    │   │   │   ├── OrderChart.vue
    │   │   │   ├── RevenueChart.vue
    │   │   │   ├── StatCard.spec.ts
    │   │   │   └── StatCard.vue
    │   │   ├── types/
    │   │   │   └── Dashboard.types.ts
    │   │   ├── views/
    │   │   │   ├── DashboardView.spec.ts
    │   │   │   └── DashboardView.vue
    │   │   └── Dashboard.routes.ts
    │   ├── inventory/
    │   │   ├── api/
    │   │   │   └── Inventory.api.ts
    │   │   ├── components/
    │   │   │   ├── InventoryFilters.vue
    │   │   │   ├── InventoryMovementFilters.vue
    │   │   │   ├── InventoryMovementTable.vue
    │   │   │   ├── InventoryTable.vue
    │   │   │   ├── StockAdjustDialog.vue
    │   │   │   └── StockStatusBadge.vue
    │   │   ├── schemas/
    │   │   │   └── Inventory.schema.ts
    │   │   ├── types/
    │   │   │   └── Inventory.types.ts
    │   │   ├── views/
    │   │   │   ├── InventoryListView.spec.ts
    │   │   │   ├── InventoryListView.vue
    │   │   │   ├── InventoryMovementListView.spec.ts
    │   │   │   └── InventoryMovementListView.vue
    │   │   └── Inventory.routes.ts
    │   ├── orders/
    │   │   ├── api/
    │   │   │   └── Orders.api.ts
    │   │   ├── components/
    │   │   │   ├── OrderCustomerInfo.vue
    │   │   │   ├── OrderFilters.vue
    │   │   │   ├── OrderItems.vue
    │   │   │   ├── OrderPaymentInfo.vue
    │   │   │   ├── OrderShippingInfo.vue
    │   │   │   ├── OrderStatusBadge.vue
    │   │   │   ├── OrderSummary.vue
    │   │   │   ├── OrderTable.vue
    │   │   │   ├── OrderTimeline.vue
    │   │   │   └── PaymentStatusBadge.vue
    │   │   ├── schemas/
    │   │   │   └── OrderList.schema.ts
    │   │   ├── types/
    │   │   │   └── Order.types.ts
    │   │   ├── views/
    │   │   │   ├── OrderDetailView.spec.ts
    │   │   │   ├── OrderDetailView.vue
    │   │   │   ├── OrderListView.spec.ts
    │   │   │   └── OrderListView.vue
    │   │   ├── Orders.routes.ts
    │   │   └── UseOrders.ts
    │   └── settings/
    │       ├── api/
    │       │   └── Settings.api.ts
    │       ├── components/
    │       │   └── StoreSettingsForm.vue
    │       ├── composables/
    │       │   └── UseStoreSettingsEditor.ts
    │       ├── schemas/
    │       │   └── Settings.schema.ts
    │       ├── views/
    │       │   ├── StoreSettingsView.spec.ts
    │       │   └── StoreSettingsView.vue
    │       └── Settings.routes.ts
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
    ├── modules/
    │   ├── accounts/
    │   │   ├── components/
    │   │   │   ├── InternalAccountForm.vue
    │   │   │   ├── InternalAccountRoles.vue
    │   │   │   └── InternalAccountTable.vue
    │   │   ├── composables/
    │   │   │   ├── useInternalAccountCreate.ts
    │   │   │   └── useInternalAccountEditor.ts
    │   │   ├── queries/
    │   │   │   └── useInternalAccounts.ts
    │   │   ├── schemas/
    │   │   │   └── internalAccount.schema.ts
    │   │   ├── InternalAccountCreateView.vue
    │   │   ├── InternalAccountEditView.spec.ts
    │   │   ├── InternalAccountEditView.vue
    │   │   ├── InternalAccountListView.spec.ts
    │   │   ├── InternalAccountListView.vue
    │   │   └── internalAccounts.routes.ts
    │   ├── auth/
    │   │   ├── components/
    │   │   │   └── LoginForm.vue
    │   │   ├── composables/
    │   │   │   ├── useAuth.spec.ts
    │   │   │   └── useAuth.ts
    │   │   ├── queries/
    │   │   │   └── useAuthMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── login.schema.spec.ts
    │   │   │   └── login.schema.ts
    │   │   ├── stores/
    │   │   │   └── auth.store.ts
    │   │   ├── types/
    │   │   │   └── permission.types.ts
    │   │   ├── auth.routes.ts
    │   │   ├── ForgotPasswordView.spec.ts
    │   │   ├── ForgotPasswordView.vue
    │   │   ├── LoginView.spec.ts
    │   │   ├── LoginView.vue
    │   │   ├── ResetPasswordView.spec.ts
    │   │   ├── ResetPasswordView.vue
    │   │   ├── safeRedirect.spec.ts
    │   │   └── safeRedirect.ts
    │   ├── categories/
    │   │   ├── components/
    │   │   │   ├── CategoryForm.vue
    │   │   │   ├── CategoryTree.vue
    │   │   │   └── CategoryTreeToolbar.vue
    │   │   ├── composables/
    │   │   │   └── useCategoryEditor.ts
    │   │   ├── queries/
    │   │   │   ├── categoryKeys.ts
    │   │   │   ├── useCategoriesQuery.ts
    │   │   │   └── useCategoryMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── category.schema.ts
    │   │   │   └── categoryTree.ts
    │   │   ├── categories.routes.ts
    │   │   ├── CategoryCreateView.vue
    │   │   ├── CategoryEditView.spec.ts
    │   │   ├── CategoryEditView.vue
    │   │   ├── CategoryListView.spec.ts
    │   │   └── CategoryListView.vue
    │   ├── colors/
    │   │   ├── components/
    │   │   │   ├── ColorForm.vue
    │   │   │   └── ColorTable.vue
    │   │   ├── composables/
    │   │   │   └── useColorEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useColorsQuery.ts
    │   │   │   └── useSaveColorMutation.ts
    │   │   ├── schemas/
    │   │   │   └── color.schema.ts
    │   │   ├── ColorEditView.spec.ts
    │   │   ├── ColorEditView.vue
    │   │   ├── ColorListView.vue
    │   │   └── colors.routes.ts
    │   ├── products/
    │   │   ├── components/
    │   │   │   └── ProductStatusBadge.vue
    │   │   ├── images/
    │   │   │   ├── components/
    │   │   │   │   ├── ImageUploader.vue
    │   │   │   │   └── ProductImages.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductImages.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductImageMutations.ts
    │   │   │   └── services/
    │   │   │       └── storageUpload.service.ts
    │   │   ├── product-editor/
    │   │   │   ├── components/
    │   │   │   │   └── ProductInfoForm.vue
    │   │   │   ├── composables/
    │   │   │   │   ├── useProductCreate.ts
    │   │   │   │   └── useProductEditor.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductMutations.ts
    │   │   │   └── ProductCreateView.vue
    │   │   ├── product-list/
    │   │   │   ├── components/
    │   │   │   │   ├── ProductFilters.vue
    │   │   │   │   └── ProductTable.vue
    │   │   │   ├── queries/
    │   │   │   │   └── useProductsQuery.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── productList.schema.ts
    │   │   │   ├── ProductListView.spec.ts
    │   │   │   └── ProductListView.vue
    │   │   ├── queries/
    │   │   │   ├── productKeys.ts
    │   │   │   └── useProductQuery.ts
    │   │   ├── sale-prices/
    │   │   │   ├── components/
    │   │   │   │   └── ProductSalePrices.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductSalePrices.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useSalePrices.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── salePrice.schema.ts
    │   │   │   └── types/
    │   │   │       └── salePriceView.types.ts
    │   │   ├── schemas/
    │   │   │   └── product.schema.ts
    │   │   ├── types/
    │   │   │   └── product.types.ts
    │   │   ├── variants/
    │   │   │   ├── components/
    │   │   │   │   └── ProductVariants.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductVariants.ts
    │   │   │   └── queries/
    │   │   │       └── useVariantMutations.ts
    │   │   ├── ProductEditView.spec.ts
    │   │   ├── ProductEditView.vue
    │   │   └── products.routes.ts
    │   ├── roles/
    │   │   ├── components/
    │   │   │   ├── PermissionMatrix.vue
    │   │   │   ├── RoleForm.vue
    │   │   │   └── RoleTable.vue
    │   │   ├── composables/
    │   │   │   └── useRoleEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useRoleMutations.ts
    │   │   │   └── useRolesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── role.schema.ts
    │   │   ├── RoleCreateView.spec.ts
    │   │   ├── RoleCreateView.vue
    │   │   ├── RoleEditView.spec.ts
    │   │   ├── RoleEditView.vue
    │   │   ├── RoleListView.spec.ts
    │   │   ├── RoleListView.vue
    │   │   └── roles.routes.ts
    │   ├── sizes/
    │   │   ├── components/
    │   │   │   ├── SizeForm.vue
    │   │   │   └── SizeTable.vue
    │   │   ├── composables/
    │   │   │   └── useSizeEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useSaveSizeMutation.ts
    │   │   │   └── useSizesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── size.schema.ts
    │   │   ├── SizeEditView.spec.ts
    │   │   ├── SizeEditView.vue
    │   │   ├── SizeListView.vue
    │   │   └── sizes.routes.ts
    │   └── vouchers/
    │       ├── components/
    │       │   ├── VoucherFilters.vue
    │       │   ├── VoucherForm.vue
    │       │   ├── VoucherStatusBadge.vue
    │       │   └── VoucherTable.vue
    │       ├── composables/
    │       │   └── useVoucherEditor.ts
    │       ├── queries/
    │       │   └── useVouchers.ts
    │       ├── schemas/
    │       │   └── voucher.schema.ts
    │       ├── VoucherCreateView.vue
    │       ├── VoucherEditView.spec.ts
    │       ├── VoucherEditView.vue
    │       ├── VoucherListView.vue
    │       └── vouchers.routes.ts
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

### Tệp cấu hình ở gốc

```text
├── .editorconfig
├── .env.development
├── .env.example
├── .env.production
├── .gitattributes
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc.json
├── AGENTS.md
├── CLAUDE.md
├── commitlint.config.mjs
├── CONTRIBUTING.md
├── DESIGN.md
├── eslint.config.spec.ts
├── eslint.config.ts
├── GLOSSARY.md
├── index.html
├── knip.json
├── lint-staged.config.ts
├── package-lock.json
├── package.json
├── playwright.config.ts
├── pwa-assets.config.ts
├── README.md
├── skills-lock.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
└── vitest.config.ts
```

## Source hiện tại và cây đích

Cột đích liệt kê toàn bộ nhánh đã có trong modules và các thư mục minh họa cho năm nhóm còn chuyển. Các tên mới là bản phác. Endpoint của từng nhóm được xác định theo Contract khi triển khai.

### Hiện tại · source đầy đủ

```text
└── src/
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
    ├── features/
    │   ├── customers/
    │   │   ├── api/
    │   │   │   └── Customers.api.ts
    │   │   ├── components/
    │   │   │   ├── CustomerActivity.vue
    │   │   │   ├── CustomerAddressList.vue
    │   │   │   ├── CustomerFilters.vue
    │   │   │   ├── CustomerOrderTable.vue
    │   │   │   ├── CustomerProfile.vue
    │   │   │   └── CustomerTable.vue
    │   │   ├── schemas/
    │   │   │   └── CustomerList.schema.ts
    │   │   ├── types/
    │   │   │   └── Customer.types.ts
    │   │   ├── views/
    │   │   │   ├── CustomerDetailView.spec.ts
    │   │   │   ├── CustomerDetailView.vue
    │   │   │   ├── CustomerListView.spec.ts
    │   │   │   └── CustomerListView.vue
    │   │   └── Customers.routes.ts
    │   ├── dashboard/
    │   │   ├── api/
    │   │   │   └── Dashboard.api.ts
    │   │   ├── components/
    │   │   │   ├── DashboardList.vue
    │   │   │   ├── OrderChart.vue
    │   │   │   ├── RevenueChart.vue
    │   │   │   ├── StatCard.spec.ts
    │   │   │   └── StatCard.vue
    │   │   ├── types/
    │   │   │   └── Dashboard.types.ts
    │   │   ├── views/
    │   │   │   ├── DashboardView.spec.ts
    │   │   │   └── DashboardView.vue
    │   │   └── Dashboard.routes.ts
    │   ├── inventory/
    │   │   ├── api/
    │   │   │   └── Inventory.api.ts
    │   │   ├── components/
    │   │   │   ├── InventoryFilters.vue
    │   │   │   ├── InventoryMovementFilters.vue
    │   │   │   ├── InventoryMovementTable.vue
    │   │   │   ├── InventoryTable.vue
    │   │   │   ├── StockAdjustDialog.vue
    │   │   │   └── StockStatusBadge.vue
    │   │   ├── schemas/
    │   │   │   └── Inventory.schema.ts
    │   │   ├── types/
    │   │   │   └── Inventory.types.ts
    │   │   ├── views/
    │   │   │   ├── InventoryListView.spec.ts
    │   │   │   ├── InventoryListView.vue
    │   │   │   ├── InventoryMovementListView.spec.ts
    │   │   │   └── InventoryMovementListView.vue
    │   │   └── Inventory.routes.ts
    │   ├── orders/
    │   │   ├── api/
    │   │   │   └── Orders.api.ts
    │   │   ├── components/
    │   │   │   ├── OrderCustomerInfo.vue
    │   │   │   ├── OrderFilters.vue
    │   │   │   ├── OrderItems.vue
    │   │   │   ├── OrderPaymentInfo.vue
    │   │   │   ├── OrderShippingInfo.vue
    │   │   │   ├── OrderStatusBadge.vue
    │   │   │   ├── OrderSummary.vue
    │   │   │   ├── OrderTable.vue
    │   │   │   ├── OrderTimeline.vue
    │   │   │   └── PaymentStatusBadge.vue
    │   │   ├── schemas/
    │   │   │   └── OrderList.schema.ts
    │   │   ├── types/
    │   │   │   └── Order.types.ts
    │   │   ├── views/
    │   │   │   ├── OrderDetailView.spec.ts
    │   │   │   ├── OrderDetailView.vue
    │   │   │   ├── OrderListView.spec.ts
    │   │   │   └── OrderListView.vue
    │   │   ├── Orders.routes.ts
    │   │   └── UseOrders.ts
    │   └── settings/
    │       ├── api/
    │       │   └── Settings.api.ts
    │       ├── components/
    │       │   └── StoreSettingsForm.vue
    │       ├── composables/
    │       │   └── UseStoreSettingsEditor.ts
    │       ├── schemas/
    │       │   └── Settings.schema.ts
    │       ├── views/
    │       │   ├── StoreSettingsView.spec.ts
    │       │   └── StoreSettingsView.vue
    │       └── Settings.routes.ts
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
    ├── modules/
    │   ├── accounts/
    │   │   ├── components/
    │   │   │   ├── InternalAccountForm.vue
    │   │   │   ├── InternalAccountRoles.vue
    │   │   │   └── InternalAccountTable.vue
    │   │   ├── composables/
    │   │   │   ├── useInternalAccountCreate.ts
    │   │   │   └── useInternalAccountEditor.ts
    │   │   ├── queries/
    │   │   │   └── useInternalAccounts.ts
    │   │   ├── schemas/
    │   │   │   └── internalAccount.schema.ts
    │   │   ├── InternalAccountCreateView.vue
    │   │   ├── InternalAccountEditView.spec.ts
    │   │   ├── InternalAccountEditView.vue
    │   │   ├── InternalAccountListView.spec.ts
    │   │   ├── InternalAccountListView.vue
    │   │   └── internalAccounts.routes.ts
    │   ├── auth/
    │   │   ├── components/
    │   │   │   └── LoginForm.vue
    │   │   ├── composables/
    │   │   │   ├── useAuth.spec.ts
    │   │   │   └── useAuth.ts
    │   │   ├── queries/
    │   │   │   └── useAuthMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── login.schema.spec.ts
    │   │   │   └── login.schema.ts
    │   │   ├── stores/
    │   │   │   └── auth.store.ts
    │   │   ├── types/
    │   │   │   └── permission.types.ts
    │   │   ├── auth.routes.ts
    │   │   ├── ForgotPasswordView.spec.ts
    │   │   ├── ForgotPasswordView.vue
    │   │   ├── LoginView.spec.ts
    │   │   ├── LoginView.vue
    │   │   ├── ResetPasswordView.spec.ts
    │   │   ├── ResetPasswordView.vue
    │   │   ├── safeRedirect.spec.ts
    │   │   └── safeRedirect.ts
    │   ├── categories/
    │   │   ├── components/
    │   │   │   ├── CategoryForm.vue
    │   │   │   ├── CategoryTree.vue
    │   │   │   └── CategoryTreeToolbar.vue
    │   │   ├── composables/
    │   │   │   └── useCategoryEditor.ts
    │   │   ├── queries/
    │   │   │   ├── categoryKeys.ts
    │   │   │   ├── useCategoriesQuery.ts
    │   │   │   └── useCategoryMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── category.schema.ts
    │   │   │   └── categoryTree.ts
    │   │   ├── categories.routes.ts
    │   │   ├── CategoryCreateView.vue
    │   │   ├── CategoryEditView.spec.ts
    │   │   ├── CategoryEditView.vue
    │   │   ├── CategoryListView.spec.ts
    │   │   └── CategoryListView.vue
    │   ├── colors/
    │   │   ├── components/
    │   │   │   ├── ColorForm.vue
    │   │   │   └── ColorTable.vue
    │   │   ├── composables/
    │   │   │   └── useColorEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useColorsQuery.ts
    │   │   │   └── useSaveColorMutation.ts
    │   │   ├── schemas/
    │   │   │   └── color.schema.ts
    │   │   ├── ColorEditView.spec.ts
    │   │   ├── ColorEditView.vue
    │   │   ├── ColorListView.vue
    │   │   └── colors.routes.ts
    │   ├── products/
    │   │   ├── components/
    │   │   │   └── ProductStatusBadge.vue
    │   │   ├── images/
    │   │   │   ├── components/
    │   │   │   │   ├── ImageUploader.vue
    │   │   │   │   └── ProductImages.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductImages.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductImageMutations.ts
    │   │   │   └── services/
    │   │   │       └── storageUpload.service.ts
    │   │   ├── product-editor/
    │   │   │   ├── components/
    │   │   │   │   └── ProductInfoForm.vue
    │   │   │   ├── composables/
    │   │   │   │   ├── useProductCreate.ts
    │   │   │   │   └── useProductEditor.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductMutations.ts
    │   │   │   └── ProductCreateView.vue
    │   │   ├── product-list/
    │   │   │   ├── components/
    │   │   │   │   ├── ProductFilters.vue
    │   │   │   │   └── ProductTable.vue
    │   │   │   ├── queries/
    │   │   │   │   └── useProductsQuery.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── productList.schema.ts
    │   │   │   ├── ProductListView.spec.ts
    │   │   │   └── ProductListView.vue
    │   │   ├── queries/
    │   │   │   ├── productKeys.ts
    │   │   │   └── useProductQuery.ts
    │   │   ├── sale-prices/
    │   │   │   ├── components/
    │   │   │   │   └── ProductSalePrices.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductSalePrices.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useSalePrices.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── salePrice.schema.ts
    │   │   │   └── types/
    │   │   │       └── salePriceView.types.ts
    │   │   ├── schemas/
    │   │   │   └── product.schema.ts
    │   │   ├── types/
    │   │   │   └── product.types.ts
    │   │   ├── variants/
    │   │   │   ├── components/
    │   │   │   │   └── ProductVariants.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductVariants.ts
    │   │   │   └── queries/
    │   │   │       └── useVariantMutations.ts
    │   │   ├── ProductEditView.spec.ts
    │   │   ├── ProductEditView.vue
    │   │   └── products.routes.ts
    │   ├── roles/
    │   │   ├── components/
    │   │   │   ├── PermissionMatrix.vue
    │   │   │   ├── RoleForm.vue
    │   │   │   └── RoleTable.vue
    │   │   ├── composables/
    │   │   │   └── useRoleEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useRoleMutations.ts
    │   │   │   └── useRolesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── role.schema.ts
    │   │   ├── RoleCreateView.spec.ts
    │   │   ├── RoleCreateView.vue
    │   │   ├── RoleEditView.spec.ts
    │   │   ├── RoleEditView.vue
    │   │   ├── RoleListView.spec.ts
    │   │   ├── RoleListView.vue
    │   │   └── roles.routes.ts
    │   ├── sizes/
    │   │   ├── components/
    │   │   │   ├── SizeForm.vue
    │   │   │   └── SizeTable.vue
    │   │   ├── composables/
    │   │   │   └── useSizeEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useSaveSizeMutation.ts
    │   │   │   └── useSizesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── size.schema.ts
    │   │   ├── SizeEditView.spec.ts
    │   │   ├── SizeEditView.vue
    │   │   ├── SizeListView.vue
    │   │   └── sizes.routes.ts
    │   └── vouchers/
    │       ├── components/
    │       │   ├── VoucherFilters.vue
    │       │   ├── VoucherForm.vue
    │       │   ├── VoucherStatusBadge.vue
    │       │   └── VoucherTable.vue
    │       ├── composables/
    │       │   └── useVoucherEditor.ts
    │       ├── queries/
    │       │   └── useVouchers.ts
    │       ├── schemas/
    │       │   └── voucher.schema.ts
    │       ├── VoucherCreateView.vue
    │       ├── VoucherEditView.spec.ts
    │       ├── VoucherEditView.vue
    │       ├── VoucherListView.vue
    │       └── vouchers.routes.ts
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

### Đề xuất · source theo module

```text
└── src/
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
    ├── modules/
    │   ├── accounts/
    │   │   ├── components/
    │   │   │   ├── InternalAccountForm.vue
    │   │   │   ├── InternalAccountRoles.vue
    │   │   │   └── InternalAccountTable.vue
    │   │   ├── composables/
    │   │   │   ├── useInternalAccountCreate.ts
    │   │   │   └── useInternalAccountEditor.ts
    │   │   ├── queries/
    │   │   │   └── useInternalAccounts.ts
    │   │   ├── schemas/
    │   │   │   └── internalAccount.schema.ts
    │   │   ├── InternalAccountCreateView.vue
    │   │   ├── InternalAccountEditView.spec.ts
    │   │   ├── InternalAccountEditView.vue
    │   │   ├── InternalAccountListView.spec.ts
    │   │   ├── InternalAccountListView.vue
    │   │   └── internalAccounts.routes.ts
    │   ├── auth/
    │   │   ├── components/
    │   │   │   └── LoginForm.vue
    │   │   ├── composables/
    │   │   │   ├── useAuth.spec.ts
    │   │   │   └── useAuth.ts
    │   │   ├── queries/
    │   │   │   └── useAuthMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── login.schema.spec.ts
    │   │   │   └── login.schema.ts
    │   │   ├── stores/
    │   │   │   └── auth.store.ts
    │   │   ├── types/
    │   │   │   └── permission.types.ts
    │   │   ├── auth.routes.ts
    │   │   ├── ForgotPasswordView.spec.ts
    │   │   ├── ForgotPasswordView.vue
    │   │   ├── LoginView.spec.ts
    │   │   ├── LoginView.vue
    │   │   ├── ResetPasswordView.spec.ts
    │   │   ├── ResetPasswordView.vue
    │   │   ├── safeRedirect.spec.ts
    │   │   └── safeRedirect.ts
    │   ├── categories/
    │   │   ├── components/
    │   │   │   ├── CategoryForm.vue
    │   │   │   ├── CategoryTree.vue
    │   │   │   └── CategoryTreeToolbar.vue
    │   │   ├── composables/
    │   │   │   └── useCategoryEditor.ts
    │   │   ├── queries/
    │   │   │   ├── categoryKeys.ts
    │   │   │   ├── useCategoriesQuery.ts
    │   │   │   └── useCategoryMutations.ts
    │   │   ├── schemas/
    │   │   │   ├── category.schema.ts
    │   │   │   └── categoryTree.ts
    │   │   ├── categories.routes.ts
    │   │   ├── CategoryCreateView.vue
    │   │   ├── CategoryEditView.spec.ts
    │   │   ├── CategoryEditView.vue
    │   │   ├── CategoryListView.spec.ts
    │   │   └── CategoryListView.vue
    │   ├── colors/
    │   │   ├── components/
    │   │   │   ├── ColorForm.vue
    │   │   │   └── ColorTable.vue
    │   │   ├── composables/
    │   │   │   └── useColorEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useColorsQuery.ts
    │   │   │   └── useSaveColorMutation.ts
    │   │   ├── schemas/
    │   │   │   └── color.schema.ts
    │   │   ├── ColorEditView.spec.ts
    │   │   ├── ColorEditView.vue
    │   │   ├── ColorListView.vue
    │   │   └── colors.routes.ts
    │   ├── customers/
    │   │   ├── customer-detail/
    │   │   │   └── CustomerDetailView.vue
    │   │   ├── customer-list/
    │   │   │   └── CustomerListView.vue
    │   │   ├── queries/
    │   │   │   └── …
    │   │   └── customers.routes.ts
    │   ├── dashboard/
    │   │   ├── components/
    │   │   │   └── …
    │   │   ├── queries/
    │   │   │   └── …
    │   │   ├── dashboard.routes.ts
    │   │   └── DashboardView.vue
    │   ├── inventory/
    │   │   ├── inventory-list/
    │   │   │   └── InventoryListView.vue
    │   │   ├── inventory-movements/
    │   │   │   └── InventoryMovementListView.vue
    │   │   ├── queries/
    │   │   │   └── …
    │   │   └── inventory.routes.ts
    │   ├── orders/
    │   │   ├── components/
    │   │   │   ├── OrderStatusBadge.vue
    │   │   │   └── PaymentStatusBadge.vue
    │   │   ├── order-detail/
    │   │   │   ├── components/
    │   │   │   │   ├── OrderItems.vue
    │   │   │   │   └── OrderTimeline.vue
    │   │   │   ├── queries/
    │   │   │   │   └── useOrderQuery.ts
    │   │   │   ├── OrderDetailView.spec.ts
    │   │   │   └── OrderDetailView.vue
    │   │   ├── order-list/
    │   │   │   ├── components/
    │   │   │   │   ├── OrderFilters.vue
    │   │   │   │   └── OrderTable.vue
    │   │   │   ├── schemas/
    │   │   │   │   └── orderList.schema.ts
    │   │   │   ├── OrderListView.spec.ts
    │   │   │   └── OrderListView.vue
    │   │   ├── queries/
    │   │   │   └── useOrdersQuery.ts
    │   │   ├── types/
    │   │   │   └── order.types.ts
    │   │   └── orders.routes.ts
    │   ├── products/
    │   │   ├── components/
    │   │   │   └── ProductStatusBadge.vue
    │   │   ├── images/
    │   │   │   ├── components/
    │   │   │   │   ├── ImageUploader.vue
    │   │   │   │   └── ProductImages.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductImages.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductImageMutations.ts
    │   │   │   └── services/
    │   │   │       └── storageUpload.service.ts
    │   │   ├── product-editor/
    │   │   │   ├── components/
    │   │   │   │   └── ProductInfoForm.vue
    │   │   │   ├── composables/
    │   │   │   │   ├── useProductCreate.ts
    │   │   │   │   └── useProductEditor.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useProductMutations.ts
    │   │   │   └── ProductCreateView.vue
    │   │   ├── product-list/
    │   │   │   ├── components/
    │   │   │   │   ├── ProductFilters.vue
    │   │   │   │   └── ProductTable.vue
    │   │   │   ├── queries/
    │   │   │   │   └── useProductsQuery.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── productList.schema.ts
    │   │   │   ├── ProductListView.spec.ts
    │   │   │   └── ProductListView.vue
    │   │   ├── queries/
    │   │   │   ├── productKeys.ts
    │   │   │   └── useProductQuery.ts
    │   │   ├── sale-prices/
    │   │   │   ├── components/
    │   │   │   │   └── ProductSalePrices.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductSalePrices.ts
    │   │   │   ├── queries/
    │   │   │   │   └── useSalePrices.ts
    │   │   │   ├── schemas/
    │   │   │   │   └── salePrice.schema.ts
    │   │   │   └── types/
    │   │   │       └── salePriceView.types.ts
    │   │   ├── schemas/
    │   │   │   └── product.schema.ts
    │   │   ├── types/
    │   │   │   └── product.types.ts
    │   │   ├── variants/
    │   │   │   ├── components/
    │   │   │   │   └── ProductVariants.vue
    │   │   │   ├── composables/
    │   │   │   │   └── useProductVariants.ts
    │   │   │   └── queries/
    │   │   │       └── useVariantMutations.ts
    │   │   ├── ProductEditView.spec.ts
    │   │   ├── ProductEditView.vue
    │   │   └── products.routes.ts
    │   ├── roles/
    │   │   ├── components/
    │   │   │   ├── PermissionMatrix.vue
    │   │   │   ├── RoleForm.vue
    │   │   │   └── RoleTable.vue
    │   │   ├── composables/
    │   │   │   └── useRoleEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useRoleMutations.ts
    │   │   │   └── useRolesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── role.schema.ts
    │   │   ├── RoleCreateView.spec.ts
    │   │   ├── RoleCreateView.vue
    │   │   ├── RoleEditView.spec.ts
    │   │   ├── RoleEditView.vue
    │   │   ├── RoleListView.spec.ts
    │   │   ├── RoleListView.vue
    │   │   └── roles.routes.ts
    │   ├── settings/
    │   │   ├── components/
    │   │   │   └── StoreSettingsForm.vue
    │   │   ├── composables/
    │   │   │   └── useStoreSettingsEditor.ts
    │   │   ├── schemas/
    │   │   │   └── settings.schema.ts
    │   │   ├── settings.routes.ts
    │   │   └── StoreSettingsView.vue
    │   ├── sizes/
    │   │   ├── components/
    │   │   │   ├── SizeForm.vue
    │   │   │   └── SizeTable.vue
    │   │   ├── composables/
    │   │   │   └── useSizeEditor.ts
    │   │   ├── queries/
    │   │   │   ├── useSaveSizeMutation.ts
    │   │   │   └── useSizesQuery.ts
    │   │   ├── schemas/
    │   │   │   └── size.schema.ts
    │   │   ├── SizeEditView.spec.ts
    │   │   ├── SizeEditView.vue
    │   │   ├── SizeListView.vue
    │   │   └── sizes.routes.ts
    │   └── vouchers/
    │       ├── components/
    │       │   ├── VoucherFilters.vue
    │       │   ├── VoucherForm.vue
    │       │   ├── VoucherStatusBadge.vue
    │       │   └── VoucherTable.vue
    │       ├── composables/
    │       │   └── useVoucherEditor.ts
    │       ├── queries/
    │       │   └── useVouchers.ts
    │       ├── schemas/
    │       │   └── voucher.schema.ts
    │       ├── VoucherCreateView.vue
    │       ├── VoucherEditView.spec.ts
    │       ├── VoucherEditView.vue
    │       ├── VoucherListView.vue
    │       └── vouchers.routes.ts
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

## Shared và quyền sở hữu

File riêng của màn hình nằm cạnh view. File chung trong một nghiệp vụ nằm ở gốc module. Shared giữ UI và kỹ thuật dùng lại giữa nghiệp vụ. Request, mapping và Generated API nằm ở integrations/backend. Router tổng ghép route của các module. Mỗi route khai báo URL, quyền và view lazy-load.

### src/shared/ · toàn bộ file

```text
└── src/
    └── shared/
        ├── components/
        │   ├── confirm/
        │   │   ├── ConfirmDialog.vue
        │   │   ├── useConfirm.spec.ts
        │   │   └── useConfirm.ts
        │   ├── feedback/
        │   │   ├── EmptyState.vue
        │   │   ├── ErrorState.spec.ts
        │   │   ├── ErrorState.vue
        │   │   ├── LoadingState.vue
        │   │   ├── OfflineBanner.spec.ts
        │   │   ├── OfflineBanner.vue
        │   │   └── StatusBadge.vue
        │   ├── form/
        │   │   ├── FormActions.vue
        │   │   └── FormSection.vue
        │   ├── list/
        │   │   ├── ActiveFilterTags.vue
        │   │   ├── FilterBar.vue
        │   │   ├── FilterDateRange.vue
        │   │   ├── FilterSelect.vue
        │   │   └── ListSearch.vue
        │   ├── page/
        │   │   ├── PageContainer.vue
        │   │   ├── PageHeader.vue
        │   │   └── PageTabs.vue
        │   └── table/
        │       ├── DataTable.vue
        │       ├── DataTablePagination.spec.ts
        │       ├── DataTablePagination.vue
        │       ├── DataTableToolbar.vue
        │       ├── RowActions.vue
        │       ├── sortHeader.ts
        │       ├── TableFoundationView.spec.ts
        │       └── TableLink.vue
        ├── composables/
        │   ├── useHydrateForm.ts
        │   ├── useListState.spec.ts
        │   ├── useListState.ts
        │   ├── useNotify.spec.ts
        │   ├── useNotify.ts
        │   ├── useTheme.ts
        │   └── useUnsavedGuard.ts
        ├── form/
        │   └── applyApiErrorToForm.ts
        ├── formatting/
        │   ├── dateTimeLocal.ts
        │   ├── format.spec.ts
        │   └── format.ts
        └── types/
            └── pagination.types.ts
```

## Ưu tiên

Lấy Products làm mẫu. Chuyển từng nhóm theo Ticket 06 và API Contract. Bắt đầu đối chiếu cách chia workflow ở Order, nơi đã có hai màn hình rõ và query được Customer sử dụng.
