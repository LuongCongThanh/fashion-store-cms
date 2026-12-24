import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { categoryPage } from '@testing/factories/category.factory'
import { renderWithPlugins } from '@testing/render'
import { renderFeature } from '@testing/renderFeature'
import { chooseMenuItem, chooseOption } from '@testing/select'

import type { toProductDetail, toProductListItem } from '@modules/products/lib/api/product.mapper'

import ProductListView from './ProductListView.vue'

type ProductRow = Parameters<typeof toProductListItem>[0]
type ProductDetailJson = Parameters<typeof toProductDetail>[0]

/** JSON một dòng `GET /admin/products` (test chỉ mô tả dữ liệu trên dây, §T.3). */
function productRow(overrides: { id: string; name: string }): ProductRow {
  return {
    categoryId: 'linen',
    slug: overrides.id,
    description: null,
    weightGrams: 200,
    gender: 'WOMEN',
    garmentType: null,
    fit: null,
    status: 'ACTIVE',
    publishedAt: null,
    readyToWear: { enabled: true, inStock: true, minPrice: 100000, maxPrice: 100000 },
    bespoke: { enabled: false, priceFrom: null },
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

/** JSON `GET /admin/products/{id}`. */
function productDetail(
  row: ProductRow,
  variants: ProductDetailJson['variants'] = [],
  images: ProductDetailJson['images'] = [],
): ProductDetailJson {
  return { ...row, bespoke: { ...row.bespoke, fabricIds: [] }, suitComponents: [], variants, images }
}

it('filters products using category options from the category feature', async () => {
  const { wrapper, router } = await renderFeature(ProductListView, {
    path: '/products',
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'linen', name: 'Linen', parentId: null }]))
      http.onGet(/\/products$/).reply(200, { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } })
    },
  })
  await chooseOption(wrapper, 'Danh mục', 'Linen')
  expect(router.currentRoute.value.query.categoryId).toBe('linen')
})

it('opens a product from its name through the router, keeping the full name as a title', async () => {
  const longName = 'Đầm midi lụa xếp ly cổ yếm phối nơ lưng — phiên bản giới hạn Thu Đông 2026'
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/products', component: { render: () => null } },
      { path: '/products/:id/edit', component: { render: () => null } },
    ],
  })
  await router.push('/products')
  const { wrapper, http } = renderWithPlugins(ProductListView, { router })
  http.onGet(/\/products$/).reply(200, {
    data: [productRow({ id: 'p9', name: longName })],
    meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
  })
  await flushPromises()
  const link = wrapper.findAll('a').find((a) => a.text() === longName)
  expect(link?.attributes('title')).toBe(longName)
  await link?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.path).toBe('/products/p9/edit')
})

it('requests variant data only on expansion', async () => {
  const row = productRow({ id: 'p1', name: 'Linen' })
  const { wrapper, http } = await renderFeature(ProductListView, {
    path: '/products',
    mock(api) {
      api.onGet(/categories$/).reply(200, categoryPage([]))
      api.onGet(/products$/).reply(200, { data: [row], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } })
      api.onGet(/p1$/).reply(200, productDetail(row))
    },
  })
  expect(http.history.get.some((r) => r.url?.endsWith('/products/p1'))).toBe(false)
  await wrapper.get('button[aria-expanded="false"][title]').trigger('click')
  await flushPromises()
  expect(http.history.get.some((r) => r.url?.endsWith('/products/p1'))).toBe(true)
})

const LONG_CATEGORY = 'Trang phục dạ hội và phụ kiện cao cấp dành cho mùa lễ hội cuối năm'
const WORST_ROWS = [
  productRow({
    id: 'w1',
    name: 'Đầm midi lụa xếp ly cổ yếm phối nơ lưng tay bồng dáng dài — phiên bản giới hạn Thu Đông 2026',
  }),
  productRow({ id: 'w2', name: 'DamLuaKhongKhoangTrang'.repeat(6) }),
  productRow({ id: 'w3', name: 'Áo' }),
]

function renderList(path: string, rows = WORST_ROWS) {
  return renderFeature(ProductListView, {
    path,
    permissions: ['CATALOG_PRODUCT_MANAGE'],
    mock(http) {
      http.onGet(/\/categories$/).reply(200, categoryPage([{ id: 'linen', name: LONG_CATEGORY, parentId: null }]))
      http.onGet(/\/products$/).reply(200, {
        data: rows,
        meta: { page: 1, limit: 20, total: rows.length, totalPages: 1 },
      })
    },
  })
}

type Rendered = Awaited<ReturnType<typeof renderList>>
const statusTabs = ({ wrapper }: Rendered) => wrapper.get('nav[aria-label="Lọc theo trạng thái"]').findAll('a')
const currentTabs = (list: Rendered) =>
  statusTabs(list)
    .filter((tab) => tab.attributes('aria-current') === 'page')
    .map((tab) => tab.text())

it('a status tab sets status, returns to page 1 and keeps the other filters', async () => {
  const list = await renderList('/products?search=lua&categoryId=linen&page=3')
  expect(statusTabs(list).map((tab) => tab.text())).toEqual(['Tất cả', 'Bản nháp', 'Đang bán', 'Ngừng bán'])
  expect(currentTabs(list)).toEqual(['Tất cả'])

  await statusTabs(list)[1]?.trigger('click')
  await flushPromises()

  expect(list.router.currentRoute.value.query).toEqual({
    search: 'lua',
    categoryId: 'linen',
    page: '1',
    status: 'DRAFT',
  })
  expect(currentTabs(list)).toEqual(['Bản nháp'])
  expect(list.http.history.get.filter((request) => request.url?.endsWith('/products')).at(-1)?.params).toMatchObject({
    status: 'DRAFT',
    page: 1,
  })

  await statusTabs(list)[0]?.trigger('click')
  await flushPromises()
  expect(list.router.currentRoute.value.query).toEqual({ search: 'lua', categoryId: 'linen', page: '1' })
  expect(currentTabs(list)).toEqual(['Tất cả'])
})

