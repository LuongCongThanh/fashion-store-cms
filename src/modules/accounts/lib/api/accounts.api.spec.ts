import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createAccountsApi } from './accounts.api'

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
  return { mock, accounts: createAccountsApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

const staffDto = {
  id: 'u1',
  email: 'lan@shop.vn',
  fullName: 'Lan',
  role: 'STAFF',
  status: 'ACTIVE',
  invitationStatus: 'ACCEPTED',
  invitationExpiresAt: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
}

describe('createAccountsApi', () => {
  it('list sends page and limit and maps meta.limit to pageSize', async () => {
    const { mock, accounts } = setup()
    mock
      .onGet(`${BASE}/admin/staff`)
      .reply(200, { data: [staffDto], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } })

    const page = await accounts.list({ page: 1, pageSize: 20 })

    expect(mock.history.get[0]?.params).toEqual({ page: 1, limit: 20 })
    expect(page.meta).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 })
    expect(page.data[0]).toMatchObject({ id: 'u1', name: 'Lan', email: 'lan@shop.vn' })
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['accounts']) => api.create({ email: 'a@b.vn' }),
      'post',
      '/admin/staff',
      { email: 'a@b.vn' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['accounts']) => api.update('u1', { email: 'b@shop.vn' }),
      'patch',
      '/admin/staff/u1',
      { email: 'b@shop.vn' },
    ],
    [
      'resendInvitation',
      (api: ReturnType<typeof setup>['accounts']) => api.resendInvitation('u1'),
      'post',
      '/admin/staff/u1/invitations',
      undefined,
    ],
    [
      'enable',
      (api: ReturnType<typeof setup>['accounts']) => api.enable('u1'),
      'post',
      '/admin/staff/u1/enable',
      undefined,
    ],
    [
      'disable',
      (api: ReturnType<typeof setup>['accounts']) => api.disable('u1'),
      'post',
      '/admin/staff/u1/disable',
      {},
    ],
  ] as const)('%s sends %s %s and maps the returned account', async (_name, call, method, url, body) => {
    const { mock, accounts } = setup()
    mock.onAny().reply(200, staffDto)

    await expect(call(accounts)).resolves.toMatchObject({ id: 'u1' })
    expect(last(mock)).toEqual({ method, url, body })
  })

  it('maps an invited account without a name and in PENDING status', async () => {
    const { mock, accounts } = setup()
    mock
      .onGet(`${BASE}/admin/staff/u2`)
      .reply(200, { ...staffDto, id: 'u2', fullName: null, status: 'PENDING', invitationStatus: 'PENDING' })

    await expect(accounts.detail('u2')).resolves.toEqual({
      id: 'u2',
      name: null,
      email: 'lan@shop.vn',
      status: 'PENDING',
      invitationStatus: 'PENDING',
      createdAt: '2026-12-01T00:00:00.000Z',
    })
  })
})
