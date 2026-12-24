import axios from 'axios'
import MockAdapter from 'axios-mock-adapter'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import type { MutationMeta } from '@tanstack/vue-query'

import { createFakeNotifier } from '@testing/render'

import { createAppRuntime } from './runtime'

const Blank = { render: () => null }

function memoryRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Blank },
      { path: '/login', name: 'auth.login', component: Blank },
    ],
  })
}

describe('createAppRuntime', () => {
  it('wires Session and locale into every HTTP request', async () => {
    const mock = new MockAdapter(axios.create())
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router: memoryRouter(),
      session: { accessToken: 'token-1' },
    })
    mock.onGet(/\/ping$/).reply(200, 'pong')

    await runtime.http.get('/ping')

    const headers = mock.history.get[0]?.headers ?? {}
    expect(headers.Authorization).toBe('Bearer token-1')
    expect(headers['Accept-Language']).toBeTruthy()
  })

  it('navigates to auth.login when the session cannot be refreshed', async () => {
    const mock = new MockAdapter(axios.create())
    const router = memoryRouter()
    await router.push('/')
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router,
      session: { accessToken: 'expired' },
    })
    mock.onGet(/\/me$/).reply(401, {})
    mock.onPost(/\/auth\/refresh$/).reply(401, { message: 'Invalid refresh token' })

    await runtime.http.get('/me').catch(() => undefined)
    await router.isReady()
    await new Promise((r) => setTimeout(r))

    expect(router.currentRoute.value.name).toBe('auth.login')
  })

  it('navigates to auth.login after logout', async () => {
    const router = memoryRouter()
    await router.push('/')
    const runtime = createAppRuntime({ router, session: { accessToken: 't' } })

    await runtime.session.logout()
    await new Promise((r) => setTimeout(r))

    expect(router.currentRoute.value.name).toBe('auth.login')
  })

  it('clears the query cache on logout', async () => {
    const runtime = createAppRuntime({ router: memoryRouter(), session: { accessToken: 't' } })
    runtime.queryClient.setQueryData(['products'], ['cached'])

    await runtime.session.logout()

    expect(runtime.queryClient.getQueryData(['products'])).toBeUndefined()
  })

  it('TC-ERR-002: the runtime toasts an undeclared mutation error once and leaves a declared one to the view', async () => {
    const mock = new MockAdapter(axios.create())
    const notifier = createFakeNotifier()
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router: memoryRouter(),
      notifier,
      retry: false,
    })
    mock.onPost(/\/orders$/).reply(500, {})
    const cache = runtime.queryClient.getMutationCache()
    const run = (meta?: MutationMeta) =>
      cache
        .build(runtime.queryClient, { mutationFn: () => runtime.http.post('/orders', {}), meta })
        .execute(undefined)
        .catch(() => undefined)

    await run()
    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500, code: 'SERVER_ERROR' })

    await run({ errors: { 500: { field: 'code', message: 'colors.codeTaken' } } })
    expect(notifier.error).toHaveBeenCalledTimes(1)
  })

  it('toasts a query error once', async () => {
    const mock = new MockAdapter(axios.create())
    const notifier = createFakeNotifier()
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router: memoryRouter(),
      notifier,
      retry: false,
    })
    mock.onGet(/\/products$/).reply(500, {})

    await runtime.queryClient
      .query({ queryKey: ['products'], queryFn: () => runtime.http.get('/products') })
      .catch(() => undefined)

    expect(notifier.error).toHaveBeenCalledTimes(1)
  })

  it('only redirects on expired session: the session itself shows no toast', async () => {
    const mock = new MockAdapter(axios.create())
    const notifier = createFakeNotifier()
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router: memoryRouter(),
      notifier,
      session: { accessToken: 'expired' },
    })
    mock.onGet(/\/me$/).reply(401, {})
    mock.onPost(/\/auth\/refresh$/).reply(401, { message: 'Invalid refresh token' })

    await runtime.http.get('/me').catch(() => undefined)

    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('toasts each query rejected by an expired session, titled with its own operation', async () => {
    const mock = new MockAdapter(axios.create())
    const notifier = createFakeNotifier()
    const runtime = createAppRuntime({
      transport: mock.adapter(),
      router: memoryRouter(),
      notifier,
      retry: false,
      session: { accessToken: 'expired' },
    })
    mock.onGet(/\/products$/).reply(401, {})
    mock.onGet(/\/categories$/).reply(401, {})
    mock.onPost(/\/auth\/refresh$/).reply(401, {})

    await Promise.all([
      runtime.queryClient
        .query({
          queryKey: ['products'],
          queryFn: () => runtime.http.get('/products'),
          meta: { errorContext: 'errorContext.products.list' },
        })
        .catch(() => undefined),
      runtime.queryClient
        .query({
          queryKey: ['categories'],
          queryFn: () => runtime.http.get('/categories'),
          meta: { errorContext: 'errorContext.categories.list' },
        })
        .catch(() => undefined),
    ])

    // Mỗi query một lỗi riêng, không gộp; tiêu đề theo thao tác kiểm ở queryClient.spec.
    expect(notifier.error).toHaveBeenCalledTimes(2)
    const [first, second] = notifier.error.mock.calls.map(([error]) => error)
    expect(first).not.toBe(second)
  })

  it('stays on the login page, keeping ?redirect=, when a session ends there', async () => {
    const router = memoryRouter()
    await router.push('/login?redirect=/products')
    const runtime = createAppRuntime({ router, session: { accessToken: 't' } })

    await runtime.session.logout()
    await new Promise((r) => setTimeout(r))

    expect(router.currentRoute.value.fullPath).toBe('/login?redirect=/products')
  })
})
