import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@integrations/backend/client/httpClient'
import { createSession } from '@integrations/backend/session/session'

import { createAuthApi } from './auth.api'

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
  return { mock, api: createAuthApi(http) }
}

const me = {
  id: 'u1',
  email: 'lan@shop.vn',
  fullName: 'Lan',
  role: 'STAFF',
  emailVerified: true,
  roles: ['Staff'],
  permissions: ['CATALOG_PRODUCT_VIEW'],
}

describe('createAuthApi', () => {
  it('login posts the credentials without a token and returns only the access token', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/login`).reply(200, { accessToken: 'at', user: { id: 'u1' } })

    await expect(api.login({ email: 'lan@shop.vn', password: 'x' })).resolves.toEqual({ accessToken: 'at' })
    expect(JSON.parse(String(mock.history.post[0]?.data))).toEqual({ email: 'lan@shop.vn', password: 'x' })
    expect(mock.history.post[0]?.headers?.Authorization).toBeUndefined()
  })

  it('refresh posts without a body or token and returns the new access token', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/refresh`).reply(200, { accessToken: 'next' })

    await expect(api.refresh()).resolves.toEqual({ accessToken: 'next' })
    expect(mock.history.post[0]?.data).toBeUndefined()
    expect(mock.history.post[0]?.headers?.Authorization).toBeUndefined()
  })

  it('me maps the /auth/me DTO, even for a CUSTOMER (the CMS policy is in useAuth)', async () => {
    const { mock, api } = setup()
    mock.onGet(`${BASE}/auth/me`).reply(200, { ...me, role: 'CUSTOMER' })

    await expect(api.me()).resolves.toMatchObject({ id: 'u1', name: 'Lan', role: 'CUSTOMER' })
    expect(mock.history.get[0]?.headers?.Authorization).toBe('Bearer token-1')
  })

  it('forgot and reset password post their bodies without a token', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/forgot-password`).reply(200, { message: 'ok' })
    mock.onPost(`${BASE}/auth/reset-password`).reply(200, { message: 'ok' })

    await api.forgotPassword({ email: 'lan@shop.vn' })
    await api.resetPassword({ token: 't', password: 'Abc12345!', confirmPassword: 'Abc12345!' })

    expect(mock.history.post.map((r) => [r.url, JSON.parse(String(r.data)), r.headers?.Authorization])).toEqual([
      ['/auth/forgot-password', { email: 'lan@shop.vn' }, undefined],
      ['/auth/reset-password', { token: 't', password: 'Abc12345!', confirmPassword: 'Abc12345!' }, undefined],
    ])
  })

  it('logout keeps the token and does not refresh on 401', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/logout`).reply(401, { statusCode: 401, message: 'expired', requestId: 'r1' })

    await expect(api.logout()).rejects.toMatchObject({ status: 401 })
    expect(mock.history.post).toHaveLength(1)
    expect(mock.history.post[0]?.headers?.Authorization).toBe('Bearer token-1')
  })
})
