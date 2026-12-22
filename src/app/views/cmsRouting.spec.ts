import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'

import { authGuard } from '@app/router/guards'
import { routes } from '@app/router/routes'
import { buildNavigation } from '@layouts/navigation'
import { buildUser } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

async function renderCms(permissions: string[]) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push('/login')
  const result = renderWithPlugins(RouterView, { router, user: buildUser({ permissions }) })
  router.beforeEach(authGuard)
  return { ...result, router }
}

it.each([
  ['/products/new', 'CATALOG_PRODUCT_VIEW'],
  ['/categories/new', 'CATALOG_CATEGORY_VIEW'],
  ['/vouchers/new', 'PRICING_VOUCHER_VIEW'],
  ['/internal-accounts/new', 'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW'],
  ['/settings/store', 'settings:read'],
])('blocks write route %s for a user with only %s', async (path, permission) => {
  const { wrapper, router } = await renderCms([permission])
  await router.push(path)
  await flushPromises()
  expect(router.currentRoute.value.name).toBe('forbidden')
  expect(wrapper.find('form').exists()).toBe(false)
})

// Ticket 14: Backend chỉ cấp quyền ADMINISTRATION_INTERNAL_ACCOUNT_* cho Admin.
const SHOP_MANAGER = ['CATALOG_PRODUCT_VIEW', 'CATALOG_CATEGORY_VIEW', 'CATALOG_PRODUCT_OPTION_VIEW']
const ADMIN = [...SHOP_MANAGER, 'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE']

it.each(['/internal-accounts', '/internal-accounts/new', '/internal-accounts/u1/edit'])(
  'blocks %s for shop manager permissions',
  async (path) => {
    const { router } = await renderCms(SHOP_MANAGER)
    await router.push(path)
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('forbidden')
  },
)

it('lists internal accounts in the sidebar for Admin permissions only', () => {
  const sidebarPaths = (granted: string[]) =>
    buildNavigation(routes, (permission) => granted.includes(permission)).sidebar.map((item) => item.path)

  expect(sidebarPaths(SHOP_MANAGER)).not.toContain('/internal-accounts')
  expect(sidebarPaths(ADMIN)).toContain('/internal-accounts')
})

// Ticket 12: Backend chỉ còn hai Vai trò cố định, không còn màn hình quản lý Vai trò.
it.each(['/roles', '/roles/new', '/roles/r1/edit'])('has no role screen at %s', async (path) => {
  const { router } = await renderCms(['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE'])
  await router.push(path)
  await flushPromises()
  expect(router.currentRoute.value.name).toBe('not-found')
})

it('redirects settings to the Store editor for an authorized user', async () => {
  const { wrapper, router, http } = await renderCms(['settings:read', 'settings:write'])
  http.onGet(/\/settings\/store$/).reply(200, {
    name: 'Fashion',
    description: '',
    contactEmail: 'store@shop.vn',
    phone: '',
    address: '',
  })
  await router.push('/settings')
  await flushPromises()
  expect(router.currentRoute.value.path).toBe('/settings/store')
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Fashion')
})

it('shows the product ancestor in breadcrumbs for a create route', async () => {
  const { wrapper, router, http } = await renderCms(['CATALOG_PRODUCT_VIEW', 'CATALOG_PRODUCT_MANAGE'])
  http.onGet(/\/categories$/).reply(200, [])
  await router.push('/products/new')
  await flushPromises()
  const breadcrumb = wrapper.find('nav[aria-label="Breadcrumb"]')
  expect(breadcrumb.text()).toContain('Sản phẩm')
  expect(breadcrumb.find('a[href="/products"]').exists()).toBe(true)
})

it('keeps an unsaved product form open when the user cancels leaving', async () => {
  const { wrapper, router, http } = await renderCms(['CATALOG_PRODUCT_VIEW', 'CATALOG_PRODUCT_MANAGE'])
  http.onGet(/\/categories$/).reply(200, [])
  await router.push('/products/new')
  await flushPromises()
  await wrapper.find('input[name="name"]').setValue('Chưa lưu')
  const unload = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(unload)
  expect(unload.defaultPrevented).toBe(true)
  const navigation = router.push('/products')
  await flushPromises()
  const cancel = [...document.querySelectorAll('[role="dialog"] button')].find(
    (button) => button.textContent.trim() === 'Huỷ',
  ) as HTMLButtonElement | undefined
  expect(cancel).toBeDefined()
  cancel?.click()
  await navigation
  expect(router.currentRoute.value.path).toBe('/products/new')
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Chưa lưu')
})
