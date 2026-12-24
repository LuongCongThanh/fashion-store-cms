import { onlineManager } from '@tanstack/vue-query'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { ErrorCode } from '@shared/api/errors/errorCode'
import { buildUser, toUserDto } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

import type { SessionSnapshot } from '@shared/api/session/session'

import { useAuth } from './useAuth'

const USER = buildUser({ name: 'Lan', role: 'STAFF', permissions: ['CATALOG_CATEGORY_VIEW'] })
/** Response `GET /me` của USER: login không trả Quyền nên useAuth nạp lại qua đây. */
const ME = toUserDto(USER)

/** Render một component dùng useAuth() và trả ra instance để gọi hành động. */
function renderAuth(session: SessionSnapshot = {}) {
  let auth!: ReturnType<typeof useAuth>
  const Host = defineComponent({
    setup() {
      auth = useAuth()
      return () => h('span', auth.user.value?.name ?? 'guest')
    },
  })
  const result = renderWithPlugins(Host, { session })
  return { ...result, auth: () => auth }
}

describe('useAuth', () => {
  it('logs in and stores the staff user returned by BE', async () => {
    const { http, wrapper, auth } = renderAuth()
    http.onPost(/\/auth\/login$/).reply(200, {
      accessToken: 'at-1',
      user: { id: USER.id, email: USER.email, fullName: USER.name, role: 'STAFF', emailVerified: true },
    })
    http.onGet(/\/me$/).reply(200, ME)

    await auth().login({ email: 'lan@shop.vn', password: 'secret' })
    await flushPromises()

    expect(JSON.parse(http.history.post[0]?.data as string)).toEqual({
      email: 'lan@shop.vn',
      password: 'secret',
    })
    expect(auth().isAuthenticated.value).toBe(true)
    expect(wrapper.text()).toBe('Lan')
    expect(auth().can('CATALOG_CATEGORY_VIEW')).toBe(true)
    expect(auth().can('CATALOG_CATEGORY_MANAGE')).toBe(false)
  })

  it('sets the password from an email link and opens a session for that account', async () => {
    const { http, wrapper, auth, runtime } = renderAuth()
    http.onPost(/\/auth\/set-password$/).reply(200, {
      accessToken: 'at-new',
      user: { id: USER.id, email: USER.email, fullName: null, role: 'STAFF', emailVerified: true },
    })
    http.onGet(/\/me$/).reply(200, ME)

    await auth().setPassword({ token: 'tok', password: 'Abcdefgh1234!xy' })
    await flushPromises()

    expect(runtime.session.getAccessToken()).toBe('at-new')
    expect(wrapper.text()).toBe('Lan')
    expect(auth().can('CATALOG_CATEGORY_VIEW')).toBe(true)
  })

  it('drops the data of an account already signed in when a set-password link opens another session', async () => {
    const { http, auth, runtime } = renderAuth({ accessToken: 'at-admin' })
    runtime.queryClient.setQueryData(['admin-only'], { secret: true })
    http.onPost(/\/auth\/set-password$/).reply(200, { accessToken: 'at-new', user: { id: USER.id } })
    http.onGet(/\/me$/).reply(200, ME)

    await auth().setPassword({ token: 'tok', password: 'Abcdefgh1234!xy' })
    await flushPromises()

    expect(runtime.queryClient.getQueryData(['admin-only'])).toBeUndefined()
    expect(runtime.session.getAccessToken()).toBe('at-new')
  })

  it('revokes the new session when the account cannot be loaded after setting the password', async () => {
    const { http, auth, runtime } = renderAuth()
    http.onPost(/\/auth\/set-password$/).reply(200, { accessToken: 'at-new', user: { id: USER.id } })
    http.onGet(/\/me$/).reply(403, { code: 'FORBIDDEN' })
    http.onPost(/\/auth\/logout$/).reply(204)

    await expect(auth().setPassword({ token: 'tok', password: 'Abcdefgh1234!xy' })).rejects.toBeDefined()
    await flushPromises()

    expect(runtime.session.getAccessToken()).toBeNull()
    expect(http.history.post.map((r) => r.url)).toContain('/auth/logout')
  })

  it('logs out: clears the user and goes back to login', async () => {
    const { http, wrapper, auth, runtime } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(200, ME)
    await auth().ensureUser()
    await flushPromises()
    expect(wrapper.text()).toBe('Lan')

    http.onPost(/\/auth\/logout$/).reply(200, { message: 'ok' })
    await auth().logout()
    await flushPromises()

    expect(auth().isAuthenticated.value).toBe(false)
    expect(wrapper.text()).toBe('guest')
    expect(runtime.router.currentRoute.value.name).toBe('auth.login')
  })

  it('reloads the current user from a restored session only once', async () => {
    const { http, auth } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(200, ME)

    await Promise.all([auth().ensureUser(), auth().ensureUser()])
    await auth().ensureUser()

    expect(http.history.get).toHaveLength(1)
    expect(auth().can('CATALOG_CATEGORY_VIEW')).toBe(true)
  })

  // Router guard gọi useAuth() ngoài setup(): không được để lại observer nào trên mutation cache mỗi lần điều hướng.
  it('loads the account from outside setup() without leaving a mutation observer behind', async () => {
    const { http, wrapper, runtime } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(200, ME)
    const observerEvents: string[] = []
    runtime.queryClient.getMutationCache().subscribe((event) => {
      if (event.type === 'observerAdded') observerEvents.push(event.type)
    })

    const auth = wrapper.vm.$.appContext.app.runWithContext(() => useAuth())
    await auth.ensureUser()

    expect(auth.can('CATALOG_CATEGORY_VIEW')).toBe(true)
    expect(observerEvents).toEqual([])
  })

  it('keeps the session when GET /me fails for a network reason', async () => {
    const { http, auth } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).networkError()

    await expect(auth().ensureUser()).rejects.toBeDefined()

    expect(auth().isAuthenticated.value).toBe(true)
    expect(http.history.post).toHaveLength(0)
  })

  it('does not call GET /me without a session', async () => {
    const { http, auth } = renderAuth()
    http.onPost(/\/auth\/refresh$/).reply(401, { message: 'Missing refresh token' })

    await auth().ensureUser()

    expect(http.history.get).toHaveLength(0)
  })
  it('ends the session and revokes the cookie when GET /me rejects the token', async () => {
    const { http, auth } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(403, { statusCode: 403, message: 'Forbidden', requestId: 'r1' })
    http.onPost(/\/auth\/logout$/).reply(204)

    await auth().ensureUser()

    expect(auth().isAuthenticated.value).toBe(false)
    expect(http.history.post.map((r) => r.url)).toContain('/auth/logout')
  })

  it.each([
    ['an expired session (401, refresh refused)', 401],
    ['a refused account (403)', 403],
  ])('tells the user once why the session ended on %s while loading the account', async (_label, status) => {
    const { http, auth, notifier } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(status, {})
    http.onPost(/\/auth\/refresh$/).reply(401, {})
    http.onPost(/\/auth\/logout$/).reply(204)

    await auth().ensureUser()
    await flushPromises()

    expect(auth().isAuthenticated.value).toBe(false)
    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status })
  })

  it('updates the profile name and keeps the returned account in the store', async () => {
    const { http, wrapper, auth } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(200, ME)
    http.onPatch(/\/me$/).reply(200, { ...ME, fullName: 'Lan Nguyễn' })
    await auth().ensureUser()

    await auth().updateProfile({ fullName: 'Lan Nguyễn' })
    await flushPromises()

    expect(JSON.parse(http.history.patch[0]?.data as string)).toEqual({ fullName: 'Lan Nguyễn' })
    expect(wrapper.text()).toBe('Lan Nguyễn')
  })

  it('changes the password and keeps this session on the new access token', async () => {
    const { http, auth, runtime } = renderAuth({ accessToken: 'at' })
    http.onGet(/\/me$/).reply(200, ME)
    http.onPut(/\/me\/password$/).reply(200, { accessToken: 'at-2', user: { id: USER.id } })
    await auth().ensureUser()

    await auth().changePassword({ currentPassword: 'old', newPassword: 'new' })

    expect(JSON.parse(http.history.put[0]?.data as string)).toEqual({ currentPassword: 'old', newPassword: 'new' })
    expect(runtime.session.getAccessToken()).toBe('at-2')
    expect(auth().user.value?.id).toBe(USER.id)
  })

  it('logs out of every device: revokes all sessions on BE and clears local state', async () => {
    const { http, auth, runtime } = renderAuth({ accessToken: 'at' })
    http.onPost(/\/auth\/logout-all$/).reply(204)

    await auth().logoutAll()
    await flushPromises()

    expect(http.history.post.map((r) => r.url)).toEqual(['/auth/logout-all'])
    expect(auth().isAuthenticated.value).toBe(false)
    expect(runtime.router.currentRoute.value.name).toBe('auth.login')
  })
})

