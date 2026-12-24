import prettier from 'eslint-config-prettier'
import checkFile from 'eslint-plugin-check-file'
import perfectionist from 'eslint-plugin-perfectionist'
import unusedImports from 'eslint-plugin-unused-imports'
import vue from 'eslint-plugin-vue'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

import type { Linter } from 'eslint'

type Restriction = ({ group: string[]; message: string } | { message: string; regex: string }) & {
  allowTypeImports?: boolean
}

// ── Cây source (ADR 0001, 0003, 0004, 0005) ─────────────────────────────────────────────────────────

/** Module đích. Thêm module thì thêm vào đây; spec đối chiếu với thư mục thật. */
export const MODULES = [
  'accounts',
  'auth',
  'categories',
  'colors',
  'customers',
  'dashboard',
  'inventory',
  'orders',
  'products',
  'settings',
  'sizes',
  'vouchers',
]
/**
 * Mỗi module có đúng một `lib/` chứa mọi file hỗ trợ; gốc module chỉ còn `*View.vue`, spec của view và
 * `<module>.routes.ts` (ADR 0004). Thư mục con được phép trong `lib/`; `common/` chỉ có trong `lib/components/`.
 */
export const MODULE_LIB_DIRS = ['api', 'components', 'composables', 'queries', 'schemas', 'services', 'stores', 'types']
/**
 * Public entry của module = allowlist đường dẫn file (không đuôi, tính từ gốc module), không có file re-export
 * (ADR 0003, chốt 30/11/2026). Module khác, app/, layouts/, testing/ chỉ được import các file này.
 * Slice chuyển module phải giữ allowlist khớp file thật (spec kiểm khi thư mục module đã tồn tại).
 * Entry `lib/api/<x>.api` (endpoint) chỉ cho `import type`: module khác lấy model, không gọi endpoint (ADR 0005).
 * Entry có đuôi `.vue` là badge chứa map trạng thái → màu của module sở hữu (DESIGN.md, ADR 0004); chỉ view import.
 * `lib/api/<m>.pending-api` export Vue Query hook (query), nên module khác được gọi như query public.
 */
export const MODULE_PUBLIC: Record<string, string[]> = {
  auth: ['lib/api/auth.api', 'lib/composables/useAuth', 'lib/types/permission.types'],
  categories: ['lib/api/categories.api', 'lib/queries/useCategoriesQuery'],
  colors: ['lib/api/colors.api', 'lib/queries/useColorsQuery'],
  inventory: ['lib/api/inventory.pending-api', 'lib/types/inventory.types'],
  orders: [
    'lib/api/orders.api',
    'lib/api/orders.pending-api',
    'lib/queries/useCustomerOrdersQuery',
    'lib/types/order.types',
    'lib/components/common/OrderStatusBadge.vue',
  ],
  products: ['lib/queries/useProductCountQuery'],
  sizes: ['lib/api/sizes.api', 'lib/queries/useSizesQuery'],
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)
const MODULE_PUBLIC_ALT = Object.entries(MODULE_PUBLIC)
  .flatMap(([module, files]) => files.map((file) => escapeRegex(`${module}/${file}`)))
  .join('|')
