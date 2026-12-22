import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { categoryPage } from '@testing/factories/category.factory'
import { renderFeature } from '@testing/renderFeature'

import ProductEditView from './ProductEditView.vue'

/** JSON `GET /admin/products/:id` (test chỉ mô tả dữ liệu trên dây, §T.3). */
const product = {
  id: 'p1',
  name: 'Áo ban đầu',
  slug: 'ao-ban-dau',
  description: null,
  categoryId: 'linen',
  weightGrams: 200,
  status: 'DRAFT',
  publishedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  variants: [],
  images: [],
}

function mockOptions(http: { onGet: (url: RegExp) => { reply: (status: number, body: unknown) => unknown } }) {
  http.onGet(/\/categories$/).reply(200, categoryPage([]))
  http.onGet(/\/admin\/sizes$/).reply(200, [])
  http.onGet(/\/admin\/colors$/).reply(200, [])
}

it('preserves unsaved edits when a background refresh returns changed server data', async () => {
  let name = product.name
  const { wrapper, http } = await renderFeature(ProductEditView, {
    path: '/products/p1/edit',
    routePath: '/products/:id/edit',
    permissions: ['CATALOG_PRODUCT_MANAGE'],
    mock(http) {
      http.onGet(/\/products\/p1$/).reply(() => [200, { ...product, name }])
      mockOptions(http)
    },
  })
  await wrapper.find('input[name="name"]').setValue('Bản đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/products/p1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Bản đang sửa')
  const unload = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(unload)
  expect(unload.defaultPrevented).toBe(true)
})

it('warns before switching records and then hydrates the newly chosen product', async () => {
  const { wrapper, router } = await renderFeature(ProductEditView, {
    path: '/products/p1/edit',
    routePath: '/products/:id/edit',
    permissions: ['CATALOG_PRODUCT_MANAGE'],
    mock(http) {
      http.onGet(/\/products\/p1$/).reply(200, product)
      http.onGet(/\/products\/p2$/).reply(200, { ...product, id: 'p2', name: 'Áo thứ hai' })
      mockOptions(http)
    },
  })
  await wrapper.find('input[name="name"]').setValue('Bản chưa lưu')
  const navigation = router.push('/products/p2/edit')
  await flushPromises()
  expect(router.currentRoute.value.path).toBe('/products/p1/edit')
  const confirm = [...document.querySelectorAll('[role="dialog"] button')].find(
    (button) => button.textContent.trim() === 'Xác nhận',
  ) as HTMLButtonElement | undefined
  expect(confirm).toBeDefined()
  confirm?.click()
  await navigation
  await flushPromises()
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Áo thứ hai')
})

/** Nhãn tab theo `vi.json`: test đọc theo role `tab` và tên hiển thị, không theo class. */
const tabLabels = { info: 'Thông tin chung', variants: 'Biến thể', images: 'Ảnh theo màu', sale: 'Giá khuyến mãi' }

function tabs() {
  return [...document.querySelectorAll<HTMLElement>('[role="tab"]')]
}

function selectedTab() {
  return tabs()
    .find((tab) => tab.getAttribute('aria-selected') === 'true')
    ?.textContent.trim()
}

/** Panel đang hiện: lấy theo nội dung người dùng thấy (mô tả của phần), kiểm `display` của mọi tổ tiên. */
function isShown(text: string) {
  const element = [...document.querySelectorAll<HTMLElement>('body *')].find(
    (node) => node.children.length === 0 && node.textContent.trim() === text,
  )
  if (!element) return false
  for (let node: HTMLElement | null = element; node; node = node.parentElement) {
    if (node.style.display === 'none') return false
  }
  return true
}

const variantsHint = 'Mỗi Biến thể là một tổ hợp màu × size với SKU và giá riêng. SKU không đổi được sau khi tạo.'
const imagesHint = 'Mọi size cùng màu dùng chung bộ ảnh. Ảnh đầu tiên của mỗi màu là ảnh chính.'

async function openEditor(path: string, permissions = ['CATALOG_PRODUCT_MANAGE']) {
  return renderFeature(ProductEditView, {
    path,
    routePath: '/products/:id/edit',
    permissions,
    mock(http) {
      http.onGet(/\/products\/p1$/).reply(200, product)
      http.onGet(/\/products\/p1\/sale-prices$/).reply(200, [])
      mockOptions(http)
    },
  })
}

it('opens the variants panel when the URL asks for ?tab=variants', async () => {
  await openEditor('/products/p1/edit?tab=variants')
  expect(selectedTab()).toBe(tabLabels.variants)
  expect(isShown(variantsHint)).toBe(true)
  expect(isShown(imagesHint)).toBe(false)
})

it('writes ?tab=images to the URL when the images tab is selected', async () => {
  const { router } = await openEditor('/products/p1/edit')
  expect(selectedTab()).toBe(tabLabels.info)
  tabs()
    .find((tab) => tab.textContent.trim() === tabLabels.images)
    ?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }))
  await flushPromises()
  expect(router.currentRoute.value.query.tab).toBe('images')
  expect(selectedTab()).toBe(tabLabels.images)
  expect(isShown(imagesHint)).toBe(true)
})

it('follows an in-app navigation that changes ?tab=', async () => {
  const { router } = await openEditor('/products/p1/edit?tab=images')
  await router.push('/products/p1/edit?tab=variants')
  await flushPromises()
  expect(selectedTab()).toBe(tabLabels.variants)
  expect(isShown(variantsHint)).toBe(true)
})

it('opens the sale price tab from ?tab=sale when sale prices can be viewed', async () => {
  await openEditor('/products/p1/edit?tab=sale', ['CATALOG_PRODUCT_MANAGE', 'PRICING_SALE_PRICE_VIEW'])
  expect(selectedTab()).toBe(tabLabels.sale)
})

it('falls back to the info tab for ?tab=sale without sale price view permission', async () => {
  await openEditor('/products/p1/edit?tab=sale')
  expect(tabs().map((tab) => tab.textContent.trim())).not.toContain(tabLabels.sale)
  expect(selectedTab()).toBe(tabLabels.info)
  expect(isShown(variantsHint)).toBe(false)
})

it('falls back to the info tab for an unknown ?tab= value', async () => {
  await openEditor('/products/p1/edit?tab=unknown')
  expect(selectedTab()).toBe(tabLabels.info)
  expect(isShown(variantsHint)).toBe(false)
  expect(isShown(imagesHint)).toBe(false)
})

// AC01: sửa Sản phẩm không khai báo lỗi riêng; 409 là một toast mặc định, form giữ dữ liệu (ADR 0006).
it('Update 409 shows one default toast', async () => {
  const { wrapper, notifier, http } = await renderFeature(ProductEditView, {
    path: '/products/p1/edit',
    routePath: '/products/:id/edit',
    permissions: ['CATALOG_PRODUCT_MANAGE'],
    mock(http) {
      http.onGet(/\/products\/p1$/).reply(200, { ...product, gender: 'UNISEX' })
      http.onPatch(/\/admin\/products\/p1$/).reply(409, { statusCode: 409, message: 'Name taken', requestId: 'r' })
      mockOptions(http)
    },
  })
  await wrapper.find('input[name="name"]').setValue('Tên trùng')

  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(http.history.patch).toHaveLength(1)
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.success).not.toHaveBeenCalled()
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Tên trùng')
})
