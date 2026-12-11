import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import { buildUser } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

import ProfileView from './ProfileView.vue'

const STRONG = 'Abcdefgh1234!xy'
const USER = buildUser({ name: 'Lan', email: 'lan@shop.vn', role: 'STAFF' })

function render() {
  return renderWithPlugins(ProfileView, {
    session: { accessToken: 'at' },
    user: USER,
    mount: { attachTo: document.body },
  })
}

type Wrapper = ReturnType<typeof render>['wrapper']

async function submitPassword(wrapper: Wrapper, current: string, next: string, confirm = next) {
  await wrapper.find('input[name="currentPassword"]').setValue(current)
  await wrapper.find('input[name="newPassword"]').setValue(next)
  await wrapper.find('input[name="confirmPassword"]').setValue(confirm)
  await wrapper.findAll('form')[1]?.trigger('submit')
  await flushPromises()
}

describe('ProfileView', () => {
  it('shows email and the fixed role as read-only next to the editable name', () => {
    const { wrapper } = render()

    expect(wrapper.find('input[name="fullName"]').element).toHaveProperty('value', 'Lan')
    expect(wrapper.text()).toContain('lan@shop.vn')
    expect(wrapper.text()).toContain('Quản lý shop')
    expect(wrapper.find('input[name="email"]').exists()).toBe(false)
  })

  it('saves a new name through PATCH /me', async () => {
    const { wrapper, http, notifier } = render()
    http.onPatch(/\/me$/).reply(200, { id: USER.id, email: USER.email, fullName: 'Lan Nguyễn', accountType: 'STAFF' })

    await wrapper.find('input[name="fullName"]').setValue('Lan Nguyễn')
    await wrapper.findAll('form')[0]?.trigger('submit')
    await flushPromises()

    expect(JSON.parse(http.history.patch[0]?.data as string)).toEqual({ fullName: 'Lan Nguyễn' })
    expect(notifier.success).toHaveBeenCalledWith('common.saved')
  })

  it('changes the password, keeps this session and says other devices were signed out', async () => {
    const { wrapper, http, notifier, runtime } = render()
    http.onPut(/\/me\/password$/).reply(200, { accessToken: 'at-2', user: { id: USER.id } })

    await submitPassword(wrapper, 'old-password', STRONG)

    expect(JSON.parse(http.history.put[0]?.data as string)).toEqual({
      currentPassword: 'old-password',
      newPassword: STRONG,
    })
    expect(runtime.session.getAccessToken()).toBe('at-2')
    expect(notifier.success).toHaveBeenCalledWith('auth.profile.passwordChanged')
    expect(wrapper.find('input[name="currentPassword"]').element).toHaveProperty('value', '')
  })

  it('toasts a Backend field error once, like any undeclared API error', async () => {
    const { wrapper, http, notifier } = render()
    http.onPut(/\/me\/password$/).reply(422, {
      statusCode: 422,
      code: 'BUSINESS_RULE',
      message: 'New password was used before',
      details: { fields: { newPassword: ['reused'] } },
      requestId: 'r1',
    })

    await submitPassword(wrapper, 'old-password', STRONG)

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).not.toContain('reused')
  })

  it('shows a wrong current password under that field instead of a toast', async () => {
    const { wrapper, http, notifier } = render()
    http.onPut(/\/me\/password$/).reply(400, {
      statusCode: 400,
      code: 'current_password_incorrect',
      message: 'Current password is incorrect',
      requestId: 'r1',
    })

    await submitPassword(wrapper, 'wrong', STRONG)

    expect(wrapper.text()).toContain('Mật khẩu hiện tại không đúng')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('blocks a new password that breaks BR-AUTH-03 without calling the API', async () => {
    const { wrapper, http } = render()

    await submitPassword(wrapper, 'old-password', 'short')

    expect(wrapper.text()).toContain('Ít nhất 15 ký tự')
    expect(http.history.put).toHaveLength(0)
  })
})
