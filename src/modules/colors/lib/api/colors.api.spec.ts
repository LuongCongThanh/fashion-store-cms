import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

import { createColorsApi } from './colors.api'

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
  return { mock, api: createColorsApi(http) }
}

function last(mock: MockAdapter) {
  const request = Object.values(mock.history).flat().at(-1)
  return {
    method: request?.method,
    url: request?.url,
    body: request?.data === undefined ? undefined : (JSON.parse(String(request.data)) as unknown),
  }
}

describe('createColorsApi', () => {
  it('lists colors, mapped', async () => {
    const { mock, api } = setup()
    mock
      .onGet(`${BASE}/admin/colors`)
      .reply(200, [
        { id: 'c', code: 'BLK', name: 'Black', hex: '#000000', isHidden: false, createdAt: 'x', updatedAt: 'y' },
      ])

    await expect(api.list()).resolves.toEqual([
      { id: 'c', code: 'BLK', name: 'Black', hex: '#000000', isHidden: false },
    ])
  })

  it.each([
    [
      'create',
      (api: ReturnType<typeof setup>['api']) => api.create({ code: 'RED', name: 'Red', hex: '#ff0000' }),
      'post',
      '/admin/colors',
      { code: 'RED', name: 'Red', hex: '#ff0000' },
    ],
    [
      'update',
      (api: ReturnType<typeof setup>['api']) => api.update('c1', { isHidden: true }),
      'patch',
      '/admin/colors/c1',
      { isHidden: true },
    ],
  ] as const)('%s sends %s %s', async (_name, call, method, url, body) => {
    const { mock, api } = setup()
    mock.onAny().reply(200, {})

    await call(api)

    expect(last(mock)).toEqual({ method, url, body })
  })
})
