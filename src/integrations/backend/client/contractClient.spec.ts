import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { createPinia } from 'pinia'
import { describe, expect, expectTypeOf, it, vi } from 'vitest'

import { ApiError } from '@integrations/backend/errors/apiError'
import { createSession } from '@integrations/backend/session/session'

import type { components } from '@integrations/backend/generated/api.generated'

import { createContractClient } from './contractClient'
import { createHttpClient } from './httpClient'

import type { ContractBody, ContractClient, ContractPath, ContractResponse } from './contractClient'

type Schemas = components['schemas']
const BASE = 'http://api.test/api/v1'

function setup(callRefresh = vi.fn(async () => ({ accessToken: 'fresh' }))) {
  const mock = new MockAdapter(axios.create())
  const session = createSession({
    pinia: createPinia(),
    clearCache: vi.fn(),
    callRefresh,
    initial: { accessToken: 'token-1' },
  })
  const http = createHttpClient({ baseURL: BASE, session, getLocale: () => 'vi', transport: mock.adapter() })
  return { mock, api: createContractClient(http), callRefresh }
}

describe('ContractClient types (checked by `npm run typecheck`)', () => {
  it('derives paths, bodies and responses from the pinned contract', () => {
    expectTypeOf<'/auth/login'>().toExtend<ContractPath<'post'>>()
    expectTypeOf<'/admin/products/{id}'>().toExtend<ContractPath<'get'>>()
    expectTypeOf<ContractBody<'/auth/login', 'post'>>().toEqualTypeOf<Schemas['LoginDto']>()
    expectTypeOf<ContractBody<'/auth/me', 'get'>>().toEqualTypeOf<undefined>()
    expectTypeOf<ContractResponse<'/auth/login', 'post'>>().toEqualTypeOf<Schemas['LoginResponseDto']>()
    expectTypeOf<ContractResponse<'/auth/refresh', 'post'>>().toEqualTypeOf<Schemas['RefreshResponseDto']>()
    expectTypeOf<ContractResponse<'/admin/products/{id}/images/{imageId}', 'delete'>>().toEqualTypeOf<undefined>()
  })

  it('rejects wrong calls at compile time and accepts right ones', () => {
    // Hàm không bao giờ chạy: chỉ để `vue-tsc` kiểm các dòng bên dưới.
    const calls = (api: ContractClient) => [
      api.post('/auth/login', { body: { email: 'a@b.vn', password: 'x' }, skipAuth: true }),
      api.get('/auth/me'),
      api.post('/auth/refresh', { skipAuth: true }),
      api.get('/admin/products', { query: { page: 1, status: 'ACTIVE' } }),
      api.get('/admin/products/{id}', { path: { id: 'p1' } }),
      // @ts-expect-error: path không có trong contract
      api.get('/auth/whoami'),
      // @ts-expect-error: contract chỉ có POST cho /auth/login
      api.get('/auth/login'),
      // @ts-expect-error: thiếu body bắt buộc
      api.post('/auth/login'),
      // @ts-expect-error: body thiếu `password`
      api.post('/auth/login', { body: { email: 'a@b.vn' } }),
      // @ts-expect-error: field lạ trong body
      api.post('/auth/login', { body: { email: 'a@b.vn', password: 'x', remember: true } }),
      // @ts-expect-error: operation không nhận body
      api.post('/auth/refresh', { body: {} }),
      // @ts-expect-error: thiếu path param `id`
      api.get('/admin/products/{id}'),
      // @ts-expect-error: query lạ
      api.get('/admin/products', { query: { sort: 'name' } }),
      // @ts-expect-error: kiểu query sai
      api.get('/admin/products', { query: { page: 'one' } }),
    ]
    expectTypeOf(calls).toBeFunction()
  })
})

describe('ContractClient runtime', () => {
  it('sends the body and returns the 200 body through the HttpClient', async () => {
    const { mock, api } = setup()
    mock.onPost(`${BASE}/auth/login`).reply(200, { accessToken: 'at', user: { id: 'u1' } })

    const result = await api.post('/auth/login', { body: { email: 'a@b.vn', password: 'x' }, skipAuth: true })

    expect(result.accessToken).toBe('at')
    expect(JSON.parse(String(mock.history.post[0]?.data))).toEqual({ email: 'a@b.vn', password: 'x' })
    expect(mock.history.post[0]?.headers?.Authorization).toBeUndefined()
  })

  it('fills path params and sends query params', async () => {
    const { mock, api } = setup()
    mock.onGet(`${BASE}/admin/products/p%201`).reply(200, { id: 'p 1' })
    mock.onGet(`${BASE}/admin/products`).reply(200, { data: [], meta: {} })

    await api.get('/admin/products/{id}', { path: { id: 'p 1' } })
    await api.get('/admin/products', { query: { page: 2 } })

    expect(mock.history.get[0]?.url).toBe('/admin/products/p%201')
    expect(mock.history.get[1]?.params).toEqual({ page: 2 })
  })

  it('keeps the HttpClient refresh on 401 and its ApiError mapping', async () => {
    const { mock, api, callRefresh } = setup()
    mock.onGet(`${BASE}/auth/me`).replyOnce(401, {}).onGet(`${BASE}/auth/me`).replyOnce(200, { id: 'u1' })
    mock.onPost(`${BASE}/auth/logout`).reply(500, { statusCode: 500, message: 'boom', requestId: 'r1' })

    await expect(api.get('/auth/me')).resolves.toEqual({ id: 'u1' })
    expect(callRefresh).toHaveBeenCalledTimes(1)
    await expect(api.post('/auth/logout', { noRefresh: true })).rejects.toBeInstanceOf(ApiError)
  })

  it('passes the abort signal through', async () => {
    const { mock, api } = setup()
    mock.onGet(`${BASE}/auth/me`).reply(200, {})
    const controller = new AbortController()
    controller.abort()

    await expect(api.get('/auth/me', { signal: controller.signal })).rejects.toSatisfy(axios.isCancel)
  })
})