const moduleBoundary: Restriction = {
  regex: `^@modules/(?!(?:${MODULE_PUBLIC_ALT})$).+`,
  message: 'Only import a public entry of another module (MODULE_PUBLIC in eslint.config.ts, ADR 0003).',
}
// Trong module `m`: alias tới chính `m` được tự do, module khác chỉ qua public entry.
const moduleBoundaryFor = (module: string): Restriction => ({
  ...moduleBoundary,
  regex: `^@modules/(?!${module}/)(?!(?:${MODULE_PUBLIC_ALT})$).+`,
})
/** Public entry là endpoint (`lib/api/`) của module khác `module`: chỉ được `import type` (ADR 0005). */
const moduleTypeOnly = (module?: string): Restriction => ({
  group: Object.entries(MODULE_PUBLIC)
    .filter(([owner]) => owner !== module)
    .flatMap(([owner, files]) =>
      files
        .filter((file) => file.startsWith('lib/api/') && !file.endsWith('.pending-api'))
        .map((file) => `@modules/${owner}/${file}`),
    ),
  allowTypeImports: true,
  message: "Another module's endpoint is type-only: use `import type`, or its public query (ADR 0005).",
})
const anyModuleTypeOnly = moduleTypeOnly()
const noGenerated: Restriction = {
  group: ['@shared/api/generated', '@shared/api/generated/**'],
  message: 'Generated API types stay in shared/api and Backend endpoints; use the types an endpoint exports (ADR 0005).',
}
const noApiCoreUpward: Restriction = {
  group: [
    '@app/*',
    '@app/**',
    '@layouts/*',
    '@layouts/**',
    '@modules/*',
    '@modules/**',
    '@shared/components/*',
    '@shared/components/**',
    '@shared/composables/*',
    '@shared/composables/**',
  ],
  message: 'shared/api/ is the Backend core: it must not import app/, layouts/, modules/ or shared UI (ADR 0005).',
}
/**
 * Public entry của lõi gọi Backend = allowlist đường dẫn file (không đuôi; kết thúc bằng `/` là mọi file trong thư
 * mục), tính từ `@shared/api/` (client, errors, session, generated). Mọi nơi dùng được API_CORE_PUBLIC; một số nơi có
 * thêm quyền riêng qua apiCoreBoundary([...]). Bên trong shared/api/ import tự do. Endpoint nằm ở lib/api/ của module
 * sở hữu, do MODULE_PUBLIC quyết định (ADR 0005).
 */
export const API_CORE_PUBLIC = ['errors/apiError', 'errors/errorCode']
/** Quyền riêng của module (ngoài API_CORE_PUBLIC): modules/auth điều phối login/logout qua session (ADR 0002). */
export const MODULE_API_CORE_EXTRA: Record<string, string[]> = { auth: ['session/session'] }
// File test được thêm `session/session` (dựng session giả), chốt khi triage issue 03.
const TEST_API_CORE_EXTRA = ['session/session']

const apiCoreRegex = (entries: string[]) => {
  const alternatives = entries.map((entry) => (entry.endsWith('/') ? `${escapeRegex(entry)}.+` : escapeRegex(entry)))
  const allowed = `(?:${alternatives.join('|')})$`
  return `^@shared/api/(?!${allowed}).+`
}
/** Bản cho file test của từng rule lõi; toFlatConfig thay rule bằng bản này ở block test. */
const TEST_VARIANT = new Map<Restriction, Restriction>()
const apiCoreBoundary = (extra: string[] = []): Restriction => {
  // generated/ do noGenerated quyết định riêng (DTO), allowlist này không chặn trùng.
  const base = [...API_CORE_PUBLIC, 'generated/', ...extra]
  const message = 'Only import a public entry of shared/api (API_CORE_PUBLIC in eslint.config.ts, ADR 0005).'
  const rule = { regex: apiCoreRegex(base), message }
  TEST_VARIANT.set(rule, { regex: apiCoreRegex([...base, ...TEST_API_CORE_EXTRA]), message })
  return rule
}
const apiCorePublic = apiCoreBoundary()
// app/runtime.ts dựng runtime: tạo HTTP client, nối session (ADR 0002, Q13/Q17).
const apiCoreForRuntime = apiCoreBoundary(['client/httpClient', 'session/session'])
// app/providers và shared/ hiển thị/xử lý lỗi theo policy; module thì không đọc policy.
const apiCoreForErrorPolicy = apiCoreBoundary(['errors/errorPolicy'])