it('a tab clicked before the search debounce ends keeps both the status and the typed search', async () => {
  const list = await renderList('/products')
  await list.wrapper.get('input[name="search"]').setValue('lua')
  await statusTabs(list)[1]?.trigger('click')

  await vi.waitFor(() => {
    expect(list.router.currentRoute.value.query).toEqual({ search: 'lua', status: 'DRAFT', page: '1' })
  })
  expect(currentTabs(list)).toEqual(['Bản nháp'])
})

it('closes the open variant preview when the tab changes', async () => {
  const list = await renderList('/products')
  const toggle = () => list.wrapper.get('button[aria-label="Ảnh, SKU và giá · Áo"]')
  list.http.onGet(/w3$/).reply(200, productDetail(productRow({ id: 'w3', name: 'Áo' })))
  await toggle().trigger('click')
  await flushPromises()
  expect(toggle().attributes('aria-expanded')).toBe('true')

  await statusTabs(list)[1]?.trigger('click')
  await flushPromises()
  expect(toggle().attributes('aria-expanded')).toBe('false')
})

const CHIPS = [
  { chip: 'Tìm kiếm', left: { status: 'DRAFT', categoryId: 'linen', page: '1' } },
  { chip: 'Trạng thái', left: { search: 'lua', categoryId: 'linen', page: '1' } },
  { chip: 'Danh mục', left: { search: 'lua', status: 'DRAFT', page: '1' } },
]
it.each(CHIPS)('removes one active filter without dropping the others: $chip', async ({ chip, left }) => {
  const { wrapper, router } = await renderList('/products?search=lua&status=DRAFT&categoryId=linen&page=2')
  await wrapper.get(`button[aria-label="Bỏ lọc ${chip}"]`).trigger('click')

  // Bỏ chip tìm kiếm đi qua cùng debounce với ô tìm.
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toEqual(left)
  })
  await flushPromises()
  expect(wrapper.find(`button[aria-label="Bỏ lọc ${chip}"]`).exists()).toBe(false)
})

it('keeps the All tab current when the status in the URL is unknown', async () => {
  const list = await renderList('/products?status=WRONG')
  expect(currentTabs(list)).toEqual(['Tất cả'])
})

it('keeps the full value of a long filter as a title on its chip', async () => {
  const { wrapper } = await renderList('/products?categoryId=linen', [])
  const values = wrapper.findAll('[title]').filter((el) => el.text() === LONG_CATEGORY)
  expect(values.map((value) => value.attributes('title'))).toEqual([LONG_CATEGORY])
})

it('clears every filter from the bar', async () => {
  const { wrapper, router } = await renderList('/products?search=lua&status=DRAFT&categoryId=linen&page=2')
  const clear = wrapper.findAll('button').find((button) => button.text() === 'Xóa bộ lọc')
  await clear?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
  expect(wrapper.findAll('button').some((button) => button.text() === 'Xóa bộ lọc')).toBe(false)
})

it('keeps a named row menu on every row with worst-case names', async () => {
  const { wrapper, router } = await renderList('/products')
  for (const row of WORST_ROWS) {
    expect(wrapper.findAll(`button[aria-label="Thao tác · ${row.name}"]`)).toHaveLength(1)
  }
  await chooseMenuItem(wrapper, `Thao tác · ${WORST_ROWS[1]?.name}`, 'Biến thể')
  expect(router.currentRoute.value.fullPath).toBe('/products/w2/edit?tab=variants')
})

it('keeps the full long category name as a title in its table cell', async () => {
  const { wrapper } = await renderList('/products')
  const cells = wrapper.findAll('td').filter((cell) => cell.text() === LONG_CATEGORY)
  expect(cells).toHaveLength(WORST_ROWS.length)
  for (const cell of cells) expect(cell.get('[title]').attributes('title')).toBe(LONG_CATEGORY)
})

it('shows initials instead of an image when a variant colour has none', async () => {
  const row = productRow({ id: 'p1', name: 'áo linen dài tay' })
  const createdAt = row.createdAt
  const variant = (id: string, color: string): ProductDetailJson['variants'][number] => ({
    id,
    productId: row.id,
    createdAt,
    updatedAt: createdAt,
    sku: `SKU-${id}`,
    price: 100000,
    status: 'ACTIVE',
    size: { id: 's', code: 'M', name: 'M' },
    color: { id: color, code: color, name: color, hex: '#ffffff' },
  })
  const image = (id: string, colorId: string, url: string | null): ProductDetailJson['images'][number] => ({
    id,
    productId: row.id,
    storageKey: `products/${id}.jpg`,
    createdAt,
    colorId,
    url,
    altText: null,
    isPrimary: true,
    sortOrder: 0,
  })
  const list = await renderList('/products', [row])
  list.http
    .onGet(/p1$/)
    .reply(
      200,
      productDetail(
        row,
        [variant('v1', 'Trắng'), variant('v2', 'Đen')],
        [image('i1', 'Trắng', 'https://cdn.example.test/white.jpg'), image('i2', 'Đen', null)],
      ),
    )

  await list.wrapper.get('button[aria-label="Ảnh, SKU và giá · áo linen dài tay"]').trigger('click')
  await flushPromises()

  expect(list.wrapper.findAll('tbody img').map((img) => img.attributes('alt'))).toEqual(['Trắng'])
  const placeholders = list.wrapper.findAll('tbody [aria-hidden="true"]').filter((el) => el.text() === 'ÁL')
  expect(placeholders).toHaveLength(1)
})
