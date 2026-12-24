// @vitest-environment node
// Kiểm tra BẢNG RANH GIỚI (BOUNDARIES) chạy đúng — thay cho kiểm tay ở Step 2 (D41).
// lintText() lint một đoạn code giả như thể nó nằm ở `filePath` → không cần tạo file thật.
import { existsSync, readdirSync } from 'node:fs'

import { ESLint } from 'eslint'
import tseslint from 'typescript-eslint'
import { beforeAll, describe, expect, it } from 'vitest'

import { API_CORE_PUBLIC, MODULE_LIB_DIRS, MODULE_PUBLIC, MODULES } from './eslint.config.ts'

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
  ['src/app/providers/queryClient.ts', '../api/errors/ErrorPolicy', true],
  ['src/layouts/AuthLayout.vue', '../lib/api/client/HttpClient', true],
  ['src/layouts/AuthLayout.vue', '@shared/api/errors/apiError', false],
  ['src/testing/render.ts', '@app/runtime', false],
  ['src/layouts/components/AppHeader.vue', './UserMenu.vue', false],
  ['src/layouts/components/AppHeader.vue', '../AuthLayout.vue', true],
  ['src/layouts/components/UserMenu.vue', '@app/runtime', true],
  ['src/layouts/components/UserMenu.vue', '@shared/composables/useTheme', false],
  ['src/shared/api/client/httpClient.ts', '@shared/components/confirm/useConfirm', true],
  ['src/app/providers/queryClient.ts', '@shared/api/errors/errorPolicy', false],
  // Provider không import ngược composition root (issue 05a).
  ['src/app/providers/queryClient.ts', '@app/runtime', true],
  ['src/shared/components/feedback/ErrorState.vue', '@shared/api/client/httpClient', true],
  ['src/shared/components/feedback/ErrorState.vue', '@shared/composables/useNotify', false],
]

