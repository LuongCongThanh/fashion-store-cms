// @vitest-environment node
// Kiểm tra BẢNG RANH GIỚI (BOUNDARIES) chạy đúng — thay cho kiểm tay ở Step 2 (D41).
// lintText() lint một đoạn code giả như thể nó nằm ở `filePath` → không cần tạo file thật.
import { existsSync, readdirSync } from 'node:fs'

import { ESLint } from 'eslint'
import tseslint from 'typescript-eslint'
import { beforeAll, describe, expect, it } from 'vitest'

import { INTEGRATION_PUBLIC, MODULE_LIB_DIRS, MODULE_PUBLIC, MODULES } from './eslint.config.ts'

// lintText() dùng đường dẫn giả không thuộc tsconfig → tắt lint có type, chỉ kiểm rule cú pháp.
const eslint = new ESLint({ overrideConfig: tseslint.configs.disableTypeChecked })

// Lần lintText đầu nạp toàn bộ config và plugin (vài giây trên máy chậm). Nạp trước ở đây để chi phí đó
// không rơi vào một case ngẫu nhiên rồi chạm timeout 5 giây của case đó.
beforeAll(async () => {
  await eslint.lintText('', { filePath: 'src/main.ts' })
}, 60_000)

/** Trả true nếu dòng import này bị no-restricted-imports chặn khi đặt trong file `from`. */
async function isBlocked(from: string, importPath: string) {
  const code = `import '${importPath}'\n`
  const text = from.endsWith('.vue') ? `<script setup lang="ts">\n${code}</script>\n` : code
  const [result] = await eslint.lintText(text, { filePath: from })
  return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-imports')
}

// [file đặt code, đường import, có bị chặn không] — mỗi dòng là một ca ở Step 2
const CASES: [string, string, boolean][] = [
  ['src/layouts/AuthLayout.vue', '@features/customers/composables/UseOrderEditor', true],
  ['src/layouts/AuthLayout.vue', '@features/customers/schemas/X', true],
  ['src/layouts/AuthLayout.vue', '@features/customers/UseOrders', false],
  ['src/layouts/AuthLayout.vue', '@features/customers/types/Order.types', false],
  ['src/layouts/AuthLayout.vue', '@features/customers/views/OrderListView.vue', true],
  ['src/features/customers/views/OrderListView.vue', '../../colors/api/X', true],
  ['src/features/customers/views/OrderListView.vue', '../composables/UseOrderEditor', true],
  ['src/features/customers/views/OrderListView.vue', '..', true],
  ['src/features/customers/views/OrderListView.vue', '@features/customers/composables/UseOrderEditor', false],
  ['src/features/customers/views/OrderListView.vue', '@features/colors/api/Colors.api', true],
  ['src/features/customers/views/OrderListView.vue', '@features/colors/UseColors', false],
  ['src/features/customers/components/OrderTable.vue', '@features/customers/api/Orders.api', true],
  ['src/features/customers/components/OrderTable.vue', '@features/customers/composables', true],
  ['src/features/customers/components/OrderTable.vue', '@features/customers/schemas/OrderList.schema', false],
  ['src/app/providers/queryClient.ts', '../api/errors/ErrorPolicy', true],
  ['src/app/router/routes.ts', '@features/customers/views/OrderListView.vue', false],
  ['src/layouts/AuthLayout.vue', '../lib/api/client/HttpClient', true],
  ['src/layouts/AuthLayout.vue', '@integrations/backend/errors/apiError', false],
  ['src/testing/render.ts', '@app/runtime', false],
  ['src/features/customers/api/Orders.api.ts', '@app/runtime', true],
  ['src/layouts/components/AppHeader.vue', './UserMenu.vue', false],
  ['src/layouts/components/AppHeader.vue', '../AuthLayout.vue', true],
  ['src/layouts/components/UserMenu.vue', '@app/runtime', true],
  ['src/layouts/components/UserMenu.vue', '@shared/composables/useTheme', false],
  ['src/features/customers/composables/UseOrderEditor.ts', '@layouts/DashboardLayout.vue', true],
  ['src/shared/composables/useNotify.ts', '@features/customers/UseOrders', true],
  ['src/integrations/backend/client/httpClient.ts', '@shared/components/confirm/useConfirm', true],
  ['src/app/providers/queryClient.ts', '@integrations/backend/errors/errorPolicy', false],
  // Provider không import ngược composition root (issue 05a).
  ['src/app/providers/queryClient.ts', '@app/runtime', true],
  ['src/shared/components/feedback/ErrorState.vue', '@integrations/backend/client/httpClient', true],
  ['src/shared/components/feedback/ErrorState.vue', '@shared/composables/useNotify', false],
  ['src/features/customers/components/OrderTable.vue', '../api/Orders.api', true],
  ['src/features/customers/components/OrderTable.vue', 'vue-router', true],
  ['src/features/customers/views/OrderListView.vue', '@integrations/backend/generated/api.generated', true],
  ['src/features/customers/api/Orders.api.ts', '@integrations/backend/generated/api.generated', false],
  ['src/features/customers/views/OrderListView.vue', '@testing/render', true],
  ['src/features/customers/views/OrderListView.spec.ts', '@testing/render', false],
]

