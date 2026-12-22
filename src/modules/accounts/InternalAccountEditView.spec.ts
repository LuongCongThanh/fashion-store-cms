import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import type MockAdapter from 'axios-mock-adapter'

import { renderFeature } from '@testing/renderFeature'

import type { InternalAccountStatus } from '@modules/accounts/lib/api/accounts.api'

import InternalAccountEditView from './InternalAccountEditView.vue'

const MANAGE = ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE']

function staff(status: InternalAccountStatus = 'ACTIVE', overrides: Record<string, unknown> = {}) {
  return {
    id: 'u1',
    email: 'lan@shop.vn',
    fullName: 'Lan',
    role: 'STAFF',
    status,
    invitationStatus: status === 'ACTIVE' ? 'ACCEPTED' : 'PENDING',
    invitationExpiresAt: null,
    createdAt: 'x',
    updatedAt: 'y',
    ...overrides,
  }
}

async function renderEdit(mock: (http: MockAdapter) => void, permissions: readonly string[] = MANAGE) {
  return renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: [...permissions],
    mock,
  })
}

type Wrapper = Awaited<ReturnType<typeof renderEdit>>['wrapper']

function button(wrapper: Wrapper, label: string) {
  return wrapper.findAll('button').find((b) => b.text() === label)
}

function dialog() {
  return document.querySelector('[role="dialog"]')
}

/** Bấm một nút trong hộp xác nhận thật (Nuxt UI teleport ra body). */
async function answerDialog(label: string) {
  const target = [...document.querySelectorAll('[role="dialog"] button')].find(
    (b) => b.textContent.trim() === label,
  ) as HTMLButtonElement | undefined
  expect(target).toBeDefined()
  target?.click()
  await flushPromises()
}

it('preserves an unsaved name when a background refresh returns a changed server name', async () => {
  let name = 'Lan'
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(() => [200, staff('ACTIVE', { fullName: name })])
  })
  await wrapper.find('input[name="name"]').setValue('Lan đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Lan đang sửa')
})

it('preserves an unsaved email when a background refresh returns a changed server email', async () => {
  let email = 'lan@shop.vn'
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(() => [200, staff('ACTIVE', { email })])
  })
  await wrapper.find('input[name="email"]').setValue('lan.dang.sua@shop.vn')
  email = 'server.moi@shop.vn'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="email"]').element).toHaveProperty('value', 'lan.dang.sua@shop.vn')
})

it('takes the refreshed server name while the field is untouched', async () => {
  let name = 'Lan'
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(() => [200, staff('ACTIVE', { fullName: name })])
  })
  name = 'Lan Nguyễn'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Lan Nguyễn')
})

it.each([
  ['PENDING', MANAGE, true],
  ['ACTIVE', MANAGE, false],
  ['DISABLED', MANAGE, false],
  ['PENDING', ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW'], false],
] as const)('shows the resend button for a %s account with %j: %s', async (status, permissions, shown) => {
  const { wrapper } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff(status))
  }, permissions)

  expect(button(wrapper, 'Gửi lại Lời mời') !== undefined).toBe(shown)
})

it('resends the invitation of a pending account', async () => {
  const { wrapper, http, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('PENDING'))
    http.onPost(/\/admin\/staff\/u1\/invitations$/).reply(201, staff('PENDING'))
  })

  await button(wrapper, 'Gửi lại Lời mời')?.trigger('click')
  await flushPromises()

  expect(http.history.post.map((request) => request.url)).toEqual(['/admin/staff/u1/invitations'])
  expect(notifier.success).toHaveBeenCalledWith('internalAccounts.invitationResent')
})

it('saves a changed name alone without asking for confirmation', async () => {
  const { wrapper, http, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
    http.onPatch(/\/admin\/staff\/u1$/).reply(200, staff('ACTIVE', { fullName: 'Lan mới' }))
  })

  await wrapper.find('input[name="name"]').setValue('Lan mới')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(dialog()).toBeNull()
  expect(JSON.parse(http.history.patch[0]?.data as string)).toEqual({ fullName: 'Lan mới' })
  expect(notifier.success).toHaveBeenCalledWith('common.saved')
})

it('asks before saving a new email and sends nothing when cancelled', async () => {
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
  })

  await wrapper.find('input[name="email"]').setValue('lan.moi@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  // US-1001 AC5: đăng xuất mọi thiết bị, xoá mật khẩu cũ, Lời mời mới tới email mới.
  expect(dialog()?.textContent).toContain('lan.moi@shop.vn')
  expect(dialog()?.textContent).toContain('đăng xuất khỏi mọi thiết bị')
  expect(dialog()?.textContent).toContain('mật khẩu cũ bị xoá')
  expect(dialog()?.textContent).toContain('Lời mời mới được gửi tới email mới')
  await answerDialog('Huỷ')

  expect(http.history.patch).toHaveLength(0)
})

