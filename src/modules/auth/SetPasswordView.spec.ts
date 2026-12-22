import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { buildUser, toUserDto } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

import SetPasswordView from './SetPasswordView.vue'

const STRONG = 'Abcdefgh1234!xy'
const LINK_INVALID = 'Link không còn hiệu lực'
const ME = toUserDto(buildUser({ role: 'STAFF' }))

async function render(query: Record<string, string> = { token: 'tok-1' }) {
  const Blank = { render: () => null }
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Blank },
      { path: '/login', name: 'auth.login', component: Blank },
      { path: '/forgot-password', name: 'auth.forgot-password', component: Blank },
      { path: '/set-password', name: 'auth.set-password', component: Blank },
    ],
  })
  await router.push({ name: 'auth.set-password', query })
  const result = renderWithPlugins(SetPasswordView, { session: {}, router })
  await flushPromises()
  return { ...result, router }
}

async function fill(wrapper: Awaited<ReturnType<typeof render>>['wrapper'], password: string, confirm: string) {
  await wrapper.find('input[name="password"]').setValue(password)
  await wrapper.find('input[name="confirmPassword"]').setValue(confirm)
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

describe('SetPasswordView', () => {
  it('opens the set-password form for a link with a token', async () => {
    const { wrapper } = await render()

    expect(wrapper.find('h1').text()).toBe('Đặt mật khẩu')
    expect(wrapper.find('form').exists()).toBe(true)
    expect(wrapper.text()).not.toContain(LINK_INVALID)
  })

  it('shows the invalid-link state and no form when the link has no token', async () => {
    const { wrapper } = await render({})

    expect(wrapper.get('[role="alert"]').text()).toContain(LINK_INVALID)
    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('removes the token from the address bar once it is read', async () => {
    const { router } = await render({ token: 'tok-1', foo: 'bar' })

    expect(router.currentRoute.value.query).toEqual({ foo: 'bar' })
    expect(router.currentRoute.value.name).toBe('auth.set-password')
  })

  it('lists the password conditions while typing', async () => {
    const { wrapper } = await render()

    await wrapper.find('input[name="password"]').setValue('abc')

    // "abc" chỉ đạt điều kiện chữ thường: còn 4 điều kiện chưa đạt.
    expect(wrapper.findAll('li[data-met="false"]')).toHaveLength(4)
    expect(wrapper.findAll('li[data-met="true"]').map((li) => li.text())).toEqual([
      expect.stringContaining('chữ thường'),
    ])
  })

  it.each([
    ['a weak password', 'abc', 'abc'],
    ['a mismatched confirmation', STRONG, `${STRONG}x`],
  ])('sends no request for %s', async (_label, password, confirm) => {
    const { wrapper, http } = await render()

    await fill(wrapper, password, confirm)

    expect(http.history.post).toHaveLength(0)
  })

  it('still sends the token from the link after it left the address bar', async () => {
    const { wrapper, http } = await render()
    http.onPost(/\/auth\/set-password$/).reply(() => new Promise(() => {}))

    await fill(wrapper, STRONG, STRONG)

    expect(JSON.parse(http.history.post[0]?.data as string)).toEqual({ token: 'tok-1', password: STRONG })
    expect(wrapper.find('button[type="submit"]').attributes('disabled')).toBeDefined()
  })

  it('opens a session and lands on home after the password is set', async () => {
    const { wrapper, http, router, runtime } = await render()
    http.onPost(/\/auth\/set-password$/).reply(200, { accessToken: 'at-new', user: { id: ME.id } })
    http.onGet(/\/me$/).reply(200, ME)

    await fill(wrapper, STRONG, STRONG)

    expect(runtime.session.getAccessToken()).toBe('at-new')
    expect(router.currentRoute.value.name).toBe('home')
  })

  it('shows the invalid-link state with the reset-link button and its scope note on a 400, without a toast', async () => {
    const { wrapper, http, notifier } = await render()
    http.onPost(/\/auth\/set-password$/).reply(400, { code: 'invalid_link', message: 'invalid' })

    await fill(wrapper, STRONG, STRONG)

    const alert = wrapper.get('[role="alert"]')
    expect(alert.text()).toContain(LINK_INVALID)
    expect(alert.text()).toContain('chỉ dành cho Tài khoản đã đặt mật khẩu')
    expect(alert.text()).toContain('Yêu cầu link đặt lại')
    expect(alert.text()).not.toMatch(/Gửi lại Lời mời/)
    expect(wrapper.find('form').exists()).toBe(false)
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('hands other server errors to the notifier and keeps the form', async () => {
    const { wrapper, http, notifier, router } = await render()
    http.onPost(/\/auth\/set-password$/).reply(500)

    await fill(wrapper, STRONG, STRONG)

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(wrapper.find('form').exists()).toBe(true)
    expect(router.currentRoute.value.name).toBe('auth.set-password')
  })
})
