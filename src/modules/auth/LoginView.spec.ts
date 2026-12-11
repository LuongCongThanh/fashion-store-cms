import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { buildUser, buildUserDto } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

import LoginView from './LoginView.vue'

async function renderLogin(query = '') {
  const Blank = { render: () => null }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/login', name: 'auth.login', component: Blank },
      { path: '/forgot-password', name: 'auth.forgot-password', component: Blank },
      { path: '/:rest(.*)*', name: 'home', component: Blank },
    ],
  })
  await router.push(`/login${query}`)
  const result = renderWithPlugins(LoginView, { router, session: {} })
  return { ...result, router }
}

async function fill(wrapper: Awaited<ReturnType<typeof renderLogin>>['wrapper'], email: string, password: string) {
  await wrapper.find('input[name="email"]').setValue(email)
  await wrapper.find('input[name="password"]').setValue(password)
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

describe('LoginView', () => {
  it('shows validation errors and sends nothing when fields are invalid', async () => {
    const { wrapper, http } = await renderLogin()

    await fill(wrapper, 'not-an-email', '')

    expect(wrapper.text()).toContain('Email không hợp lệ')
    expect(wrapper.text()).toContain('Không được để trống')
    expect(http.history.post).toHaveLength(0)
  })

  it('signs in and goes to the safe redirect target', async () => {
    const { wrapper, http, router } = await renderLogin('?redirect=/design-system')
    const user = buildUser()
    http.onPost(/\/auth\/login$/).reply(200, {
      accessToken: 'at-1',
      user: { id: user.id, email: user.email, fullName: user.name, role: user.role, emailVerified: true },
    })
    http.onGet(/\/me$/).reply(200, buildUserDto({ id: user.id, email: user.email, fullName: user.name }))

    await fill(wrapper, 'lan@shop.vn', 'secret')

    expect(JSON.parse(http.history.post[0]?.data as string)).toEqual({
      email: 'lan@shop.vn',
      password: 'secret',
    })
    expect(router.currentRoute.value.fullPath).toBe('/design-system')
    expect(localStorage.getItem('cms.session.accessToken')).toBeNull()
  })

  it('ignores an external redirect and goes to /', async () => {
    const { wrapper, http, router } = await renderLogin('?redirect=//evil.com')
    const user = buildUser()
    http.onPost(/\/auth\/login$/).reply(200, {
      accessToken: 'at-1',
      user: { id: user.id, email: user.email, fullName: user.name, role: user.role, emailVerified: true },
    })
    http.onGet(/\/me$/).reply(200, buildUserDto({ id: user.id, email: user.email, fullName: user.name }))

    await fill(wrapper, 'lan@shop.vn', 'secret')

    expect(router.currentRoute.value.fullPath).toBe('/')
  })

  it('does not expose the obsolete Remember me control', async () => {
    const { wrapper } = await renderLogin()

    expect(wrapper.find('[role="checkbox"]').exists()).toBe(false)
  })

  it('shows one generic message on wrong credentials', async () => {
    const { wrapper, http, router, notifier } = await renderLogin()
    http.onPost(/\/auth\/login$/).reply(401, { code: 'UNAUTHORIZED', message: 'bad' })

    await fill(wrapper, 'lan@shop.vn', 'wrong')

    expect(wrapper.text()).toContain('Email hoặc mật khẩu không đúng')
    expect(router.currentRoute.value.name).toBe('auth.login')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('shows the same generic message when BE refuses a customer account on the back-office surface', async () => {
    const { wrapper, http, router, notifier } = await renderLogin()
    // BR-AUTH-08: sai bề mặt trả cùng 401 như sai mật khẩu, không lộ email đó là Khách hàng.
    http.onPost(/\/auth\/login$/).reply(401, { statusCode: 401, message: 'Invalid credentials', requestId: 'r1' })

    await fill(wrapper, 'c@shop.vn', 'secret')

    expect(http.history.post[0]?.headers?.['X-Client-Surface']).toBe('backoffice')
    expect(wrapper.text()).toContain('Email hoặc mật khẩu không đúng')
    expect(http.history.get).toHaveLength(0)
    expect(router.currentRoute.value.name).toBe('auth.login')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it.each([401, 403])(
    'shows one account message, no refresh and no toast, and keeps ?redirect= when GET /me answers %i after a valid sign-in',
    async (status) => {
      const { wrapper, http, router, notifier } = await renderLogin('?redirect=/products')
      http.onPost(/\/auth\/login$/).reply(200, { accessToken: 'at-1' })
      http.onGet(/\/me$/).reply(status, {})
      http.onPost(/\/auth\/logout$/).reply(204)

      await fill(wrapper, 'lan@shop.vn', 'secret')

      expect(wrapper.text()).toContain('Không thể mở phiên làm việc cho tài khoản này')
      expect(wrapper.text()).not.toContain('Email hoặc mật khẩu không đúng')
      expect(http.history.post.some((r) => r.url?.endsWith('/auth/refresh'))).toBe(false)
      expect(notifier.error).not.toHaveBeenCalled()
      expect(router.currentRoute.value.fullPath).toBe('/login?redirect=/products')
    },
  )

  it('toasts a network failure of GET /me after sign-in, without a form message', async () => {
    const { wrapper, http, notifier } = await renderLogin()
    http.onPost(/\/auth\/login$/).reply(200, { accessToken: 'at-1' })
    http.onGet(/\/me$/).networkError()
    http.onPost(/\/auth\/logout$/).reply(204)

    await fill(wrapper, 'lan@shop.vn', 'secret')

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ code: 'NETWORK_ERROR' })
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('leaves validation to the form, not to the browser', async () => {
    const { wrapper } = await renderLogin()

    expect(wrapper.find('form').attributes('novalidate')).toBeDefined()
  })

  it('hands other errors to the notifier', async () => {
    const { wrapper, http, notifier } = await renderLogin()
    http.onPost(/\/auth\/login$/).reply(500, {})

    await fill(wrapper, 'lan@shop.vn', 'secret')

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).not.toContain('Email hoặc mật khẩu không đúng')
  })

  it('disables the submit button while signing in', async () => {
    const { wrapper, http } = await renderLogin()
    http.onPost(/\/auth\/login$/).reply(() => new Promise(() => {}))

    await fill(wrapper, 'lan@shop.vn', 'secret')

    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
  })

  it('toggles password visibility', async () => {
    const { wrapper } = await renderLogin()
    const input = () => wrapper.find('input[name="password"]')
    expect(input().attributes('type')).toBe('password')

    await wrapper.find('[data-action="toggle-password"]').trigger('click')

    expect(input().attributes('type')).toBe('text')
  })

  it('links to forgot password', async () => {
    const { wrapper } = await renderLogin()

    expect(wrapper.find('a[href="/forgot-password"]').exists()).toBe(true)
  })
})