// Phần gọi Backend (endpoint của module, client, session); type endpoint export vẫn lấy được (ADR 0003: type đi theo owner).
const BACKEND_CALLS = [
  '@modules/*/lib/api/*',
  '@modules/*/lib/api/**',
  '@shared/api/client/*',
  '@shared/api/client/**',
  '@shared/api/session/*',
  '@shared/api/session/**',
]
const modulePresentational: Restriction = {
  group: [
    '@modules/**/composables',
    '@modules/**/composables/**',
    '@modules/**/queries',
    '@modules/**/queries/**',
    '@modules/**/stores',
    '@modules/**/stores/**',
    '@modules/**/*.pending-api',
    'vue-router',
  ],
  message:
    'components/ are presentational: props/emits only, no query/store/composable/router/Backend calls (ADR 0001).',
}
// Component được lấy type của endpoint (model trả về), không được gọi endpoint/client/session.
const modulePresentationalBackend: Restriction = {
  group: BACKEND_CALLS,
  allowTypeImports: true,
  message: 'components/ are presentational: no Backend calls; `import type` from an endpoint is fine (ADR 0001, 0003).',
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
  message: 'modules/ must not import layouts/.',
}
const noUpper: Restriction = {
  group: ['@app/*', '@app/**', '@layouts/*', '@layouts/**', '@modules/*', '@modules/**'],
  message: 'shared/ must not import app/, layouts/, modules/.',
}
// UI dùng chung (component, composable); tầng đáy và hạ tầng không được phụ thuộc vào đây.
const SHARED_UI = ['@shared/components/*', '@shared/components/**', '@shared/composables/*', '@shared/composables/**']
const libIsBottom: Restriction = {
  group: SHARED_UI,
  message: 'shared/form, shared/formatting are bottom layers: must not import components/ or composables/ (§A).',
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
// Chỉ router được import `<module>/<x>.routes`.
const moduleBoundaryForRoutes: Restriction = {
  ...moduleBoundary,
  regex: String.raw`^@modules/(?!(?:${MODULE_PUBLIC_ALT}|[^/]+/[^/]+\.routes)$).+`,
}

type Boundary = { files: string[]; forbid: Restriction[]; name: string }

/**
 * Bốn dòng cho một module: chung; lib/api/ (endpoint, DTO ok); lib/components/ (presentational); lib/api/<module>.pending-api.ts gọi endpoint chưa có
 * trong API Contract qua HTTP client cho tới khi Backend công bố Contract (ADR 0004). Dòng sau thay dòng chung.
 */
const moduleRows = (module: string): Boundary[] => {
  const extra = MODULE_API_CORE_EXTRA[module] ?? []
  const owner = [moduleBoundaryFor(module), moduleTypeOnly(module), noApp, noLayouts]
  const common = [...owner, noGenerated]
  const base = [...common, apiCoreBoundary(extra)]
  return [
    { name: `modules/${module}`, files: [`src/modules/${module}/**/*.{ts,vue}`], forbid: base },
    {
      // Endpoint và mapper của module (ADR 0005): dùng Generated API và client của shared/api.
      name: `modules/${module}/lib/api (DTO ok)`,
      files: [`src/modules/${module}/lib/api/**/*.ts`],
      forbid: [...owner, apiCoreBoundary(['client/', ...extra])],
    },
    {
      name: `modules/${module}/lib/components`,
      files: [`src/modules/${module}/lib/components/**/*.{ts,vue}`],
      forbid: [...base, modulePresentational, modulePresentationalBackend],
    },
    {
      name: `modules/${module}/lib/api/*.pending-api`,
      files: [`src/modules/${module}/lib/api/*.pending-api.ts`],
      forbid: [...common, apiCoreBoundary(['client/httpClient', ...extra])],
    },
  ]
}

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
    forbid: [moduleBoundary, anyModuleTypeOnly, noGenerated, apiCorePublic],
  },
  {
    name: 'app',
    files: ['src/app/**/*.{ts,vue}'],
    forbid: [moduleBoundary, anyModuleTypeOnly, noGenerated, apiCorePublic],
  },
  {
    // runtime dựng auth API cho refresh của session (ADR 0002): được gọi endpoint của auth, endpoint khác chỉ type.
    name: 'app/runtime',
    files: ['src/app/runtime.ts'],
    forbid: [moduleBoundary, moduleTypeOnly('auth'), noGenerated, apiCoreForRuntime],
  },
  {
    name: 'app/providers',
    files: ['src/app/providers/**/*.ts'],
    forbid: [moduleBoundary, anyModuleTypeOnly, noGenerated, noRuntime, apiCoreForErrorPolicy],
  },
  {
    name: 'layouts',
    files: ['src/layouts/**/*.{ts,vue}'],
    forbid: [moduleBoundary, anyModuleTypeOnly, noApp, noGenerated, apiCorePublic],
  },
  ...MODULES.flatMap(moduleRows),
  {
    name: 'i18n',
    files: ['src/i18n/**/*.ts'],
    forbid: [noUpper, noGenerated, apiCorePublic, noSharedUiInI18n],
  },
  {
    name: 'shared',
    files: ['src/shared/**/*.{ts,vue}'],
    forbid: [noUpper, noGenerated, apiCoreForErrorPolicy],
  },
  {
    name: 'shared/components',
    files: ['src/shared/components/**/*.{ts,vue}'],
    forbid: [noUpper, noGenerated, apiCoreForErrorPolicy, noHttpInSharedUi],
  },
  {
    name: 'shared helpers (form, formatting)',
    files: ['src/shared/form/**/*.ts', 'src/shared/formatting/**/*.ts'],
    forbid: [noUpper, noGenerated, apiCoreForErrorPolicy, libIsBottom],
  },
  {
    // Lõi gọi Backend (ADR 0005): dùng generated, không biết endpoint (nằm ở modules/) hay nghiệp vụ.
    name: 'shared/api (DTO ok)',
    files: ['src/shared/api/**/*.ts'],
    forbid: [noApiCoreUpward],
  },
  {
    name: 'router routes',
    files: ['src/app/router/routes.ts'],
    forbid: [moduleBoundaryForRoutes, anyModuleTypeOnly, noGenerated, apiCorePublic],
  },
]