// Cây đích (ADR 0001/0003, issue 02): module, workflow lồng, shared/api, testing.
const MODULE_CASES: [string, string, boolean][] = [
  // Public entry = allowlist đường dẫn file
  ['src/layouts/components/UserMenu.vue', '@modules/auth/lib/composables/useAuth', false],
  ['src/layouts/components/UserMenu.vue', '@modules/auth/lib/stores/auth.store', true],
  ['src/layouts/navigation.ts', '@modules/auth/lib/types/permission.types', false],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/queries/useCategoriesQuery', false],
  // Model Danh mục ở endpoint (issue 08); categories không còn public entry types/
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/api/categories.api', true],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/types/category.types', true],
  ['src/modules/products/ProductListView.vue', '@modules/categories/lib/components/CategoryTree.vue', true],
  ['src/modules/products/ProductListView.vue', '@modules/categories', true],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/api/orders.pending-api', false],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/types/order.types', false],
  ['src/modules/customers/CustomerDetailView.vue', '@modules/orders/lib/schemas/orderList.schema', true],
  ['src/modules/customers/lib/components/CustomerOrderTable.vue', '@modules/orders/lib/types/order.types', false],
  ['src/modules/customers/lib/components/CustomerOrderTable.vue', '@modules/orders/lib/api/orders.pending-api', true],
  // Dashboard (issue 01-12): query public của inventory; badge trạng thái Đơn hàng mở qua entry `.vue`
  ['src/modules/dashboard/lib/composables/useDashboardLists.ts', '@modules/inventory/lib/api/inventory.pending-api', false],
  ['src/modules/dashboard/lib/components/LowStockList.vue', '@modules/inventory/lib/types/inventory.types', false],
  ['src/modules/dashboard/DashboardView.vue', '@modules/inventory/lib/schemas/inventory.schema', true],
  ['src/modules/dashboard/DashboardView.vue', '@modules/inventory/lib/components/StockTable.vue', true],
  ['src/modules/dashboard/DashboardView.vue', '@modules/orders/lib/components/common/OrderStatusBadge.vue', false],
  ['src/modules/dashboard/DashboardView.vue', '@modules/orders/lib/components/common/PaymentStatusBadge.vue', true],
  // lib/api/<module>.pending-api.ts: gọi endpoint chưa có Contract qua HTTP client; component không gọi nó (ADR 0004, 0005)
  ['src/modules/orders/lib/api/orders.pending-api.ts', '@shared/api/client/httpClient', false],
  ['src/modules/orders/lib/api/orders.pending-api.ts', '@shared/api/session/session', true],
  ['src/modules/orders/lib/api/orders.pending-api.ts', '@shared/api/client/contractClient', true],
  ['src/modules/orders/lib/api/orders.pending-api.ts', '@shared/api/generated/api.generated', true],
  ['src/modules/orders/lib/api/orders.pending-api.ts', '@modules/products/lib/queries/useProductsQuery', true],
  ['src/modules/orders/lib/composables/useOrderList.ts', '@shared/api/client/httpClient', true],
  ['src/modules/orders/OrderListView.vue', '@modules/orders/lib/api/orders.pending-api', false],
  ['src/modules/orders/lib/components/OrderTable.vue', '@modules/orders/lib/api/orders.pending-api', true],
  ['src/modules/orders/lib/components/OrderTable.vue', '@modules/orders/lib/components/common/OrderStatusBadge.vue', false],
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
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', '@modules/products/lib/api/products.api', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', 'vue-router', true],
  ['src/modules/products/lib/components/common/ProductStatusBadge.vue', '@modules/auth/lib/composables/useAuth', true],
  ['src/modules/orders/lib/components/common/OrderStatusBadge.vue', '@modules/auth/lib/types/permission.types', false],
  ['src/modules/orders/lib/components/common/OrderStatusBadge.vue', '@shared/api/session/session', true],
  // Route chỉ router import
  ['src/app/router/routes.ts', '@modules/products/products.routes', false],
  ['src/app/router/routes.ts', '@modules/products/products.routes', false],
  ['src/app/router/routes.ts', '@modules/products/ProductListView.vue', true],
  ['src/modules/customers/customers.routes.ts', '@modules/orders/orders.routes', true],
  // Generated API chỉ trong shared/api và endpoint/mapper (ADR 0005)
  ['src/modules/products/ProductListView.vue', '@shared/api/generated/api.generated', true],
  ['src/modules/products/ProductListView.vue', '@modules/products/lib/api/products.api', false],
  ['src/modules/products/lib/api/products.api.ts', '@shared/api/generated/api.generated', false],
  ['src/modules/products/lib/queries/useProductsQuery.ts', '@shared/api/generated/api.generated', true],
  ['src/modules/vouchers/lib/api/vouchers.api.ts', '@shared/api/generated/api.generated', false],
  ['src/modules/auth/lib/types/permission.types.ts', '@shared/api/generated/api.generated', true],
  ['src/shared/form/focusFirstError.ts', '@shared/api/generated/api.generated', true],
  // shared/api không phụ thuộc ngược; lõi không biết endpoint (ADR 0005)
  ['src/shared/api/client/httpClient.ts', '@shared/api/generated/api.generated', false],
  ['src/shared/api/session/session.ts', '@modules/auth/lib/api/auth.api', true],
  ['src/shared/api/errors/errorPolicy.ts', '@modules/auth/lib/api/auth.mapper', true],
  ['src/shared/api/client/httpClient.ts', '@modules/auth/lib/types/permission.types', true],
  ['src/modules/products/lib/api/products.api.ts', '@shared/api/client/contractClient', false],
  ['src/modules/products/lib/queries/useProductsQuery.ts', '@shared/api/client/contractClient', true],
  ['src/shared/api/client/httpClient.ts', '@modules/auth/lib/composables/useAuth', true],
  ['src/shared/api/client/httpClient.ts', '@app/runtime', true],
  ['src/shared/api/errors/errorPolicy.ts', '@shared/composables/useNotify', true],
  ['src/shared/api/errors/errorPolicy.ts', '@shared/components/feedback/ErrorState.vue', true],
  ['src/shared/api/session/session.ts', '@shared/api/client/httpClient', false],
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
  ['src/shared/components/feedback/ErrorState.vue', '@shared/api/client/httpClient', true],
  ['src/shared/components/feedback/ErrorState.vue', '@shared/api/session/session', true],
  ['src/shared/form/focusFirstError.ts', '@shared/api/errors/apiError', false],
]

describe('ranh giới import (BOUNDARIES)', () => {
  it.each(CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })
})

describe('ranh giới import của cây đích (modules/shared/testing)', () => {
  it.each(MODULE_CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })
})