// Cây đích (ADR 0001/0003, issue 02): module, workflow lồng, integrations, testing và cũ/mới cùng chạy.
const MODULE_CASES: [string, string, boolean][] = [
  // Public entry = allowlist đường dẫn file
  ['src/layouts/components/UserMenu.vue', '@modules/auth/lib/composables/useAuth', false],
  ['src/layouts/components/UserMenu.vue', '@modules/auth/lib/stores/auth.store', true],
  ['src/layouts/navigation.ts', '@modules/auth/lib/types/permission.types', false],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/queries/useCategoriesQuery', false],
  // Model Danh mục ở endpoint (issue 08); categories không còn public entry types/
  ['src/modules/products/ProductListView.vue', '@integrations/backend/endpoints/categories.api', false],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/types/category.types', true],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/components/CategoryTree.vue', true],
  ['src/modules/products/ProductListView.vue', '@modules/categories', true],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/orders.pending-api', false],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/types/order.types', false],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/schemas/orderList.schema', true],
  // lib/<module>.pending-api.ts: gọi endpoint chưa có Contract qua HTTP client; component không gọi nó (ADR 0004)
  ['src/modules/orders/lib/orders.pending-api.ts', '@integrations/backend/client/httpClient', false],
  ['src/modules/orders/lib/orders.pending-api.ts', '@integrations/backend/session/session', true],
  ['src/modules/orders/lib/orders.pending-api.ts', '@integrations/backend/generated/api.generated', true],
  ['src/modules/orders/lib/orders.pending-api.ts', '@modules/products/lib/queries/useProductsQuery', true],
  ['src/modules/orders/lib/composables/useOrderList.ts', '@integrations/backend/client/httpClient', true],
  ['src/modules/orders/OrderListView.vue', '@modules/orders/lib/orders.pending-api', false],
  ['src/modules/orders/lib/components/OrderTable.vue', '@modules/orders/lib/orders.pending-api', true],
  ['src/modules/orders/lib/components/OrderTable.vue', '@modules/orders/lib/components/common/OrderStatusBadge.vue', false],
  ['src/features/customers/views/CustomerDetailView.vue', '@modules/orders/lib/orders.pending-api', false],
  ['src/features/customers/components/CustomerOrderTable.vue', '@modules/orders/lib/types/order.types', false],
  ['src/features/customers/views/CustomerDetailView.vue', '@modules/orders/lib/components/OrderTable.vue', true],
  // Trong chính module: tự do
  ['src/modules/auth/LoginView.vue', '@modules/auth/lib/stores/auth.store', false],
  ['src/modules/auth/LoginView.vue', '@modules/auth/lib/safeRedirect', false],
  // lib/ (ADR 0004): view ở gốc và file trong lib/ dùng tự do lib/ của chính module
  ['src/modules/products/lib/composables/useProductEditor.ts', '@modules/products/lib/types/product.types', false],
  ['src/modules/products/lib/composables/useProductEditor.ts', '@modules/products/lib/schemas/productList.schema', false],
  ['src/modules/products/ProductEditView.vue', '@modules/products/lib/components/common/ProductInfoForm.vue', false],
  ['src/modules/products/ProductEditView.vue', '@modules/products/lib/components/ProductVariants.vue', false],
  ['src/modules/products/lib/components/common/ProductInfoForm.vue', '@modules/products/lib/types/salePriceView.types', false],
  ['src/modules/products/lib/composables/useProductEditor.ts', '../schemas/productList.schema', true],
  // Module khác không vào lib/ ngoài allowlist, kể cả lib/components/common/
  ['src/modules/vouchers/VoucherListView.vue', '@modules/products/lib/components/common/ProductStatusBadge.vue', true],
  ['src/modules/vouchers/lib/composables/useVoucherEditor.ts', '@modules/products/lib/queries/useProductsQuery', true],
  ['src/modules/vouchers/lib/composables/useVoucherEditor.ts', '@modules/products/lib', true],
  ['src/modules/vouchers/lib/composables/useVoucherEditor.ts', '@modules/categories/lib/queries/useCategoriesQuery', false],
  ['src/layouts/navigation.ts', '@modules/auth/lib/stores/auth.store', true],
  // Đường dẫn trước ADR 0004 không còn là public entry
  ['src/layouts/components/UserMenu.vue', '@modules/auth/composables/useAuth', true],
  // components/ presentational
  ['src/modules/products/lib/components/ProductTable.vue', '@modules/products/lib/types/product.types', false],
  ['src/modules/products/lib/components/ProductTable.vue', '@modules/products/lib/composables/useProductList', true],
  ['src/modules/products/lib/components/ProductTable.vue', '@modules/products/lib/queries/useProductsQuery', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', '@modules/products/lib/stores/x.store', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', '@integrations/backend/endpoints/products.api', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', 'vue-router', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', '@modules/auth/lib/composables/useAuth', true],
  ['src/modules/roles/lib/components/common/PermissionMatrix.vue', '@integrations/backend/permission', false],
  ['src/modules/roles/lib/components/common/PermissionMatrix.vue', '@integrations/backend/session/session', true],
  // Route chỉ router import
  ['src/app/router/routes.ts', '@modules/products/products.routes', false],
  ['src/app/router/routes.ts', '@modules/products/products.routes', false],
  ['src/app/router/routes.ts', '@modules/products/ProductListView.vue', true],
  ['src/modules/customers/customers.routes.ts', '@modules/orders/orders.routes', true],
  // Generated API chỉ trong integrations/backend (và endpoint cũ còn ở features/*/api)
  ['src/modules/products/ProductListView.vue', '@integrations/backend/generated/api.generated', true],
  ['src/modules/products/ProductListView.vue', '@integrations/backend/endpoints/products.api', false],
  ['src/features/customers/views/OrderListView.vue', '@integrations/backend/generated/api.generated', true],
  ['src/features/customers/api/Orders.api.ts', '@integrations/backend/generated/api.generated', false],
  ['src/integrations/backend/endpoints/products.api.ts', '@integrations/backend/generated/api.generated', false],
  ['src/integrations/storage/storageUpload.ts', '@integrations/backend/generated/api.generated', true],
  ['src/shared/form/applyApiErrorToForm.ts', '@integrations/backend/generated/api.generated', true],
  // integrations/ không phụ thuộc ngược
  ['src/integrations/backend/client/httpClient.ts', '@modules/auth/lib/composables/useAuth', true],
  ['src/integrations/backend/client/httpClient.ts', '@features/customers/UseOrders', true],
  ['src/integrations/backend/client/httpClient.ts', '@app/runtime', true],
  ['src/integrations/backend/errors/errorPolicy.ts', '@shared/composables/useNotify', true],
  ['src/integrations/backend/errors/errorPolicy.ts', '@shared/components/feedback/ErrorState.vue', true],
  ['src/integrations/backend/session/session.ts', '@integrations/backend/client/httpClient', false],
  // app/ và layouts/
  ['src/modules/auth/composables/useAuth.ts', '@app/runtime', true],
  ['src/modules/auth/composables/useAuth.ts', '@layouts/DashboardLayout.vue', true],
  ['src/testing/render.ts', '@app/runtime', false],
  // testing/ chỉ cho test
  ['src/modules/auth/LoginView.vue', '@testing/render', true],
  ['src/app/router/guards.ts', '@testing/factories/user.factory', true],
  ['src/modules/auth/LoginView.spec.ts', '@testing/render', false],
  ['src/testing/renderFeature.ts', '@testing/render', false],
  // shared/
  ['src/shared/composables/useNotify.ts', '@modules/auth/lib/composables/useAuth', true],
  ['src/shared/components/feedback/ErrorState.vue', '@integrations/backend/client/httpClient', true],
  ['src/shared/components/feedback/ErrorState.vue', '@integrations/backend/session/session', true],
  ['src/shared/form/applyApiErrorToForm.ts', '@integrations/backend/errors/apiError', false],
  // Cũ/mới cùng chạy: module mới dùng feature cũ qua whitelist cũ, feature cũ dùng module mới qua allowlist
  ['src/modules/products/lib/composables/useProductEditor.ts', '@features/categories/UseCategories', false],
  ['src/modules/products/lib/composables/useProductEditor.ts', '@features/categories/api/Categories.api', true],
  ['src/features/customers/views/OrderListView.vue', '@modules/auth/lib/composables/useAuth', false],
  ['src/features/customers/views/OrderListView.vue', '@modules/auth/lib/stores/auth.store', true],
]

