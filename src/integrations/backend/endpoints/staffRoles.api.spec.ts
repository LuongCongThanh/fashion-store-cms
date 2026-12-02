import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@integrations/backend/client/httpClient'
import { createSession } from '@integrations/backend/session/session'

import { createRolesApi } from './roles.api'
import { createStaffApi } from './staff.api'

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
  return { mock, staff: createStaffApi(http), roles: createRolesApi(http) }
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
  name: 'Lan',
  status: 'ACTIVE',
  roles: [{ id: 'r1', name: 'Staff', isSystem: true }],
  createdAt: '2026-12-01T00:00:00.000Z',
}

describe('createStaffApi', () => {
  it('list sends page and limit and maps meta.limit to pageSize', async () => {
    const { mock, staff } = setup()
    mock
      .onGet(`${BASE}/admin/staff`)
      .reply(200, { data: [staffDto], meta: { page: 1, limit: 20, total: 1, totalPages: 1 } })

    const page = await staff.list({ page: 1, pageSize: 20 })

    expect(mock.history.get[0]?.params).toEqual({ page: 1, limit: 20 })
    expect(page.meta).toEqual({ page: 1, pageSize: 20, total: 1, totalPages: 1 })
    expect(page.data[0]).toMatchObject({ id: 'u1', name: 'Lan', email: 'lan@shop.vn' })
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['staff']) => api.create({ email: 'a@b.vn', name: 'A', password: 'Abc12345!' }),
      'post',
      '/admin/staff',
      { email: 'a@b.vn', name: 'A', password: 'Abc12345!' },
    ],
    [
      'rename',
      (api: ReturnType<typeof setup>['staff']) => api.rename('u1', { name: 'B' }),
      'patch',
      '/admin/staff/u1',
      { name: 'B' },
    ],
    [
      'enable',
      (api: ReturnType<typeof setup>['staff']) => api.enable('u1'),
      'post',
      '/admin/staff/u1/enable',
      undefined,
    ],
    [
      'disable',
      (api: ReturnType<typeof setup>['staff']) => api.disable('u1'),
      'post',
      '/admin/staff/u1/disable',
      undefined,
    ],
  ] as const)('%s sends %s %s and maps the returned account', async (_name, call, method, url, body) => {
    const { mock, staff } = setup()
    mock.onAny().reply(200, staffDto)

    await expect(call(staff)).resolves.toMatchObject({ id: 'u1' })
    expect(last(mock)).toEqual({ method, url, body })
  })
})

describe('createRolesApi', () => {
  it.each([
    [
      'permissions',
      (api: ReturnType<typeof setup>['roles']) => api.permissions(),
      'get',
      '/admin/permissions',
      undefined,
    ],
    [
      'create',
      (api: ReturnType<typeof setup>['roles']) => api.create({ name: 'Kho', permissions: [] }),
      'post',
      '/admin/roles',
      { name: 'Kho', permissions: [] },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['roles']) => api.update('r1', { description: 'x' }),
      'patch',
      '/admin/roles/r1',
      { description: 'x' },
    ],
    ['remove', (api: ReturnType<typeof setup>['roles']) => api.remove('r1'), 'delete', '/admin/roles/r1', undefined],
    [
      'assignToAccount',
      (api: ReturnType<typeof setup>['roles']) => api.assignToAccount('u1', 'r1'),
      'put',
      '/admin/internal-accounts/u1/roles/r1',
      undefined,
    ],
    [
      'removeFromAccount',
      (api: ReturnType<typeof setup>['roles']) => api.removeFromAccount('u1', 'r1'),
      'delete',
      '/admin/internal-accounts/u1/roles/r1',
      undefined,
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, roles } = setup()
    mock.onAny().reply(200, [])

    await call(roles)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
