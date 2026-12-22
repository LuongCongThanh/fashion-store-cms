import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'

import { createHttpClient } from '@shared/api/client/httpClient'
import { createSession } from '@shared/api/session/session'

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
  accountType: 'STAFF',
  role: 'STAFF',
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

  it('login declares the back-office client surface', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/login`).reply(200, { accessToken: 'at', user: { id: 'u1' } })

    await api.login({ email: 'lan@shop.vn', password: 'x' })

    expect(mock.history.post[0]?.headers?.['X-Client-Surface']).toBe('backoffice')
  })

  it('me reads GET /me and maps the account type, role and permissions', async () => {
    const { mock, api } = setup()
    mock.onGet(`${BASE}/me`).reply(200, me)

    await expect(api.me()).resolves.toEqual({
      id: 'u1',
      name: 'Lan',
      email: 'lan@shop.vn',
      role: 'STAFF',
      permissions: ['CATALOG_PRODUCT_VIEW'],
    })
    expect(mock.history.get[0]?.headers?.Authorization).toBe('Bearer token-1')
  })

  it('updateMe patches /me and maps the returned account', async () => {
    const { mock, api } = setup()
    mock.onPatch(`${BASE}/me`).reply(200, { ...me, fullName: 'Lan Nguyễn' })

    await expect(api.updateMe({ fullName: 'Lan Nguyễn' })).resolves.toMatchObject({ name: 'Lan Nguyễn' })
    expect(JSON.parse(String(mock.history.patch[0]?.data))).toEqual({ fullName: 'Lan Nguyễn' })
  })

  it('changePassword puts /me/password with the token and returns the new access token', async () => {
    const { mock, api } = setup()
    mock.onPut(`${BASE}/me/password`).reply(200, { accessToken: 'at-2', user: { id: 'u1' } })

    await expect(api.changePassword({ currentPassword: 'old', newPassword: 'new' })).resolves.toEqual({
      accessToken: 'at-2',
    })
    expect(mock.history.put[0]?.headers?.Authorization).toBe('Bearer token-1')
  })

  it('forgot and set password post their bodies without a token', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/forgot-password`).reply(200, { message: 'ok' })
    mock.onPost(`${BASE}/auth/set-password`).reply(200, { accessToken: 'at', user: { id: 'u1' } })

    await api.forgotPassword({ email: 'lan@shop.vn' })
    // Backend cấp phiên như đăng nhập (US-1201 AC1): trả access token cho useAuth mở phiên.
    await expect(api.setPassword({ token: 't', password: 'Abcdefgh1234!xy' })).resolves.toEqual({ accessToken: 'at' })

    expect(mock.history.post.map((r) => [r.url, JSON.parse(String(r.data)), r.headers?.Authorization])).toEqual([
      ['/auth/forgot-password', { email: 'lan@shop.vn' }, undefined],
      ['/auth/set-password', { token: 't', password: 'Abcdefgh1234!xy' }, undefined],
    ])
  })

  // Chống dò email là luật của endpoint, không phải của màn hình (ADR 0006).
  it.each([400, 404, 422])('treats a %i on forgot password as sent, so no email is revealed', async (status) => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/forgot-password`).reply(status, {})

    await expect(api.forgotPassword({ email: 'ghost@shop.vn' })).resolves.toBeUndefined()
  })

  it.each([429, 500])('still fails forgot password on a %i, since no email was sent', async (status) => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/forgot-password`).reply(status, {})

    await expect(api.forgotPassword({ email: 'lan@shop.vn' })).rejects.toMatchObject({ status })
  })

  it('logoutAll keeps the token and does not refresh on 401', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/logout-all`).reply(401, { statusCode: 401, message: 'expired', requestId: 'r1' })

    await expect(api.logoutAll()).rejects.toMatchObject({ status: 401 })
    expect(mock.history.post).toHaveLength(1)
    expect(mock.history.post[0]?.headers?.Authorization).toBe('Bearer token-1')
  })

  it('logout keeps the token and does not refresh on 401', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/logout`).reply(401, { statusCode: 401, message: 'expired', requestId: 'r1' })

    await expect(api.logout()).rejects.toMatchObject({ status: 401 })
    expect(mock.history.post).toHaveLength(1)
    expect(mock.history.post[0]?.headers?.Authorization).toBe('Bearer token-1')
  })
})
