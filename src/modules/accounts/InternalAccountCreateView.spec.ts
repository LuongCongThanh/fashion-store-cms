import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import InternalAccountCreateView from './InternalAccountCreateView.vue'

const MANAGE = ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE']

it('invites by email only and goes back to the list with a confirmation', async () => {
  const { wrapper, http, notifier, router } = await renderFeature(InternalAccountCreateView, {
    path: '/internal-accounts/new',
    permissions: MANAGE,
    mock(http) {
      http.onPost(/\/admin\/staff$/).reply(201, {
        id: 'u2',
        email: 'moi@shop.vn',
        fullName: null,
        role: 'STAFF',
        status: 'PENDING',
        invitationStatus: 'PENDING',
        invitationExpiresAt: null,
        createdAt: 'x',
        updatedAt: 'y',
      })
    },
  })

  expect(wrapper.findAll('input').map((input) => input.attributes('name'))).toEqual(['email'])

  await wrapper.find('input[name="email"]').setValue('moi@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(JSON.parse(http.history.post[0]?.data as string)).toEqual({ email: 'moi@shop.vn' })
  expect(notifier.success).toHaveBeenCalledWith('internalAccounts.invitationSent')
  expect(router.currentRoute.value.path).toBe('/internal-accounts')
})

it('shows a taken email under the email field', async () => {
  const { wrapper, notifier } = await renderFeature(InternalAccountCreateView, {
    path: '/internal-accounts/new',
    permissions: MANAGE,
    mock(http) {
      http.onPost(/\/admin\/staff$/).reply(409, { statusCode: 409, message: 'Email taken', requestId: 'r1' })
    },
  })

  await wrapper.find('input[name="email"]').setValue('lan@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(wrapper.find('input[name="email"]').attributes('aria-invalid')).toBe('true')
  expect(wrapper.text()).toContain('Email đã được sử dụng')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('shows the default operation toast for a non-409 create failure', async () => {
  const { wrapper, notifier } = await renderFeature(InternalAccountCreateView, {
    path: '/internal-accounts/new',
    permissions: MANAGE,
    mock(http) {
      http.onPost(/\/admin\/staff$/).reply(500, {
        statusCode: 500,
        message: 'Server error',
        requestId: 'r1',
      })
    },
  })

  await wrapper.find('input[name="email"]').setValue('lan@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
  expect(wrapper.text()).not.toContain('Email đã được sử dụng')
})
