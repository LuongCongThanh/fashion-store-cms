import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@integrations/backend/client/httpClient'
import { createSession } from '@integrations/backend/session/session'

import { createVouchersApi } from './vouchers.api'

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
  return { mock, vouchers: createVouchersApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

const voucherDto = {
  id: 'v1',
  code: 'SALE50',
  type: 'FIXED',
  value: 50_000,
  maxDiscount: null,
  minSubtotal: 0,
  totalLimit: null,
  perBuyerLimit: null,
  usedCount: 0,
  startsAt: 'a',
  endsAt: 'b',
  isActive: true,
  status: 'ACTIVE',
  createdAt: 'x',
  updatedAt: 'y',
}

describe('createVouchersApi', () => {
  it('list sends limit, q (empty search omitted) and status, and maps meta.limit to pageSize', async () => {
    const { mock, vouchers } = setup()
    mock
      .onGet(`${BASE}/admin/vouchers`)
      .reply(200, { data: [voucherDto], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } })

    const page = await vouchers.list({ page: 1, pageSize: 20, search: '', status: 'ACTIVE' })

    expect(mock.history.get[0]?.params).toEqual({ page: 1, limit: 20, q: undefined, status: 'ACTIVE' })
    expect(page.meta).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 })
    expect(page.data[0]).toMatchObject({ id: 'v1', code: 'SALE50', status: 'ACTIVE' })
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['vouchers']) =>
        api.create({ code: 'NEW10', type: 'PERCENT', value: 10, startsAt: 'a', endsAt: 'b' }),
      'post',
      '/admin/vouchers',
      { code: 'NEW10', type: 'PERCENT', value: 10, startsAt: 'a', endsAt: 'b' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['vouchers']) => api.update('v1', { isActive: false }),
      'patch',
      '/admin/vouchers/v1',
      { isActive: false },
    ],
    [
      'remove',
      (api: ReturnType<typeof setup>['vouchers']) => api.remove('v1'),
      'delete',
      '/admin/vouchers/v1',
      undefined,
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, vouchers } = setup()
    mock.onAny().reply(200, voucherDto)

    await call(vouchers)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
