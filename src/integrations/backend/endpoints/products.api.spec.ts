import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@integrations/backend/client/httpClient'
import { createSession } from '@integrations/backend/session/session'

import { createProductsApi } from './products.api'
import { createSalePricesApi } from './salePrices.api'

const BASE = 'http://api.test/api/v1'

function setup() {
  const mock = new MockAdapter(axios.create())
  const session = createSession({
    pinia: createPinia(),
    clearCache: vi.fn(),
    callRefresh: vi.fn(async () => ({ accessToken: 'fresh' })),
    initial: { accessToken: 'token-1' },
  })
  const http = createHttpClient({ baseURL: BASE, session, getLocale: () => 'vi', transport: mock.adapter() })
  return { mock, products: createProductsApi(http), salePrices: createSalePricesApi(http) }
}

/** Request cuối cùng: method, url (sau baseURL), body đã parse. */
function last(mock: MockAdapter) {
  const all = Object.values(mock.history).flat()
  const request = all.at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

const variant = {
  id: 'v1',
  sku: 'SKU-1',
  price: 100_000,
  status: 'ACTIVE',
  size: { id: 's1', code: 'M', name: 'M' },
  color: { id: 'c1', code: 'BLK', name: 'Black', hex: '#000000' },
}
const image = { id: 'i1', colorId: 'c1', url: null, altText: null, isPrimary: true, sortOrder: 0 }
const productDto = {
  id: 'p1',
  name: 'Tee',
  slug: 'tee',
  description: null,
  categoryId: 'cat1',
  weightGrams: 200,
  gender: 'UNISEX',
  status: 'DRAFT',
  publishedAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
}

describe('createProductsApi', () => {
  it('list sends the contract query (limit, q) and maps meta.limit to pageSize', async () => {
    const { mock, products } = setup()
    mock.onGet(`${BASE}/admin/products`).reply(200, {
      data: [productDto],
      meta: { page: 2, limit: 20, total: 21, totalPages: 2 },
    })

    const page = await products.list({ page: 2, pageSize: 20, search: '', status: 'DRAFT' })

    expect(mock.history.get[0]?.params).toEqual({
      page: 2,
      limit: 20,
      q: undefined,
      categoryId: undefined,
      status: 'DRAFT',
    })
    expect(page).toEqual({
      data: [{ id: 'p1', name: 'Tee', categoryId: 'cat1', status: 'DRAFT', updatedAt: productDto.updatedAt }],
      meta: { page: 2, pageSize: 20, total: 21, totalPages: 2 },
    })
  })

  it('detail encodes the id and maps variants, images and an empty description', async () => {
    const { mock, products } = setup()
    mock.onGet(`${BASE}/admin/products/p%201`).reply(200, { ...productDto, variants: [variant], images: [image] })

    const detail = await products.detail('p 1')

    expect(detail).toMatchObject({ id: 'p1', description: '', variants: [variant], images: [image] })
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['products']) =>
        api.create({ name: 'Tee', categoryId: 'c', weightGrams: 1, gender: 'MEN' }),
      'post',
      '/admin/products',
      { name: 'Tee', categoryId: 'c', weightGrams: 1, gender: 'MEN' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['products']) => api.update('p1', { status: 'ACTIVE' }),
      'patch',
      '/admin/products/p1',
      { status: 'ACTIVE' },
    ],
    [
      'archive',
      (api: ReturnType<typeof setup>['products']) => api.archive('p1'),
      'post',
      '/admin/products/p1/archive',
      undefined,
    ],
    [
      'unarchive',
      (api: ReturnType<typeof setup>['products']) => api.unarchive('p1'),
      'post',
      '/admin/products/p1/unarchive',
      undefined,
    ],
    [
      'createVariant',
      (api: ReturnType<typeof setup>['products']) =>
        api.createVariant('p1', { sku: 'S', sizeId: 's', colorId: 'c', price: 1 }),
      'post',
      '/admin/products/p1/variants',
      { sku: 'S', sizeId: 's', colorId: 'c', price: 1 },
    ],
    [
      'updateVariant',
      (api: ReturnType<typeof setup>['products']) => api.updateVariant('p1', 'v1', { price: 2 }),
      'patch',
      '/admin/products/p1/variants/v1',
      { price: 2 },
    ],
    [
      'archiveVariant',
      (api: ReturnType<typeof setup>['products']) => api.archiveVariant('p1', 'v1'),
      'post',
      '/admin/products/p1/variants/v1/archive',
      undefined,
    ],
    [
      'unarchiveVariant',
      (api: ReturnType<typeof setup>['products']) => api.unarchiveVariant('p1', 'v1'),
      'post',
      '/admin/products/p1/variants/v1/unarchive',
      undefined,
    ],
    [
      'presignImage',
      (api: ReturnType<typeof setup>['products']) => api.presignImage('p1', { contentType: 'image/png', size: 10 }),
      'post',
      '/admin/products/p1/images/presign',
      { contentType: 'image/png', size: 10 },
    ],
    [
      'updateImage',
      (api: ReturnType<typeof setup>['products']) => api.updateImage('p1', 'i1', { isPrimary: true }),
      'patch',
      '/admin/products/p1/images/i1',
      { isPrimary: true },
    ],
    [
      'removeImage',
      (api: ReturnType<typeof setup>['products']) => api.removeImage('p1', 'i1'),
      'delete',
      '/admin/products/p1/images/i1',
      undefined,
    ],
  ] as const)('%s sends %s %s with the contract body', async (_name, call, method, url, body) => {
    const { mock, products } = setup()
    mock.onAny().reply(200, {})

    await call(products)

    expect(last(mock)).toEqual({ method, url, body })
  })

  it('createImage posts the storage key and maps the returned image', async () => {
    const { mock, products } = setup()
    mock.onPost(`${BASE}/admin/products/p1/images`).reply(201, image)

    const created = await products.createImage('p1', { colorId: 'c1', storageKey: 'products/p1/k', isPrimary: true })

    expect(created).toEqual(image)
    expect(last(mock).body).toEqual({ colorId: 'c1', storageKey: 'products/p1/k', isPrimary: true })
  })
})