describe.each([
  ['logout', '/auth/logout'],
  ['logoutAll', '/auth/logout-all'],
] as const)('useAuth().%s when the session is not easily revoked', (action, url) => {
  afterEach(() => {
    onlineManager.setOnline(true)
  })

  const postsOf = (http: ReturnType<typeof renderAuth>['http']) =>
    http.history.post.map((request) => [request.url, request.headers?.Authorization])

  /** Đúng một thông báo "phiên có thể chưa được đóng". */
  function expectNotRevokedNotice(notifier: ReturnType<typeof renderAuth>['notifier'], status: number) {
    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status, code: ErrorCode.SESSION_NOT_REVOKED })
  }

  /** Phiên đã nạp Tài khoản và dữ liệu, access token hết hạn; `signOut` bấm đăng xuất rồi chờ điều hướng xong. */
  async function renderExpired() {
    const result = renderAuth({ accessToken: 'expired' })
    result.http.onGet(/\/me$/).reply(200, ME)
    await result.auth().ensureUser()
    expect(result.auth().user.value?.id).toBe(USER.id)
    result.runtime.queryClient.setQueryData(['account-data'], { secret: true })
    const signOut = async () => {
      await result.auth()[action]()
      await flushPromises()
    }
    const expectLoggedOut = () => {
      expect(result.auth().isAuthenticated.value).toBe(false)
      expect(result.auth().user.value).toBeNull()
      expect(result.runtime.queryClient.getQueryData(['account-data'])).toBeUndefined()
      expect(result.runtime.router.currentRoute.value.fullPath).toBe('/login')
    }
    return { ...result, signOut, expectLoggedOut }
  }

  it('refreshes an expired access token once, then revokes the session with the new token', async () => {
    const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
    http.onPost(url).replyOnce(401, { code: 'UNAUTHORIZED' }).onPost(url).reply(200, { message: 'ok' })
    http.onPost('/auth/refresh').reply(200, { accessToken: 'fresh' })

    await signOut()

    expect(postsOf(http)).toEqual([
      [url, 'Bearer expired'],
      ['/auth/refresh', undefined],
      [url, 'Bearer fresh'],
    ])
    expectLoggedOut()
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('goes to a plain login page without a toast when Backend already ended the session', async () => {
    const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
    http.onPost(url).reply(401, { code: 'UNAUTHORIZED' })
    http.onPost('/auth/refresh').reply(401, { code: 'UNAUTHORIZED' })

    await signOut()

    expect(postsOf(http).map(([path]) => path)).toEqual([url, '/auth/refresh'])
    expectLoggedOut()
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('does not refresh again when the new token is refused too, and says the session may still be open', async () => {
    const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
    http.onPost(url).reply(401, { code: 'UNAUTHORIZED' })
    http.onPost('/auth/refresh').reply(200, { accessToken: 'fresh' })

    await signOut()

    expect(postsOf(http).map(([path]) => path)).toEqual([url, '/auth/refresh', url])
    expectLoggedOut()
    expectNotRevokedNotice(notifier, 401)
  })

  it.each([
    ['network error', 'logout', 0],
    ['500', 'logout', 500],
    ['429', 'logout', 429],
    ['network error', 'refresh', 0],
    ['503', 'refresh', 503],
    ['429', 'refresh', 429],
  ] as const)(
    'still logs out and says once that the session may still be open on a %s at the %s call',
    async (_label, failing, status) => {
      const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
      if (failing === 'refresh') http.onPost(url).reply(401, { code: 'UNAUTHORIZED' })
      const failingCall = http.onPost(failing === 'refresh' ? '/auth/refresh' : url)
      if (status === 0) failingCall.networkError()
      else failingCall.reply(status, {})

      await signOut()

      expectLoggedOut()
      expectNotRevokedNotice(notifier, status)
    },
  )

  // Vue Query tạm dừng mutation khi trình duyệt báo mất mạng: đăng xuất không được chờ có mạng lại.
  it('logs out at once while the browser is offline', async () => {
    const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
    http.onPost(url).networkError()
    onlineManager.setOnline(false)

    void signOut()
    await flushPromises()

    expectLoggedOut()
    expectNotRevokedNotice(notifier, 0)
  })

  it('says the session may still be open when the call sent again with the new token fails', async () => {
    const { http, notifier, signOut, expectLoggedOut } = await renderExpired()
    http.onPost(url).replyOnce(401, { code: 'UNAUTHORIZED' }).onPost(url).reply(503, {})
    http.onPost('/auth/refresh').reply(200, { accessToken: 'fresh' })

    await signOut()

    expectLoggedOut()
    expectNotRevokedNotice(notifier, 503)
  })

  it('ends on a plain login page when a request of the page shares the refused refresh', async () => {
    const { http, runtime, signOut, expectLoggedOut } = await renderExpired()
    http.onGet('/orders').reply(401, { code: 'UNAUTHORIZED' })
    http.onPost(url).reply(401, { code: 'UNAUTHORIZED' })
    http.onPost('/auth/refresh').reply(401, { code: 'UNAUTHORIZED' })

    const pageRequest = runtime.http.get('/orders').catch(() => undefined)
    await Promise.all([pageRequest, signOut()])
    await flushPromises()

    expect(postsOf(http).filter(([path]) => path === '/auth/refresh')).toHaveLength(1)
    expectLoggedOut()
  })
})
