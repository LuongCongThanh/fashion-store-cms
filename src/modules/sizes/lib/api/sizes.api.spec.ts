import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createSizesApi } from './sizes.api'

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
  return { mock, api: createSizesApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

describe('createSizesApi', () => {
  it('lists sizes, mapped', async () => {
    const { mock, api } = setup()
    mock
      .onGet(`${BASE}/admin/sizes`)
      .reply(200, [{ id: 's', code: 'M', name: 'M', sortOrder: 2, isHidden: true, createdAt: 'x', updatedAt: 'y' }])

    await expect(api.list()).resolves.toEqual([{ id: 's', code: 'M', name: 'M', sortOrder: 2, isHidden: true }])
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['api']) => api.create({ code: 'XL', name: 'XL', sortOrder: 5 }),
      'post',
      '/admin/sizes',
      { code: 'XL', name: 'XL', sortOrder: 5 },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['api']) => api.update('s1', { sortOrder: 3 }),
      'patch',
      '/admin/sizes/s1',
      { sortOrder: 3 },
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, api } = setup()
    mock.onAny().reply(200, {})

    await call(api)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