describe('createSalePricesApi', () => {
  it('list maps the rows of a product', async () => {
    const { mock, salePrices } = setup()
    const row = {
      id: 'sp1',
      variantId: 'v1',
      price: 90_000,
      startsAt: 'a',
      endsAt: 'b',
      status: 'ACTIVE',
      createdAt: 'x',
      updatedAt: 'y',
    }
    mock.onGet(`${BASE}/admin/products/p1/sale-prices`).reply(200, [row])

    await expect(salePrices.list('p1')).resolves.toEqual([
      { id: 'sp1', variantId: 'v1', price: 90_000, startsAt: 'a', endsAt: 'b', status: 'ACTIVE' },
    ])
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['salePrices']) =>
        api.create('p1', { variantIds: ['v1'], price: 1, startsAt: 'a', endsAt: 'b' }),
      'post',
      '/admin/products/p1/sale-prices',
      { variantIds: ['v1'], price: 1, startsAt: 'a', endsAt: 'b' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['salePrices']) => api.update('sp1', { price: 2 }),
      'patch',
      '/admin/sale-prices/sp1',
      { price: 2 },
    ],
    [
      'end',
      (api: ReturnType<typeof setup>['salePrices']) => api.end('sp1'),
      'post',
      '/admin/sale-prices/sp1/end',
      undefined,
    ],
    [
      'remove',
      (api: ReturnType<typeof setup>['salePrices']) => api.remove('sp1'),
      'delete',
      '/admin/sale-prices/sp1',
      undefined,
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, salePrices } = setup()
    mock.onAny().reply(200, {})

    await call(salePrices)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
