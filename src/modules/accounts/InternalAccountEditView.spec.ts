import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import InternalAccountEditView from './InternalAccountEditView.vue'

it('preserves an unsaved name when a background refresh returns a changed server name', async () => {
  let name = 'Lan'
  const { wrapper, http } = await renderFeature(InternalAccountEditView, {
    path: '/internal-accounts/u1/edit',
    routePath: '/internal-accounts/:id/edit',
    permissions: [
      'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW',
      'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE',
      'ADMINISTRATION_ROLE_VIEW',
    ],
    mock(http) {
      http
        .onGet(/\/admin\/staff\/u1$/)
        .reply(() => [
          200,
          { id: 'u1', email: 'lan@shop.vn', name, status: 'ACTIVE', roles: [], createdAt: 'x', updatedAt: 'y' },
        ])
      http.onGet(/\/admin\/roles$/).reply(200, { data: [], meta: { page: 1, limit: 100, total: 0, totalPages: 0 } })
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
    permissions: [
      'ADMINISTRATION_INTERNAL_ACCOUNT_VIEW',
      'ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE',
      'ADMINISTRATION_ROLE_VIEW',
    ],
    mock(http) {
      http
        .onGet(/\/admin\/staff\/u1$/)
        .reply(() => [
          200,
          { id: 'u1', email: 'lan@shop.vn', name, status: 'ACTIVE', roles: [], createdAt: 'x', updatedAt: 'y' },
        ])
      http.onGet(/\/admin\/roles$/).reply(200, { data: [], meta: { page: 1, limit: 100, total: 0, totalPages: 0 } })
    },
  })
  name = 'Lan Nguyễn'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/staff/u1')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Lan Nguyễn')
})