describe('ranh giới import (BOUNDARIES)', () => {
  it.each(CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })
})

describe('ranh giới import của cây đích (modules/integrations/testing)', () => {
  it.each(MODULE_CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })
})

// Public entry của integrations/backend (issue 03): allowlist chung và quyền riêng theo nơi import.
const INTEGRATION_CASES: [string, string, boolean][] = [
  // Mọi nơi: endpoints/, errors/apiError, errors/errorCode, permission
  ['src/features/customers/views/OrderListView.vue', '@integrations/backend/errors/apiError', false],
  ['src/layouts/navigation.ts', '@integrations/backend/permission', false],
  ['src/modules/products/ProductListView.vue', '@integrations/backend/endpoints/products.api', false],
  ['src/modules/products/ProductListView.vue', '@integrations/backend/errors/errorCode', false],
  // Phần riêng tư
  ['src/features/customers/views/OrderListView.vue', '@integrations/backend/client/httpClient', true],
  ['src/modules/products/ProductListView.vue', '@integrations/backend/mappers/product.mapper', true],
  ['src/modules/products/ProductListView.vue', '@integrations/backend/session/session', true],
  ['src/layouts/navigation.ts', '@integrations/backend/errors/errorPolicy', true],
  // app/ dựng runtime
  ['src/app/runtime.ts', '@integrations/backend/client/httpClient', false],
  ['src/app/runtime.ts', '@integrations/backend/session/session', false],
  ['src/app/providers/errorHandling.ts', '@integrations/backend/errors/errorPolicy', false],
  ['src/app/runtime.ts', '@integrations/backend/session/session.store', true],
  ['src/app/router/routes.ts', '@integrations/backend/client/httpClient', true],
  ['src/app/router/guards.ts', '@integrations/backend/session/session', true],
  ['src/app/runtime.ts', '@integrations/backend/errors/errorPolicy', true],
  ['src/app/providers/errorHandling.ts', '@integrations/backend/client/httpClient', true],
  // i18n/ là hạ tầng: không import tầng trên hay UI dùng chung
  ['src/i18n/i18n.ts', '@app/runtime', true],
  ['src/i18n/i18n.ts', '@modules/auth/lib/composables/useAuth', true],
  ['src/i18n/i18n.ts', '@features/customers/UseOrders', true],
  ['src/i18n/i18n.ts', '@layouts/AuthLayout.vue', true],
  ['src/i18n/i18n.ts', '@shared/composables/useNotify', true],
  ['src/i18n/i18n.ts', '@shared/formatting/format', false],
  ['src/i18n/i18n.spec.ts', '@testing/render', false],
  // shared/ đọc error policy, không gọi HTTP
  ['src/shared/composables/useNotify.ts', '@integrations/backend/errors/errorPolicy', false],
  ['src/shared/components/feedback/ErrorState.vue', '@integrations/backend/errors/errorPolicy', false],
  ['src/shared/composables/useNotify.ts', '@integrations/backend/client/httpClient', true],
  // shared/form, shared/formatting là tầng đáy
  ['src/shared/formatting/format.ts', '@shared/composables/useNotify', true],
  ['src/shared/form/applyApiErrorToForm.ts', '@shared/components/feedback/ErrorState.vue', true],
  ['src/shared/form/applyApiErrorToForm.ts', '@integrations/backend/errors/apiError', false],
  ['src/shared/formatting/format.ts', '@modules/auth/lib/composables/useAuth', true],
  // module không đọc error policy; riêng auth dùng session
  ['src/modules/products/lib/composables/useProductEditor.ts', '@integrations/backend/errors/errorPolicy', true],
  ['src/modules/auth/composables/useAuth.ts', '@integrations/backend/session/session', false],
  ['src/modules/auth/composables/useAuth.ts', '@integrations/backend/session/session.store', true],
  // Endpoint cũ gọi HTTP client
  ['src/features/customers/api/Orders.api.ts', '@integrations/backend/client/httpClient', false],
  ['src/features/customers/api/Orders.api.ts', '@integrations/backend/session/session', true],
  // Bên trong integrations: tự do. File test: thêm session/session, phần riêng khác vẫn chặn
  ['src/integrations/backend/client/httpClient.ts', '@integrations/backend/errors/apiError', false],
  ['src/integrations/backend/client/httpClient.spec.ts', '@integrations/backend/session/session.store', false],
  ['src/testing/render.ts', '@integrations/backend/session/session', false],
  ['src/modules/auth/composables/useAuth.spec.ts', '@integrations/backend/session/session', false],
  ['src/modules/auth/lib/components/LoginForm.vue', '@integrations/backend/session/session', true],
  ['src/features/customers/Orders.routes.ts', '@integrations/backend/session/session', true],
  ['src/testing/render.ts', '@integrations/backend/session/session.store', true],
  ['src/modules/auth/composables/useAuth.spec.ts', '@integrations/backend/client/httpClient', true],
  ['src/modules/products/ProductListView.spec.ts', '@integrations/backend/mappers/product.mapper', true],
]

