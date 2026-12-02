import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@integrations/backend/client/httpClient'
import { createSession } from '@integrations/backend/session/session'

import { createCategoriesApi } from './categories.api'
import { createProductOptionsApi } from './productOptions.api'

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
  return { mock, categories: createCategoriesApi(http), options: createProductOptionsApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

const category = (id: string) => ({
  id,
  name: id,
  slug: id,
  parentId: null,
  description: null,
  sortOrder: 0,
  isVisible: true,
  createdAt: 'x',
  updatedAt: 'y',
})

describe('createCategoriesApi', () => {
  it('listAll reads every page with limit 100 and maps the flat list', async () => {
    const { mock, categories } = setup()
    mock
      .onGet(`${BASE}/admin/categories`, { params: { page: 1, limit: 100 } })
      .reply(200, { data: [category('a')], meta: { page: 1, limit: 100, total: 2, totalPages: 2 } })
      .onGet(`${BASE}/admin/categories`, { params: { page: 2, limit: 100 } })
      .reply(200, { data: [category('b')], meta: { page: 2, limit: 100, total: 2, totalPages: 2 } })

    const all = await categories.listAll()

    expect(all.map((c) => c.id)).toEqual(['a', 'b'])
    expect(all[0]).toEqual({
      id: 'a',
      name: 'a',
      slug: 'a',
      parentId: null,
      description: null,
      sortOrder: 0,
      isVisible: true,
    })
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['categories']) => api.create({ name: 'A' }),
      'post',
      '/admin/categories',
      { name: 'A' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['categories']) => api.update('c1', { parentId: null }),
      'patch',
      '/admin/categories/c1',
      { parentId: null },
    ],
    [
      'remove',
      (api: ReturnType<typeof setup>['categories']) => api.remove('c1'),
      'delete',
      '/admin/categories/c1',
      undefined,
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, categories } = setup()
    mock.onAny().reply(200, {})

    await call(categories)

    expect(last(mock)).toEqual({ method, url, body })
  })
})

describe('createProductOptionsApi', () => {
  it('lists colors and sizes, mapped', async () => {
    const { mock, options } = setup()
    mock
      .onGet(`${BASE}/admin/colors`)
      .reply(200, [
        { id: 'c', code: 'BLK', name: 'Black', hex: '#000000', isHidden: false, createdAt: 'x', updatedAt: 'y' },
      ])
    mock
      .onGet(`${BASE}/admin/sizes`)
      .reply(200, [{ id: 's', code: 'M', name: 'M', sortOrder: 2, isHidden: true, createdAt: 'x', updatedAt: 'y' }])

    await expect(options.listColors()).resolves.toEqual([
      { id: 'c', code: 'BLK', name: 'Black', hex: '#000000', isHidden: false },
    ])
    await expect(options.listSizes()).resolves.toEqual([
      { id: 's', code: 'M', name: 'M', sortOrder: 2, isHidden: true },
    ])
  })

  it.each([
    [
      'createColor',
      (api: ReturnType<typeof setup>['options']) => api.createColor({ code: 'RED', name: 'Red', hex: '#ff0000' }),
      'post',
      '/admin/colors',
      { code: 'RED', name: 'Red', hex: '#ff0000' },
    ],
    [
      'updateColor',
      (api: ReturnType<typeof setup>['options']) => api.updateColor('c1', { isHidden: true }),
      'patch',
      '/admin/colors/c1',
      { isHidden: true },
    ],
    [
      'createSize',
      (api: ReturnType<typeof setup>['options']) => api.createSize({ code: 'XL', name: 'XL', sortOrder: 5 }),
      'post',
      '/admin/sizes',
      { code: 'XL', name: 'XL', sortOrder: 5 },
    ],
    [
      'updateSize',
      (api: ReturnType<typeof setup>['options']) => api.updateSize('s1', { sortOrder: 3 }),
      'patch',
      '/admin/sizes/s1',
      { sortOrder: 3 },
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, options } = setup()
    mock.onAny().reply(200, {})

    await call(options)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