const TEST_FILES = ['**/*.spec.ts', 'src/testing/**']
// TEST_FILES thu về file .ts (thư mục `src/testing/**` thành mọi file .ts bên trong), cho block rule riêng của test.
const TEST_TS_FILES = TEST_FILES.map((glob) => (glob.endsWith('/**') ? `${glob}/*.ts` : glob))

/**
 * Chuyển bảng thành các block flat config. noParentImport và noTest áp cho MỌI dòng nên thêm ở đây,
 * không lặp trong bảng. Mỗi dòng sinh 2 block: code thường, và file test (giao `files` × TEST_FILES)
 * không có noTest và rule lõi đổi sang TEST_VARIANT — test được import @testing/* và session.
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

// ── Cú pháp bị cấm (no-restricted-syntax) ────────────────────────────────────────────────────────────

type SyntaxRestriction = { message: string; selector: string }
/** import() động và vi.mock()/vi.importActual() cũng phải dùng alias, không dùng ../ */
const noDynamicParentImport: SyntaxRestriction[] = [
  {
    selector: `ImportExpression[source.value=/${PARENT_PATH}/]`,
    message: 'Relative parent imports (../) are not allowed; use an alias (§N).',
  },
  {
    selector: `CallExpression[callee.object.name='vi'][arguments.0.value=/${PARENT_PATH}/]`,
    message: 'Relative parent paths (../) are not allowed in vi.*; use an alias (§N).',
  },
]
const NO_API_ERROR_CHECK =
  'Views only display errors: declare them in meta.errors and read useApiErrors() instead of isApiError (ADR 0006).'
const noApiErrorCheck: SyntaxRestriction[] = [
  { selector: "ImportSpecifier[imported.name='isApiError']", message: NO_API_ERROR_CHECK },
  { selector: "MemberExpression[property.name='isApiError']", message: NO_API_ERROR_CHECK },
]
const NO_ERROR_TOAST =
  'Views and their composables do not toast errors: declare them in meta.errors on the mutation (ADR 0006).'