describe('public entry của integrations/backend', () => {
  it.each(INTEGRATION_CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })

  it('allowlist dạng đường dẫn file trỏ tới file có thật', () => {
    const missing = INTEGRATION_PUBLIC.filter((entry) => !entry.endsWith('/')).filter(
      (entry) => !existsSync(new URL(`./src/integrations/backend/${entry}.ts`, import.meta.url)),
    )
    expect(missing).toEqual([])
  })
})

describe('MODULES, cây lib/ và MODULE_PUBLIC khớp thư mục thật (ADR 0004)', () => {
  const modulesDir = new URL('./src/modules/', import.meta.url)
  const entriesIn = (url: URL) => (existsSync(url) ? readdirSync(url, { withFileTypes: true }) : [])
  const dirsIn = (url: URL) =>
    entriesIn(url)
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)

  it('mọi thư mục trong src/modules đã khai báo trong MODULES', () => {
    expect(dirsIn(modulesDir).filter((name) => !MODULES.includes(name))).toEqual([])
  })

  it('gốc module chỉ có lib/, *View.vue, *View.spec.ts và <module>.routes.ts', () => {
    const misplaced = MODULES.flatMap((module) =>
      entriesIn(new URL(`${module}/`, modulesDir))
        .filter((entry) =>
          entry.isDirectory()
            ? entry.name !== 'lib'
            : !/View(\.spec\.ts|\.vue)$/.test(entry.name) && entry.name !== `${module}.routes.ts`,
        )
        .map((entry) => `${module}/${entry.name}`),
    )
    expect(misplaced).toEqual([])
  })

  it('lib/ chỉ có thư mục vai trò; common/ chỉ có trong lib/components/ và không lồng thêm', () => {
    const problems = MODULES.flatMap((module) => {
      const lib = new URL(`${module}/lib/`, modulesDir)
      const roles = dirsIn(lib)
        .filter((name) => !MODULE_LIB_DIRS.includes(name))
        .map((name) => `${module}/lib/${name}`)
      const nested = MODULE_LIB_DIRS.flatMap((role) =>
        dirsIn(new URL(`${role}/`, lib))
          .filter((name) => !(role === 'components' && name === 'common'))
          .map((name) => `${module}/lib/${role}/${name}`),
      )
      const inCommon = dirsIn(new URL('components/common/', lib)).map((name) => `${module}/lib/components/common/${name}`)
      return [...roles, ...nested, ...inCommon]
    })
    expect(problems).toEqual([])
  })

  it('public entry thuộc module đã khai báo và trỏ tới file có thật khi module đã chuyển', () => {
    const problems = Object.entries(MODULE_PUBLIC).flatMap(([module, files]) => {
      if (!MODULES.includes(module)) return [`${module}: chưa khai báo trong MODULES`]
      if (!existsSync(new URL(`${module}/`, modulesDir))) return []
      return files
        .filter((file) => !existsSync(new URL(`${module}/${file}.ts`, modulesDir)))
        .map((file) => `${module}/${file}.ts không tồn tại`)
    })
    expect(problems).toEqual([])
  })
})