it('sends only the new email once the change is confirmed', async () => {
  const { wrapper, http, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
    http.onPatch(/\/admin\/staff\/u1$/).reply(200, staff('PENDING', { email: 'lan.moi@shop.vn' }))
  })

  await wrapper.find('input[name="email"]').setValue('lan.moi@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  await answerDialog('Đổi email')

  expect(JSON.parse(http.history.patch[0]?.data as string)).toEqual({ email: 'lan.moi@shop.vn' })
  expect(notifier.success).toHaveBeenCalledWith('internalAccounts.emailChanged')
})

it('tells that a disabled account gets no invitation when its email changes', async () => {
  const { wrapper, http, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED'))
    http.onPatch(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED', { email: 'lan.moi@shop.vn' }))
  })

  await wrapper.find('input[name="email"]').setValue('lan.moi@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(dialog()?.textContent).toContain('không có Lời mời')
  expect(dialog()?.textContent).not.toContain('Lời mời mới được gửi tới email mới')
  await answerDialog('Đổi email')

  expect(http.history.patch).toHaveLength(1)
  expect(notifier.success).toHaveBeenCalledWith('common.saved')
})

it('shows a taken email under the email field', async () => {
  const { wrapper, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
    http.onPatch(/\/admin\/staff\/u1$/).reply(409, { statusCode: 409, message: 'Email taken', requestId: 'r1' })
  })

  await wrapper.find('input[name="email"]').setValue('minh@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  await answerDialog('Đổi email')

  expect(wrapper.find('input[name="email"]').attributes('aria-invalid')).toBe('true')
  expect(wrapper.text()).toContain('Email đã được sử dụng')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('asks before disabling an account', async () => {
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
    http.onPost(/\/admin\/staff\/u1\/disable$/).reply(200, staff('DISABLED'))
  })

  await button(wrapper, 'Vô hiệu hoá')?.trigger('click')
  await flushPromises()
  expect(dialog()?.textContent).toContain('Vô hiệu hoá tài khoản "Lan"?')
  await answerDialog('Vô hiệu hoá')

  expect(http.history.post.map((request) => request.url)).toEqual(['/admin/staff/u1/disable'])
})

it('sends nothing when re-enabling is cancelled', async () => {
  const { wrapper, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED'))
  })

  await button(wrapper, 'Kích hoạt lại')?.trigger('click')
  await flushPromises()
  expect(dialog()?.textContent).toContain('Kích hoạt lại tài khoản "Lan"?')
  await answerDialog('Huỷ')

  expect(http.history.post).toHaveLength(0)
})

it.each([
  ['ACTIVE', 'internalAccounts.enabled'],
  ['PENDING', 'internalAccounts.enabledNeedsInvitation'],
] as const)('re-enables an account that comes back %s with the matching message', async (result, message) => {
  const { wrapper, http, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED'))
    http.onPost(/\/admin\/staff\/u1\/enable$/).reply(200, staff(result))
  })

  await button(wrapper, 'Kích hoạt lại')?.trigger('click')
  await flushPromises()
  await answerDialog('Kích hoạt lại')

  expect(http.history.post.map((request) => request.url)).toEqual(['/admin/staff/u1/enable'])
  expect(notifier.success).toHaveBeenCalledWith(message)
})

it('shows the default operation toast when saving fails', async () => {
  const { wrapper, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
    http.onPatch(/\/admin\/staff\/u1$/).reply(500, { statusCode: 500, message: 'Server error', requestId: 'r1' })
  })

  await wrapper.find('input[name="name"]').setValue('Lan mới')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
})

it('shows the default operation toast when changing status fails', async () => {
  const { wrapper, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED'))
    http.onPost(/\/admin\/staff\/u1\/enable$/).reply(500, { statusCode: 500, message: 'Server error', requestId: 'r1' })
  })

  await button(wrapper, 'Kích hoạt lại')?.trigger('click')
  await flushPromises()
  await answerDialog('Kích hoạt lại')

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
})

it('shows the default resend toast when the invitation cannot be resent', async () => {
  const { wrapper, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('PENDING'))
    http
      .onPost(/\/admin\/staff\/u1\/invitations$/)
      .reply(409, { statusCode: 409, message: 'Conflict', requestId: 'r1' })
  })

  await button(wrapper, 'Gửi lại Lời mời')?.trigger('click')
  await flushPromises()

  expect(notifier.success).not.toHaveBeenCalled()
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 409 })
})
