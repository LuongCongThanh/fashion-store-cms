import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createOrdersApi } from './orders.api'

const BASE = 'http://api.test/api/v1'

const row = {
  id: 'o1',
  orderNumber: 'FS2612-7K3QZD',
  placedAt: '2026-12-10T02:00:00.000Z',
  contactName: 'Lan',
  contactPhone: '0901234567',
  total: 1_890_000,
  status: 'PLACED',
  paymentMethod: 'COD',
}

it('listByCustomer sends customerId, page and limit and returns the Contract rows with pageSize meta', async () => {
  const mock = new MockAdapter(axios.create())
  const session = createSession({
    pinia: createPinia(),
    clearCache: vi.fn(),
    callRefresh: vi.fn(async () => ({ accessToken: 'fresh' })),
    initial: { accessToken: 'token-1' },
  })
  const orders = createOrdersApi(
    createHttpClient({ baseURL: BASE, session, getLocale: () => 'vi', transport: mock.adapter() }),
  )
  mock.onGet(`${BASE}/admin/orders`).reply(200, {
    data: [row],
    meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
  })

  const page = await orders.listByCustomer('c1', { page: 1, pageSize: 10 })

  expect(mock.history.get[0]?.params).toEqual({ customerId: 'c1', page: 1, limit: 10 })
  expect(page).toEqual({
    data: [row],
    meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
  })
})