// Public entry của lõi shared/api và endpoint của module: allowlist chung và quyền riêng theo nơi import.
const API_CORE_CASES: [string, string, boolean][] = [
  // Mọi nơi: errors/apiError, errors/errorCode; endpoint của module khác chỉ qua MODULE_PUBLIC
  ['src/layouts/navigation.ts', '@modules/auth/lib/types/permission.types', false],
  ['src/app/runtime.ts', '@modules/auth/lib/api/auth.api', false],
  ['src/app/runtime.ts', '@modules/vouchers/lib/api/vouchers.api', true],
  ['src/modules/colors/lib/schemas/color.schema.ts', '@modules/auth/lib/api/auth.api', true],
  ['src/modules/vouchers/VoucherListView.vue', '@modules/vouchers/lib/api/vouchers.api', false],
  ['src/modules/products/ProductListView.vue', '@shared/api/errors/errorCode', false],
  // Phần riêng tư
  ['src/modules/vouchers/VoucherListView.vue', '@modules/products/lib/api/product.mapper', true],
  ['src/modules/products/ProductListView.vue', '@shared/api/session/session', true],
  ['src/layouts/navigation.ts', '@shared/api/errors/errorPolicy', true],
  // app/ dựng runtime
  ['src/app/runtime.ts', '@shared/api/client/httpClient', false],
  ['src/app/runtime.ts', '@shared/api/session/session', false],
  ['src/app/providers/errorHandling.ts', '@shared/api/errors/errorPolicy', false],
  ['src/app/runtime.ts', '@shared/api/session/session.store', true],
  ['src/app/router/routes.ts', '@shared/api/client/httpClient', true],
  ['src/app/router/guards.ts', '@shared/api/session/session', true],
  ['src/app/runtime.ts', '@shared/api/errors/errorPolicy', true],
  ['src/app/providers/errorHandling.ts', '@shared/api/client/httpClient', true],
  // i18n/ là hạ tầng: không import tầng trên hay UI dùng chung
  ['src/i18n/i18n.ts', '@app/runtime', true],
  ['src/i18n/i18n.ts', '@modules/auth/lib/composables/useAuth', true],
  ['src/i18n/i18n.ts', '@layouts/AuthLayout.vue', true],
  ['src/i18n/i18n.ts', '@shared/composables/useNotify', true],
  ['src/i18n/i18n.ts', '@shared/formatting/format', false],
  ['src/i18n/i18n.spec.ts', '@testing/render', false],
  // shared/ đọc error policy, không gọi HTTP
  ['src/shared/composables/useNotify.ts', '@shared/api/errors/errorPolicy', false],
  ['src/shared/components/feedback/ErrorState.vue', '@shared/api/errors/errorPolicy', false],
  ['src/shared/composables/useNotify.ts', '@shared/api/client/httpClient', true],
  // shared/form, shared/formatting là tầng đáy
  ['src/shared/formatting/format.ts', '@shared/composables/useNotify', true],
  ['src/shared/form/focusFirstError.ts', '@shared/components/feedback/ErrorState.vue', true],
  ['src/shared/form/focusFirstError.ts', '@shared/api/errors/apiError', false],
  ['src/shared/formatting/format.ts', '@modules/auth/lib/composables/useAuth', true],
  // module không đọc error policy; riêng auth dùng session
  ['src/modules/products/lib/composables/useProductEditor.ts', '@shared/api/errors/errorPolicy', true],
  ['src/modules/auth/composables/useAuth.ts', '@shared/api/session/session', false],
  ['src/modules/auth/composables/useAuth.ts', '@shared/api/session/session.store', true],
  // Bên trong shared/api: tự do. File test: thêm session/session, phần riêng khác vẫn chặn
  ['src/shared/api/client/httpClient.ts', '@shared/api/errors/apiError', false],
  ['src/shared/api/client/httpClient.spec.ts', '@shared/api/session/session.store', false],
  ['src/testing/render.ts', '@shared/api/session/session', false],
  ['src/modules/auth/composables/useAuth.spec.ts', '@shared/api/session/session', false],
  ['src/modules/auth/lib/components/LoginForm.vue', '@shared/api/session/session', true],
  ['src/testing/render.ts', '@shared/api/session/session.store', true],
  ['src/modules/auth/composables/useAuth.spec.ts', '@shared/api/client/httpClient', true],
  ['src/modules/vouchers/VoucherListView.spec.ts', '@modules/products/lib/api/product.mapper', true],
]

