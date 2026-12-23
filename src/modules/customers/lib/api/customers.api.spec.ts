import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createCustomersApi } from './customers.api'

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
  return { mock, customers: createCustomersApi(http) }
}

const detailDto = {
  id: 'c1',
  email: 'lan@example.test',
  fullName: 'Lan',
  phone: '0901234567',
  status: 'DISABLED',
  createdAt: '2026-12-01T00:00:00.000Z',
  hasPassword: true,
  googleLinked: false,
  lastDisablement: {
    reason: 'Bom hàng',
    disabledAt: '2026-12-20T03:00:00.000Z',
    disabledBy: { id: 'a1', email: 'admin@example.test' },
  },
}

describe('createCustomersApi', () => {
  it('list sends page, limit, q and status and maps meta.limit to pageSize', async () => {
    const { mock, customers } = setup()
    mock.onGet(`${BASE}/admin/customers`).reply(200, {
      data: [{ ...detailDto, fullName: null, phone: null }],
      meta: { page: 2, limit: 20, total: 21, totalPages: 2 },
    })

    const page = await customers.list({ page: 2, pageSize: 20, q: '0901', status: 'DISABLED' })

    expect(mock.history.get[0]?.params).toEqual({ page: 2, limit: 20, q: '0901', status: 'DISABLED' })
    expect(page.meta).toEqual({ page: 2, pageSize: 20, total: 21, totalPages: 2 })
    expect(page.data[0]).toEqual({
      id: 'c1',
      name: null,
      email: 'lan@example.test',
      phone: null,
      status: 'DISABLED',
      createdAt: '2026-12-01T00:00:00.000Z',
    })
  })

  it('list leaves q and status out when they are empty', async () => {
    const { mock, customers } = setup()
    mock
      .onGet(`${BASE}/admin/customers`)
      .reply(200, { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } })

    await customers.list({ page: 1, pageSize: 20, q: '' })

    expect(mock.history.get[0]?.params).toEqual({ page: 1, limit: 20 })
  })

  it('disable posts the reason and enable posts no body; both return the detail', async () => {
    const { mock, customers } = setup()
    mock.onPost(`${BASE}/admin/customers/c1/disable`).reply(200, detailDto)
    mock.onPost(`${BASE}/admin/customers/c1/enable`).reply(200, { ...detailDto, status: 'ACTIVE' })

    const disabled = await customers.disable('c1', 'Bom hàng')
    const enabled = await customers.enable('c1')

    expect(JSON.parse(String(mock.history.post[0]?.data))).toEqual({ reason: 'Bom hàng' })
    expect(mock.history.post[1]?.data).toBeUndefined()
    expect(disabled.status).toBe('DISABLED')
    expect(enabled.status).toBe('ACTIVE')
  })
})