describe('components/ lấy type của endpoint nhưng không gọi Backend', () => {
  const blocked = async (line: string) => {
    const [result] = await eslint.lintText(`<script setup lang="ts">\n${line}\n</script>\n`, {
      filePath: 'src/modules/products/lib/components/common/ProductStatusBadge.vue',
    })
    return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-imports')
  }

  it.each([
    ["import type { ProductStatus } from '@integrations/backend/endpoints/products.api'", false],
    ["import { useProductsApi } from '@integrations/backend/endpoints/products.api'", true],
    // client/ không phải public entry của integrations/backend, kể cả type
    ["import type { HttpClient } from '@integrations/backend/client/httpClient'", true],
    ["import { useHttpClient } from '@integrations/backend/client/httpClient'", true],
    ["import type { X } from '@modules/products/lib/queries/useProductQuery'", true],
  ])('%s → chặn=%s', async (line, isBlocked) => {
    expect(await blocked(line)).toBe(isBlocked)
  })
})

describe('import động / vi.* không dùng ../', () => {
  const lint = async (code: string) => {
    const [result] = await eslint.lintText(code, { filePath: 'src/features/customers/views/X.spec.ts' })
    return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-syntax')
  }

  it.each([
    ["void import('../api/Orders.api')\n", true],
    ["vi.mock('../api/Orders.api')\n", true],
    ["void import('@features/customers/api/Orders.api')\n", false],
    ["vi.mock('@features/customers/api/Orders.api')\n", false],
  ])('%s → chặn=%s', async (code, blocked) => {
    expect(await lint(code)).toBe(blocked)
  })
})

