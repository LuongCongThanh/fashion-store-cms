import { readdirSync } from 'node:fs'

import prettier from 'eslint-config-prettier'
import checkFile from 'eslint-plugin-check-file'
import perfectionist from 'eslint-plugin-perfectionist'
import unusedImports from 'eslint-plugin-unused-imports'
import vue from 'eslint-plugin-vue'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

import type { Linter } from 'eslint'

type Restriction = ({ group: string[]; message: string } | { message: string; regex: string }) & {
  importNamePattern?: string
}

// Danh sách feature đọc từ thư mục → mỗi feature có dòng ranh giới riêng (được import alias của chính nó).
const FEATURES = readdirSync(new URL('./src/features', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

// Whitelist viết bằng regex: với `group` (cú pháp gitignore), `@features/**` loại luôn thư mục cha
// nên phần tử `!` không thể mở lại file bên trong.
const FEATURE_PUBLIC = 'Use[^/]*|types/[^/]+'
const featureBoundary: Restriction = {
  regex: `^@features/[^/]+/(?!(?:${FEATURE_PUBLIC})$).+`,
  message: 'Only import Use*.ts or types/ from another feature (§B.3).',
}
// Trong feature `f`: alias tới chính `f` được tự do, feature khác chỉ qua public API.
const featureBoundaryFor = (feature: string): Restriction => ({
  ...featureBoundary,
  regex: `^@features/(?!${feature}/)[^/]+/(?!(?:${FEATURE_PUBLIC})$).+`,
})
// ── Cây đích (ADR 0001/0003, issue 02 của task 06) ──────────────────────────────────────────────
// Cây cũ (`features/`) và cây mới (`modules/`, `integrations/`, `testing/`, `i18n/`…)
// cùng chạy trong giai đoạn migration: mỗi slice chuyển một nhóm file, rule cho đích đã có sẵn ở đây.

/** Module đích và workflow lồng bên trong. Thêm module/workflow thì thêm vào đây; spec đối chiếu với thư mục thật. */
export const MODULES: Record<string, string[]> = {
  accounts: [],
  auth: [],
  categories: [],
  colors: [],
  customers: [],
  dashboard: [],
  inventory: [],
  orders: [],
  products: ['images', 'product-editor', 'product-list', 'sale-prices', 'variants'],
  roles: [],
  settings: [],
  sizes: [],
  vouchers: [],
}
/** Thư mục kỹ thuật ở gốc module hoặc workflow; mọi thư mục con khác của module là workflow. */
export const MODULE_TECH_DIRS = [
  'components',
  'composables',
  'constants',
  'queries',
  'schemas',
  'services',
  'stores',
  'types',
  'utils',
]
/**
 * Public entry của module = allowlist đường dẫn file (không đuôi, tính từ gốc module), không có file re-export
 * (ADR 0003, chốt 30/11/2026). Module khác, app/, layouts/, testing/ chỉ được import các file này.
 * Slice chuyển module phải giữ allowlist khớp file thật (spec kiểm khi thư mục module đã tồn tại).
 */
export const MODULE_PUBLIC: Record<string, string[]> = {
  auth: ['composables/useAuth', 'types/auth.types', 'types/permission.types'],
  categories: ['queries/useCategoriesQuery', 'types/category.types'],
  colors: ['queries/useColorsQuery', 'types/color.types'],
  orders: ['queries/useOrdersQuery', 'types/order.types'],
  roles: ['queries/useRolesQuery', 'types/role.types'],
  sizes: ['queries/useSizesQuery', 'types/size.types'],
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
const MODULE_PUBLIC_ALT = Object.entries(MODULE_PUBLIC)
  .flatMap(([module, files]) => files.map((file) => escapeRegex(`${module}/${file}`)))
  .join('|')
const TECH_ALT = MODULE_TECH_DIRS.join('|')
const moduleBoundary: Restriction = {
  regex: `^@modules/(?!(?:${MODULE_PUBLIC_ALT})$).+`,
  message: 'Only import a public entry of another module (MODULE_PUBLIC in eslint.config.ts, ADR 0003).',
}
// Trong module `m`: alias tới chính `m` được tự do, module khác chỉ qua public entry.
const moduleBoundaryFor = (module: string): Restriction => ({
  ...moduleBoundary,
  regex: `^@modules/(?!${module}/)(?!(?:${MODULE_PUBLIC_ALT})$).+`,
})
// Workflow không import file riêng của workflow anh em; code dùng chung đặt ở gốc module.
const siblingWorkflowFor = (module: string, workflow: string): Restriction => ({
  regex: `^@modules/${module}/(?!(?:${escapeRegex(workflow)}|${TECH_ALT})/)[^/]+/.+`,
  message:
    'A workflow must not import private files of a sibling workflow; move shared code to the module root (ADR 0001).',
})
const noGenerated: Restriction = {
  group: ['@integrations/backend/generated', '@integrations/backend/generated/**'],
  message: 'Generated API types stay in integrations/backend; use the types its endpoints export (ADR 0003).',
}
const noIntegrationUpward: Restriction = {
  group: [
    '@app/*',
    '@app/**',
    '@layouts/*',
    '@layouts/**',
    '@modules/*',
    '@modules/**',
    '@features/*',
    '@features/**',
    '@shared/components/*',
    '@shared/components/**',
    '@shared/composables/*',
    '@shared/composables/**',
  ],
  message: 'integrations/ must not import app/, layouts/, modules/, features/ or shared UI (ADR 0003).',
}
/**
 * Public entry của `integrations/backend` = allowlist đường dẫn file tính từ `backend/` (không đuôi; kết thúc bằng
 * `/` là mọi file trong thư mục), chốt ở issue 03. Mọi nơi dùng được INTEGRATION_PUBLIC; một số nơi có thêm quyền
 * riêng qua integrationBoundary([...]). Bên trong integrations/ import tự do.
 */
export const INTEGRATION_PUBLIC = ['endpoints/', 'errors/apiError', 'errors/errorCode', 'permission']
/** Quyền riêng của module (ngoài INTEGRATION_PUBLIC): modules/auth điều phối login/logout qua session (ADR 0002). */
export const MODULE_INTEGRATION_EXTRA: Record<string, string[]> = { auth: ['session/session'] }
// File test được thêm `session/session` (dựng session giả), chốt khi triage issue 03.
const TEST_INTEGRATION_EXTRA = ['session/session']

const integrationRegex = (entries: string[]) => {
  const alternatives = entries.map((entry) => (entry.endsWith('/') ? `${escapeRegex(entry)}.+` : escapeRegex(entry)))
  return `^@integrations/(?!backend/(?:${alternatives.join('|')})$).+`
}
/** Bản cho file test của từng rule integration; toFlatConfig thay rule bằng bản này ở block test. */
const TEST_VARIANT = new Map<Restriction, Restriction>()
const integrationBoundary = (extra: string[] = []): Restriction => {
  // generated/ do noGenerated quyết định riêng (DTO), allowlist này không chặn trùng.
  const base = [...INTEGRATION_PUBLIC, 'generated/', ...extra]
  const message = 'Only import a public entry of integrations/backend (INTEGRATION_PUBLIC in eslint.config.ts, ADR 0003).'
  const rule = { regex: integrationRegex(base), message }
  TEST_VARIANT.set(rule, { regex: integrationRegex([...base, ...TEST_INTEGRATION_EXTRA]), message })
  return rule
}
const integrationPublic = integrationBoundary()
// app/runtime.ts dựng runtime: tạo HTTP client, nối session (ADR 0002, Q13/Q17).
const integrationForRuntime = integrationBoundary(['client/httpClient', 'session/session'])
// app/providers và shared/ hiển thị/xử lý lỗi theo policy; module thì không đọc policy.
const integrationForErrorPolicy = integrationBoundary(['errors/errorPolicy'])
// Endpoint cũ ở features/*/api/ gọi HTTP client cho tới khi slice của nó chuyển sang integrations/backend/endpoints.
const integrationForOldEndpoints = integrationBoundary(['client/httpClient'])

// Phần gọi Backend của integrations; type (kể cả type endpoint export) vẫn lấy được (ADR 0003: type đi theo owner).
const BACKEND_CALLS = [
  '@integrations/backend/client/*',
  '@integrations/backend/client/**',
  '@integrations/backend/endpoints/*',
  '@integrations/backend/endpoints/**',
  '@integrations/backend/session/*',
  '@integrations/backend/session/**',
]
const modulePresentational: Restriction = {
  group: [
    '@modules/**/composables',
    '@modules/**/composables/**',
    '@modules/**/queries',
    '@modules/**/queries/**',
    '@modules/**/stores',
    '@modules/**/stores/**',
    ...BACKEND_CALLS,
    'vue-router',
  ],
  message:
    'components/ are presentational: props/emits only, no query/store/composable/router/Backend calls (ADR 0001).',
}

// Cấm MỌI import lên thư mục cha (../ hoặc ..) ở toàn bộ src/; chỉ cho ./ cùng thư mục.
// Một regex cho mọi chỗ chặn `../`: import tĩnh, import() động, vi.*().
// `/` viết là \u002F vì selector của no-restricted-syntax (esquery) không cho `/` trong regex.
const PARENT_PATH = String.raw`^\.\.(\u002F|$)`
const noParentImport: Restriction = {
  regex: PARENT_PATH,
  message: 'Relative parent imports (../) are not allowed; use an alias such as @modules/... (§N).',
}
const noApp: Restriction = {
  group: ['@app/*', '@app/**'],
  message: 'Only main.ts and src/testing/ may import @app/* (§A, D37).',
}
// Provider không import ngược composition root: runtime là nơi duy nhất nối các object (issue 05a).
const noRuntime: Restriction = {
  group: ['@app/runtime'],
  message: 'app/providers must not import the composition root @app/runtime; app/runtime.ts wires providers (issue 05a).',
}
const noTest: Restriction = {
  group: ['@testing/*', '@testing/**'],
  message: 'Production code must not import @testing/* (only *.spec.ts and src/testing/).',
}
const noLayouts: Restriction = {
  group: ['@layouts/*', '@layouts/**'],
  message: 'features/ and modules/ must not import layouts/.',
}
const noUpper: Restriction = {
  group: ['@app/*', '@app/**', '@layouts/*', '@layouts/**', '@features/*', '@features/**', '@modules/*', '@modules/**'],
  message: 'shared/ must not import app/, layouts/, features/, modules/.',
}
// Chặn cả import thẳng thư mục (index) và file ở thư mục con của chính feature.
const presentationalFor = (feature: string): Restriction => ({
  group: ['api', 'stores', 'composables']
    .flatMap((dir) => [`@features/${feature}/${dir}`, `@features/${feature}/${dir}/**`])
    .concat('vue-router'),
  message: 'components/ are presentational: props/emits only, no API/store/router calls (§T.1).',
})
// Use*.ts là barrel public: export cả component lẫn hook. components/ được lấy component
// nhưng không được gọi hook `use*` (có thể chạm API/store/router).
const noFeatureComposable: Restriction = {
  regex: '^@features/[^/]+/Use[^/]*$',
  importNamePattern: '^use[A-Z]',
  message: 'components/ are presentational: must not call use* hooks from features (§T.1).',
}
// UI dùng chung (component, composable); tầng đáy và hạ tầng không được phụ thuộc vào đây.
const SHARED_UI = ['@shared/components/*', '@shared/components/**', '@shared/composables/*', '@shared/composables/**']
const libIsBottom: Restriction = {
  group: SHARED_UI,
  message: 'shared/lib, shared/form, shared/formatting are bottom layers: must not import components/ or composables/ (§A).',
}
// i18n/ là hạ tầng giao diện (khởi tạo i18n, bản dịch): không phụ thuộc UI dùng chung hay tầng trên.
const noSharedUiInI18n: Restriction = {
  group: SHARED_UI,
  message: 'i18n/ is infrastructure: must not import shared components/ or composables/ (§A).',
}
const noHttpInSharedUi: Restriction = {
  group: BACKEND_CALLS,
  message: 'shared/components/ must not call the API (§A).',
}
const featureBoundaryForRoutes: Restriction = {
  ...featureBoundary,
  regex: String.raw`^@features/[^/]+/(?!(?:${FEATURE_PUBLIC}|views/[^/]+|[^/]+\.routes)$).+`,
}
// Chỉ router được import `<module>/<x>.routes`.
const moduleBoundaryForRoutes: Restriction = {
  ...moduleBoundary,
  regex: String.raw`^@modules/(?!(?:${MODULE_PUBLIC_ALT}|[^/]+/[^/]+\.routes)$).+`,
}

type Boundary = { files: string[]; forbid: Restriction[]; name: string }

/** Ba dòng ranh giới cho một feature: chung, components/ (presentational), api/ (DTO ok). */
const featureRows = (feature: string): Boundary[] => {
  const base = [featureBoundaryFor(feature), moduleBoundary, noApp, noLayouts]
  // Cây cũ giữ quyền riêng của module cùng tên (features/auth dùng session) cho tới khi chuyển sang modules/.
  const integration = integrationBoundary(MODULE_INTEGRATION_EXTRA[feature] ?? [])
  return [
    {
      name: `features/${feature}`,
      files: [`src/features/${feature}/**/*.{ts,vue}`],
      forbid: [...base, noGenerated, integration],
    },
    {
      name: `features/${feature}/components`,
      files: [`src/features/${feature}/components/**/*.{ts,vue}`],
      forbid: [...base, noGenerated, integrationPublic, presentationalFor(feature), noFeatureComposable],
    },
    {
      // Endpoint cũ dùng DTO và HTTP client cho tới khi slice của nó chuyển sang integrations/backend/endpoints.
      name: `features/${feature}/api (DTO ok)`,
      files: [`src/features/${feature}/api/**/*.ts`],
      forbid: [...base, integrationForOldEndpoints],
    },
  ]
}

/** Hai dòng cho một phạm vi trong module (gốc module hoặc một workflow): chung và components/. */
const moduleScopeRows = (module: string, scope: string, extra: Restriction[]): Boundary[] => {
  const integration = integrationBoundary(MODULE_INTEGRATION_EXTRA[module] ?? [])
  const base = [moduleBoundaryFor(module), featureBoundary, noApp, noLayouts, noGenerated, integration, ...extra]
  return [
    { name: `modules/${scope}`, files: [`src/modules/${scope}/**/*.{ts,vue}`], forbid: base },
    {
      name: `modules/${scope}/components`,
      files: [`src/modules/${scope}/components/**/*.{ts,vue}`],
      forbid: [...base, modulePresentational, noFeatureComposable],
    },
  ]
}
/** Dòng ranh giới của một module: gốc module, rồi từng workflow (đặt sau để thay dòng gốc). */
const moduleRows = ([module, workflows]: [string, string[]]): Boundary[] => [
  ...moduleScopeRows(module, module, []),
  ...workflows.flatMap((workflow) =>
    moduleScopeRows(module, `${module}/${workflow}`, [siblingWorkflowFor(module, workflow)]),
  ),
]

/**
 * BẢNG RANH GIỚI — nguồn duy nhất cho no-restricted-imports (D41).
 * Mỗi dòng: thư mục nào (`files`) bị cấm import gì (`forbid`).
 * Dòng sau áp cho cùng file sẽ THAY dòng trước (hành vi flat config),
 * nên dòng cụ thể đặt sau dòng chung và tự liệt kê đủ pattern của nó.
 */
export const BOUNDARIES: Boundary[] = [
  {
    name: 'default',
    files: ['src/**/*.{ts,vue}'],
    forbid: [featureBoundary, moduleBoundary, noGenerated, integrationPublic],
  },
  {
    name: 'app',
    files: ['src/app/**/*.{ts,vue}'],
    forbid: [featureBoundary, moduleBoundary, noGenerated, integrationPublic],
  },
  {
    name: 'app/runtime',
    files: ['src/app/runtime.ts'],
    forbid: [featureBoundary, moduleBoundary, noGenerated, integrationForRuntime],
  },
  {
    name: 'app/providers',
    files: ['src/app/providers/**/*.ts'],
    forbid: [featureBoundary, moduleBoundary, noGenerated, noRuntime, integrationForErrorPolicy],
  },
  {
    name: 'layouts',
    files: ['src/layouts/**/*.{ts,vue}'],
    forbid: [featureBoundary, moduleBoundary, noApp, noGenerated, integrationPublic],
  },
  ...FEATURES.flatMap(featureRows),
  ...Object.entries(MODULES).flatMap(moduleRows),
  { name: 'integrations', files: ['src/integrations/**/*.ts'], forbid: [noIntegrationUpward, noGenerated] },
  {
    name: 'integrations/backend (DTO ok)',
    files: ['src/integrations/backend/**/*.ts'],
    forbid: [noIntegrationUpward],
  },
  {
    name: 'i18n',
    files: ['src/i18n/**/*.ts'],
    forbid: [noUpper, noGenerated, integrationPublic, noSharedUiInI18n],
  },
  {
    name: 'shared',
    files: ['src/shared/**/*.{ts,vue}'],
    forbid: [noUpper, noGenerated, integrationForErrorPolicy],
  },
  {
    name: 'shared/components',
    files: ['src/shared/components/**/*.{ts,vue}'],
    forbid: [noUpper, noGenerated, integrationForErrorPolicy, noHttpInSharedUi],
  },
  {
    name: 'shared helpers (lib, form, formatting)',
    files: ['src/shared/lib/**/*.ts', 'src/shared/form/**/*.ts', 'src/shared/formatting/**/*.ts'],
    forbid: [noUpper, noGenerated, integrationForErrorPolicy, libIsBottom],
  },
  {
    name: 'router routes',
    files: ['src/app/router/Routes.ts', 'src/app/router/routes.ts'],
    forbid: [featureBoundaryForRoutes, moduleBoundaryForRoutes, noGenerated, integrationPublic],
  },
]

const TEST_FILES = ['**/*.spec.ts', 'src/testing/**']
// TEST_FILES thu về file .ts (thư mục `src/testing/**` thành mọi file .ts bên trong), cho block rule riêng của test.
const TEST_TS_FILES = TEST_FILES.map((glob) => (glob.endsWith('/**') ? `${glob}/*.ts` : glob))

/**
 * Chuyển bảng thành các block flat config. noParentImport và noTest áp cho MỌI dòng nên thêm ở đây,
 * không lặp trong bảng. Mỗi dòng sinh 2 block: code thường, và file test (giao `files` × TEST_FILES)
 * không có noTest và rule integration đổi sang TEST_VARIANT — test được import @testing/* và session.
 */
const toFlatConfig = (rows: typeof BOUNDARIES): Linter.Config[] =>
  rows.flatMap(({ files, forbid, name }) => [
    { files, name, patterns: [...forbid, noParentImport, noTest] },
    {
      files: files.flatMap((f) => TEST_FILES.map((t) => [f, t])),
      name: `${name} (test)`,
      patterns: [...forbid.map((rule) => TEST_VARIANT.get(rule) ?? rule), noParentImport],
    },
  ]).map(({ files, name, patterns }) => ({
    name: `boundaries/${name}`,
    files,
    rules: { 'no-restricted-imports': ['error', { patterns }] },
  }))

const SUFFIX = '?(.api|.mapper|.routes|.store|.schema|.types|.config|.factory|.generated|.d)?(.spec)'

// Thư mục đặt tên theo ADR 0001 (cây đích, hoặc phần cây cũ đã đổi tên xong). Phần còn lại của app/, layouts/,
// shared/lib và assets/ giữ quy ước cũ; slice đổi tên chúng thêm thư mục vào đây cùng thay đổi.
const NEW_ROOTS = [
  'app',
  'modules',
  'integrations',
  'i18n',
  'testing',
  'pwa',
  'styles',
  'shared/components',
  'shared/composables',
  'shared/form',
  'shared/formatting',
  'shared/types',
]
const NEW_ROOT_GLOBS = NEW_ROOTS.map((root) => `src/${root}/**`)
// Vue: PascalCase. TS thường: camelCase + hậu tố vai trò viết thường; test của component giữ tên PascalCase.
const NEW_SUFFIX =
  '?(.api|.mapper|.routes|.store|.schema|.types|.config|.factory|.generated|.service|.constants|.d)?(.spec)'
const PASCAL = '[A-Z]*([a-zA-Z0-9])'
const CAMEL = '[a-z]*([a-zA-Z0-9])'

export default defineConfig(
  {
    ignores: [
      'dist/',
      'coverage/',
      'dev-dist/',
      'playwright-report/',
      'test-results/',
      'src/integrations/backend/generated/**',
      // Synced from the workspace (shared/git/), checked by node --test there.
      'commitlint.config.mjs',
      'scripts/git-policy.mjs',
      'scripts/git-policy.test.mjs',
    ],
  },
  ...tseslint.configs.strictTypeChecked,
  ...vue.configs['flat/recommended'],
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        extraFileExtensions: ['.vue'],
      },
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser, extraFileExtensions: ['.vue'] } },
  },
  {
    plugins: { perfectionist, 'unused-imports': unusedImports },
    rules: {
      'perfectionist/sort-imports': [
        'error',
        {
          internalPattern: ['^@(app|assets|features|i18n|integrations|layouts|modules|pwa|shared|testing)/'],
          // built-in → ngoài → alias nội bộ → tương đối; `import type` cuối mỗi nhóm (§N).
          groups: [
            'side-effect',
            'value-builtin',
            'type-builtin',
            'value-external',
            'type-external',
            'value-internal',
            'type-internal',
            ['value-parent', 'value-sibling', 'value-index'],
            ['type-parent', 'type-sibling', 'type-index'],
            'unknown',
          ],
        },
      ],
      'perfectionist/sort-named-imports': 'error',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'vue/multi-word-component-names': 'error',
      'vue/component-name-in-template-casing': ['error', 'PascalCase'],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'vue/define-macros-order': ['error', { order: ['defineProps', 'defineEmits', 'defineModel'] }],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/no-v-html': 'error',
      'vue/require-explicit-emits': 'error',
      'vue/attribute-hyphenation': ['error', 'never'],
      'vue/v-on-event-hyphenation': ['error', 'never', { autofix: true }],
      'vue/no-unused-refs': 'error',
      'vue/no-unused-properties': 'error',
      'vue/require-typed-ref': 'error',
      'vue/no-ref-object-reactivity-loss': 'error',
      'vue/prefer-use-template-ref': 'error',
      'vue/no-useless-v-bind': 'error',
      'vue/padding-line-between-blocks': 'error',
      'vue/no-bare-strings-in-template': [
        'warn',
        {
          // Mặc định của rule + thuật ngữ/tên ngôn ngữ không dịch.
          allowlist: [
            ...'(),.&+-=*/#%!?:[]{}<>|'.split(''),
            '·',
            '•',
            '–',
            '—',
            'SKU',
            'Tiếng Việt',
            'English',
          ],
        },
      ],
    },
  },
  {
    ignores: NEW_ROOT_GLOBS,
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/folder-naming-convention': [
        'error',
        {
          'src/**/': '+([a-z0-9])|[A-Z]*([a-zA-Z0-9])',
          'e2e/**/': '+([a-z0-9])|[A-Z]*([a-zA-Z0-9])',
          'scripts/**/': '+([a-z0-9])|[A-Z]*([a-zA-Z0-9])',
        },
      ],
    },
  },
  {
    // Một block chung cho src/, e2e/, scripts/: middle extension được khớp qua SUFFIX.
    files: ['src/**/*.{ts,vue}', 'e2e/**/*.ts', 'scripts/**/*.ts'],
    ignores: ['src/main.ts', 'src/env.d.ts', ...NEW_ROOT_GLOBS],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        { '**/*.{ts,vue}': `[A-Z]*([a-zA-Z0-9])${SUFFIX}` },
        { ignoreMiddleExtensions: false },
      ],
    },
  },
  {
    // Cây mới (ADR 0001): folder kebab-case; .vue PascalCase; .ts camelCase + hậu tố vai trò; composable useXxx.
    files: NEW_ROOT_GLOBS,
    // router/ và views/*.spec.ts của app/ chưa đổi tên: issue 05d xoá dòng này.
    ignores: ['src/app/router/**', 'src/app/views/*.spec.ts'],
    plugins: { 'check-file': checkFile },
    rules: {
      'check-file/folder-naming-convention': ['error', { 'src/**/': 'KEBAB_CASE' }],
      'check-file/filename-naming-convention': [
        'error',
        {
          '**/*.vue': PASCAL,
          '**/*.ts': `@(${CAMEL}${NEW_SUFFIX}|${PASCAL}.spec)`,
          '**/composables/*.ts': 'use[A-Z]*([a-zA-Z0-9])?(.spec)',
        },
        { ignoreMiddleExtensions: false },
      ],
    },
  },
  {
    // Component host nhỏ trong test là bình thường; mock/axios history/JSON.parse trả `any`.
    files: TEST_TS_FILES,
    rules: {
      'vue/one-component-per-file': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/require-await': 'off',
    },
  },
  {
    // import() động và vi.mock()/vi.importActual() cũng phải dùng alias, không dùng ../
    files: ['src/**/*.{ts,vue}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportExpression[source.value=/${PARENT_PATH}/]`,
          message: 'Relative parent imports (../) are not allowed; use an alias (§N).',
        },
        {
          selector: `CallExpression[callee.object.name='vi'][arguments.0.value=/${PARENT_PATH}/]`,
          message: 'Relative parent paths (../) are not allowed in vi.*; use an alias (§N).',
        },
      ],
    },
  },
  ...toFlatConfig(BOUNDARIES),
  prettier,
)
