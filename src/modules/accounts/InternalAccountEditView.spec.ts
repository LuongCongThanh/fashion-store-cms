import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import InternalAccountEditView from './InternalAccountEditView.vue'

const MANAGE = ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE']

function staff(status: 'ACTIVE' | 'DISABLED' = 'ACTIVE') {
  return {
    id: 'u1',
    email: 'lan@shop.vn',
    fullName: 'Lan',
    role: 'STAFF',
    status,
    createdAt: 'x',
    updatedAt: 'y',
  }
}

it('preserves an unsaved name when a background refresh returns a changed server name', async () => {
  let name = 'Lan'
  const { wrapper, http } = await renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/staff\/u1$/).reply(() => [
        200,
        {
          id: 'u1',
          email: 'lan@shop.vn',
          fullName: name,
          role: 'STAFF',
          status: 'ACTIVE',
          createdAt: 'x',
          updatedAt: 'y',
        },
      ])
    },
  })
  await wrapper.find('input[name="name"]').setValue('Lan đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Lan đang sửa')
})

it('takes the refreshed server name while the field is untouched', async () => {
  let name = 'Lan'
  const { wrapper, http } = await renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: ['ADMINISTRATION_INTERNAL_ACCOUNT_VIEW', 'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/staff\/u1$/).reply(() => [
        200,
        {
          id: 'u1',
          email: 'lan@shop.vn',
          fullName: name,
          role: 'STAFF',
          status: 'ACTIVE',
          createdAt: 'x',
          updatedAt: 'y',
        },
      ])
    },
  })
  name = 'Lan Nguyễn'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Lan Nguyễn')
})

it('shows the default operation toast when renaming fails', async () => {
  const { wrapper, notifier } = await renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: MANAGE,
    mock(http) {
      http.onGet(/\/admin\/staff\/u1$/).reply(200, staff())
      http.onPatch(/\/admin\/staff\/u1$/).reply(500, {
        statusCode: 500,
        message: 'Server error',
        requestId: 'r1',
      })
    },
  })

  await wrapper.find('input[name="name"]').setValue('Lan mới')
  await wrapper.find('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
})

it('shows the default operation toast when changing status fails', async () => {
  const { wrapper, notifier } = await renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: MANAGE,
    mock(http) {
      http.onGet(/\/admin\/staff\/u1$/).reply(200, staff('DISABLED'))
      http.onPost(/\/admin\/staff\/u1\/enable$/).reply(500, {
        statusCode: 500,
        message: 'Server error',
        requestId: 'r1',
      })
    },
  })
  const enable = wrapper.findAll('button').find((button) => button.text() === 'Kích hoạt lại')

  expect(enable).toBeDefined()
  await enable?.trigger('click')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
})