/**
 * Cấm mọi lời gọi `x.error(...)` trừ `console`, lấy `error` ra khỏi notifier (destructure) và truyền
 * `notify.error` làm callback. Giới hạn: selector không lần theo được biến giữ `useNotify()`, nên khi không gọi mà
 * chỉ truyền thì chỉ bắt được `useNotify()` và biến tên `notify`/`notifier`; `const n = useNotify()` rồi
 * `{ onError: n.error }` lọt. Không cấm mọi `x.error` vì sẽ chặn cả `query.error`.
 */
const NOTIFIER_NAME = '/^notif(y|ier)$/'
const noErrorToast: SyntaxRestriction[] = [
  {
    selector:
      "CallExpression:matches([callee.property.name='error'], [callee.property.value='error'])[callee.object.name!='console']",
    message: NO_ERROR_TOAST,
  },
  {
    selector: `VariableDeclarator:matches([init.callee.name='useNotify'], [init.name=${NOTIFIER_NAME}]) > ObjectPattern > Property[key.name='error']`,
    message: NO_ERROR_TOAST,
  },
  {
    selector: `MemberExpression:matches([object.callee.name='useNotify'], [object.name=${NOTIFIER_NAME}]):matches([property.name='error'], [property.value='error']):not(CallExpression > .callee)`,
    message: NO_ERROR_TOAST,
  },
]

const SUFFIX = '?(.api|.mapper|.routes|.store|.schema|.types|.config|.factory|.generated|.d)?(.spec)'

// Thư mục đặt tên theo ADR 0001. Phần còn lại (assets/, e2e/, scripts/) giữ quy ước cũ.
const NEW_ROOTS = [
  'app',
  'layouts',
  'modules',
  'i18n',
  'testing',
  'pwa',
  'styles',
  'shared/api',
  'shared/components',
  'shared/composables',
  'shared/form',
  'shared/formatting',
  'shared/types',
]
const NEW_ROOT_GLOBS = NEW_ROOTS.map((root) => `src/${root}/**`)
// Vue: PascalCase. TS thường: camelCase + hậu tố vai trò viết thường; test của component giữ tên PascalCase.
const NEW_SUFFIX =
  '?(.api|.pending-api|.mapper|.routes|.store|.schema|.types|.config|.factory|.generated|.service|.constants|.d)?(.spec)'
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
      // Ảnh chụp và script nháp của lần kiểm giao diện (docs/supporting/guides/local-ui-check.md); đã có trong .gitignore.
      '.playwright-mcp/',
      'src/shared/api/generated/**',
      'commitlint.config.mjs',
      'scripts/git-policy.mjs',
      'scripts/git-policy.test.mjs',
      'scripts/check-pr-command.mjs',
      // Launcher hook thuần Node, nằm ngoài TypeScript project; được kiểm tra trong scripts/RunHook.spec.ts.
      'scripts/RunHook.cjs',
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
          internalPattern: ['^@(app|assets|i18n|layouts|modules|pwa|shared|testing)/'],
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
    files: ['src/**/*.{ts,vue}'],
    rules: { 'no-restricted-syntax': ['error', ...noDynamicParentImport] },
  },
  {
    // Hai block dưới THAY block trên cho file của chúng (hành vi flat config) nên kê lại noDynamicParentImport.
    files: ['src/**/*.vue'],
    rules: {
      'no-restricted-syntax': ['error', ...noDynamicParentImport, ...noApiErrorCheck, ...noErrorToast],
      // Rule lõi chỉ đọc <script>; bản của plugin vue đọc biểu thức trong <template>.
      'vue/no-restricted-syntax': ['error', ...noErrorToast],
    },
  },
  {
    // isApiError được phép ở đây: useAuth dùng nó để kết thúc phiên, không để hiển thị lỗi.
    files: ['src/modules/*/lib/composables/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: { 'no-restricted-syntax': ['error', ...noDynamicParentImport, ...noErrorToast] },
  },
  ...toFlatConfig(BOUNDARIES),
  prettier,
)