describe('public entry của shared/api', () => {
  it.each(API_CORE_CASES)('%s import %s → chặn=%s', async (from, path, blocked) => {
    expect(await isBlocked(from, path)).toBe(blocked)
  })

  it('allowlist dạng đường dẫn file trỏ tới file có thật', () => {
    const missing = API_CORE_PUBLIC.filter((entry) => !entry.endsWith('/')).filter(
      (entry) => !existsSync(new URL(`./src/shared/api/${entry}.ts`, import.meta.url)),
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
        .map((file) => (file.endsWith('.vue') ? file : `${file}.ts`))
        .filter((file) => !existsSync(new URL(`${module}/${file}`, modulesDir)))
        .map((file) => `${module}/${file} không tồn tại`)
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
    ["import type { ProductStatus } from '@modules/products/lib/api/products.api'", false],
    ["import { useProductsApi } from '@modules/products/lib/api/products.api'", true],
    // client/ không phải public entry của shared/api, kể cả type
    ["import type { HttpClient } from '@shared/api/client/httpClient'", true],
    ["import { useHttpClient } from '@shared/api/client/httpClient'", true],
    ["import type { X } from '@modules/products/lib/queries/useProductQuery'", true],
  ])('%s → chặn=%s', async (line, isBlocked) => {
    expect(await blocked(line)).toBe(isBlocked)
  })
})

describe('endpoint của module khác chỉ cho import type (ADR 0005)', () => {
  const blocked = async (filePath: string, line: string) => {
    const code = filePath.endsWith('.vue') ? `<script setup lang="ts">\n${line}\n</script>\n` : `${line}\n`
    const [result] = await eslint.lintText(code, { filePath })
    return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-imports')
  }

  it.each([
    ['src/modules/products/lib/components/ProductFilters.vue', "import type { Category } from '@modules/categories/lib/api/categories.api'", false],
    ['src/modules/products/lib/components/ProductFilters.vue', "import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'", true],
    ['src/modules/products/lib/queries/useX.ts', "import { useColorsApi } from '@modules/colors/lib/api/colors.api'", true],
    ['src/modules/products/lib/queries/useX.ts', "import type { Size } from '@modules/sizes/lib/api/sizes.api'", false],
    ['src/modules/colors/lib/queries/useX.ts', "import { useColorsApi } from '@modules/colors/lib/api/colors.api'", false],
    ['src/app/runtime.ts', "import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'", true],
    ['src/modules/dashboard/lib/api/dashboard.pending-api.ts', "import { useProductCountQuery } from '@modules/products/lib/queries/useProductCountQuery'", false],
    ['src/modules/dashboard/lib/api/dashboard.pending-api.ts', "import { useProductsApi } from '@modules/products/lib/api/products.api'", true],
  ])('%s: %s → chặn=%s', async (filePath, line, isBlocked) => {
    expect(await blocked(filePath, line)).toBe(isBlocked)
  })
})

describe('import động / vi.* không dùng ../', () => {
  const lint = async (code: string) => {
    const [result] = await eslint.lintText(code, { filePath: 'src/modules/customers/X.spec.ts' })
    return (result?.messages ?? []).some((m) => m.ruleId === 'no-restricted-syntax')
  }

  it.each([
    ["void import('../api/Orders.api')\n", true],
    ["vi.mock('../api/Orders.api')\n", true],
    ["void import('@modules/customers/lib/api/customers.pending-api')\n", false],
    ["vi.mock('@modules/customers/lib/api/customers.pending-api')\n", false],
  ])('%s → chặn=%s', async (code, blocked) => {
    expect(await lint(code)).toBe(blocked)
  })
})

describe('view và composable không tự hiển thị lỗi (ADR 0006)', () => {
  const VIEW = 'src/modules/colors/ColorEditView.vue'
  const LAYOUT = 'src/layouts/DashboardLayout.vue'
  const COMPOSABLE = 'src/modules/colors/lib/composables/useColorEditor.ts'

  /** Thông điệp của mọi lỗi no-restricted-syntax trong script và template. */
  const reports = async (filePath: string, script: string, template = '<div />') => {
    const code = filePath.endsWith('.vue')
      ? `<script setup lang="ts">\n${script}\n</script>\n\n<template>\n  ${template}\n</template>\n`
      : `${script}\n`
    const [result] = await eslint.lintText(code, { filePath })
    const messages = result?.messages ?? []
    // Mẫu sai cú pháp không được tính là "không vi phạm".
    expect(messages.filter((m) => m.fatal)).toEqual([])
    return messages
      .filter((m) => m.ruleId === 'no-restricted-syntax' || m.ruleId === 'vue/no-restricted-syntax')
      .map((m) => m.message)
  }

  it.each([
    "import { isApiError } from '@shared/api/errors/apiError'",
    "import { isApiError as check } from '@shared/api/errors/apiError'",
    "import * as errors from '@shared/api/errors/apiError'\nerrors.isApiError(1)",
  ])('TC-LINT-001: isApiError in a .vue file is reported: %s', async (script) => {
    expect(await reports(VIEW, script)).toEqual([expect.stringContaining('isApiError')])
  })

  it.each([
    [VIEW, 'const notify = useNotify()\nnotify.error(1)', undefined],
    [VIEW, 'useNotify().error(1)', undefined],
    [VIEW, 'const n = useNotify()\nn.error(1)', undefined],
    [VIEW, 'const { error } = useNotify()', undefined],
    [VIEW, 'const { error: fail } = useNotify()', undefined],
    [VIEW, 'const notifier = useNotify()\nrun({ onError: notifier.error })', undefined],
    [VIEW, 'const notify = useNotify()', '<button @click="notify.error(1)" />'],
    [VIEW, 'const notify = useNotify()', '<ColorForm @failed="notify.error" />'],
    [LAYOUT, 'const notify = useNotify()\nnotify.error(1)', undefined],
    [COMPOSABLE, 'const notify = useNotify()\nnotify.error(1)', undefined],
    [COMPOSABLE, 'const { error } = useNotify()', undefined],
    [COMPOSABLE, 'const notify = useNotify()\nrun({ onError: notify.error })', undefined],
    [COMPOSABLE, 'run({ onError: useNotify().error })', undefined],
    [VIEW, 'const fail = useNotify().error', undefined],
    [VIEW, 'const notify = useNotify()\nconst { error } = notify', undefined],
    [VIEW, 'const notifier = useNotify()\nconst { error: fail } = notifier', undefined],
    [VIEW, "const notify = useNotify()\nnotify['error'](1)", undefined],
    [VIEW, "const notify = useNotify()\nrun({ onError: notify['error'] })", undefined],
    [VIEW, 'const notify = useNotify()', `<button @click="notify['error'](1)" />`],
  ])('TC-LINT-002: useNotify().error is reported in %s: %s %s', async (filePath, script, template) => {
    expect(await reports(filePath, script, template)).toEqual([expect.stringContaining('meta.errors')])
  })

  it.each([
    [VIEW, "const notify = useNotify()\nnotify.success('common.saved')\nconsole.error(1)", '<p>{{ mutation.error }}</p>'],
    [VIEW, "const { error } = query\nrun(query.error.value, parsed.error, query['error'])", '<ErrorState :error="query.error.value" />'],
    ['src/modules/auth/lib/composables/useAuth.ts', "import { isApiError } from '@shared/api/errors/apiError'\nisApiError(1)", undefined],
    ['src/modules/colors/lib/composables/useColorEditor.spec.ts', 'expect(notifier.error).toHaveBeenCalledTimes(1)', undefined],
    ['src/app/runtime.ts', 'notifier.error(1)', undefined],
  ])('TC-LINT-003: allowed error reads and success toasts are not reported in %s', async (filePath, script, template) => {
    expect(await reports(filePath, script, template)).toEqual([])
  })

  // Block sau thay (không gộp) no-restricted-syntax của block trước: luật ../ phải được kê lại.
  it.each([VIEW, COMPOSABLE])('TC-LINT-004: dynamic parent imports stay reported in %s', async (filePath) => {
    expect(await reports(filePath, "void import('../api/colors.api')")).toEqual([expect.stringContaining('../')])
  })
})

describe('đặt tên file', () => {
  it('báo lỗi tên file kebab-case trong src/', async () => {
    const [result] = await eslint.lintText('export {}\n', { filePath: 'src/foo-bar.ts' })
    expect(result?.messages.some((m) => m.ruleId === 'check-file/filename-naming-convention')).toBe(true)
  })

  it('chấp nhận PascalCase kèm hậu tố hợp lệ ngoài cây đích (e2e/)', async () => {
    const [result] = await eslint.lintText('export {}\n', {
      filePath: 'e2e/Smoke.spec.ts',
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
    'src/modules/orders/lib/api/orders.pending-api.ts',
    'src/modules/products/lib/components/common/ProductInfoForm.vue',
    'src/shared/api/client/httpClient.ts',
    'src/shared/api/session/session.store.ts',
    'src/modules/accounts/lib/api/internalAccount.mapper.ts',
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
    ['src/shared/api/client/HttpClient.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/composables/UseProductEditor.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/composables/productEditor.ts', 'check-file/filename-naming-convention'],
    ['src/modules/products/lib/salePrices/salePrice.types.ts', 'check-file/folder-naming-convention'],
    ['src/modules/products/lib/SalePrices/salePrice.types.ts', 'check-file/folder-naming-convention'],
    ['src/modules/auth/composables/useAuth.test.ts', 'check-file/filename-naming-convention'],
    ['src/shared/api/client/httpClient.test.ts', 'check-file/filename-naming-convention'],
    ['src/app/router/Guards.ts', 'check-file/filename-naming-convention'],
    ['src/layouts/Navigation.ts', 'check-file/filename-naming-convention'],
  ])('báo lỗi %s', async (filePath, rule) => {
    expect(await namingErrors(filePath)).toContain(rule)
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