describe('hook use* trong components/', () => {
  it('chặn gọi hook use* nhưng cho lấy component từ Use*.ts', async () => {
    const code = (name: string) =>
      `<script setup lang="ts">\nimport { ${name} } from '@features/customers/UseOrders'\n</script>\n`
    const blocked = async (name: string) => {
      const [result] = await eslint.lintText(code(name), {
        filePath: 'src/features/customers/components/OrderFilters.vue',
      })
      return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-imports')
    }
    expect(await blocked('useOrdersQuery')).toBe(true)
    expect(await blocked('OrderSelector')).toBe(false)
  })
})

describe('đặt tên file', () => {
  it('báo lỗi tên file kebab-case trong src/', async () => {
    const [result] = await eslint.lintText('export {}\n', { filePath: 'src/foo-bar.ts' })
    expect(result?.messages.some((m) => m.ruleId === 'check-file/filename-naming-convention')).toBe(true)
  })

  it('chấp nhận PascalCase kèm hậu tố hợp lệ', async () => {
    const [result] = await eslint.lintText('export {}\n', {
      filePath: 'src/features/customers/api/Order.mapper.ts',
    })
    expect(result?.messages.some((m) => m.ruleId?.startsWith('check-file/'))).toBe(false)
  })
})

describe('đặt tên ở cây đích (ADR 0001)', () => {
  /** Trả rule check-file bị vi phạm (rỗng nếu tên hợp lệ). */
  const namingErrors = async (filePath: string) => {
    const text = filePath.endsWith('.vue') ? '<script setup lang="ts"></script>\n' : 'export {}\n'
    const [result] = await eslint.lintText(text, { filePath })
    return (result?.messages ?? []).filter((m) => m.ruleId?.startsWith('check-file/')).map((m) => m.ruleId)
  }

  it.each([
    'src/modules/products/ProductListView.vue',
    'src/modules/products/ProductListView.spec.ts',
    'src/modules/products/lib/composables/useProductEditor.ts',
    'src/modules/auth/composables/useAuth.spec.ts',
    'src/modules/products/schemas/product.schema.ts',
    'src/modules/products/lib/types/salePrice.types.ts',
    'src/modules/products/products.routes.ts',
    'src/modules/categories/schemas/categoryTree.ts',
    'src/modules/products/lib/services/storageUpload.service.ts',
    'src/modules/products/lib/imageUpload.constants.ts',
    'src/modules/orders/lib/orders.pending-api.ts',
    'src/modules/products/lib/components/common/ProductInfoForm.vue',
    'src/integrations/backend/client/httpClient.ts',
    'src/integrations/backend/session/session.store.ts',
    'src/app/router/guards.ts',
    'src/app/router/routeMeta.d.ts',
    'src/app/views/cmsRouting.spec.ts',
    'src/layouts/navigation.ts',
    'src/layouts/AuthLayout.vue',
    'src/testing/factories/user.factory.ts',
    'src/i18n/i18n.ts',
  ])('chấp nhận %s', async (filePath) => {
    expect(await namingErrors(filePath)).toEqual([])
  })

  it.each([
    ['src/modules/products/productListView.vue', 'check-file/filename-naming-convention'],
    ['src/modules/products/schemas/Product.schema.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/schemas/product.Schema.ts', 'check-file/filename-naming-convention'],
    ['src/integrations/backend/client/HttpClient.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/composables/UseProductEditor.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/composables/productEditor.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/salePrices/salePrice.types.ts', 'check-file/folder-naming-convention'],
    ['src/modules/products/lib/SalePrices/salePrice.types.ts', 'check-file/folder-naming-convention'],
    ['src/modules/auth/composables/useAuth.test.ts', 'check-file/filename-naming-convention'],
    ['src/integrations/backend/client/httpClient.test.ts', 'check-file/filename-naming-convention'],
    ['src/app/router/Guards.ts', 'check-file/filename-naming-convention'],
    ['src/layouts/Navigation.ts', 'check-file/filename-naming-convention'],
  ])('báo lỗi %s', async (filePath, rule) => {
    expect(await namingErrors(filePath)).toContain(rule)
  })

  it('cây cũ giữ quy ước hiện hành trong giai đoạn migration', async () => {
    expect(await namingErrors('src/features/customers/api/order.mapper.ts')).toContain(
      'check-file/filename-naming-convention',
    )
    expect(await namingErrors('src/features/product-editor/views/X.vue')).toContain(
      'check-file/folder-naming-convention',
    )
    expect(await namingErrors('src/features/customers/api/Order.mapper.ts')).toEqual([])
  })

  it('thư mục shared đã đổi tên theo quy ước cây đích', async () => {
    expect(await namingErrors('src/shared/formatting/format.ts')).toEqual([])
    expect(await namingErrors('src/shared/components/table/sortHeader.ts')).toEqual([])
    expect(await namingErrors('src/shared/components/table/DataTable.vue')).toEqual([])
    expect(await namingErrors('src/shared/formatting/Format.ts')).toContain('check-file/filename-naming-convention')
    expect(await namingErrors('src/shared/components/table/SortHeader.ts')).toContain(
      'check-file/filename-naming-convention',
    )
    expect(await namingErrors('src/shared/types/Pagination.types.ts')).toContain('check-file/filename-naming-convention')
    expect(await namingErrors('src/shared/composables/useNotify.ts')).toEqual([])
    expect(await namingErrors('src/shared/composables/UseNotify.ts')).toContain('check-file/filename-naming-convention')
  })
})
