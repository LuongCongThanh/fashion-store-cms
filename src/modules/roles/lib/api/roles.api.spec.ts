import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createRolesApi } from './roles.api'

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
  return { mock, roles: createRolesApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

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
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, roles } = setup()
    mock.onAny().reply(200, [])

    await call(roles)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
