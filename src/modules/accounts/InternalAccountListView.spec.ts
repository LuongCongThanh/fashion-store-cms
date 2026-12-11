import { expect, it } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import InternalAccountListView from './InternalAccountListView.vue'

it('shows internal accounts but hides the create link without ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE', async () => {
  const { wrapper } = await renderFeature(InternalAccountListView, {
    path: '/internal-accounts',
    mock(http) {
      http.onGet(/\/admin\/staff$/).reply(200, {
        data: [
          {
            id: 'u1',
            fullName: 'Lan',
            email: 'lan@shop.vn',
            role: 'STAFF',
            status: 'ACTIVE',
            createdAt: '2026-11-13T00:00:00.000Z',
            updatedAt: '2026-11-13T00:00:00.000Z',
          },
          {
            id: 'u2',
            fullName: null,
            email: 'moi@shop.vn',
            role: 'STAFF',
            status: 'PENDING',
            createdAt: '2026-11-14T00:00:00.000Z',
            updatedAt: '2026-11-14T00:00:00.000Z',
          },
        ],
        meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
      })
    },
  })
  expect(wrapper.text()).toContain('lan@shop.vn')
  expect(wrapper.find('a[href="/internal-accounts/new"]').exists()).toBe(false)
  // Vai trò cố định; người được mời chưa có họ tên thì link hiện email.
  expect(wrapper.text()).toContain('Quản lý shop')
  expect(wrapper.find('a[href="/internal-accounts/u2/edit"]').text()).toBe('moi@shop.vn')
  expect(wrapper.text()).toContain('Chờ kích hoạt')
})
