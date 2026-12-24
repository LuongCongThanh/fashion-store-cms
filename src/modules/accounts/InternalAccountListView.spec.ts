import { expect, it } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import type { InternalAccountStatus, InvitationStatus } from '@modules/accounts/lib/api/accounts.api'

import InternalAccountListView from './InternalAccountListView.vue'

function staff(
  id: string,
  fullName: string | null,
  status: InternalAccountStatus,
  invitationStatus: InvitationStatus | null,
) {
  return {
    id,
    fullName,
    email: `${id}@shop.vn`,
    role: 'STAFF',
    status,
    invitationStatus,
    invitationExpiresAt: null,
    createdAt: '2026-11-13T00:00:00.000Z',
    updatedAt: '2026-11-13T00:00:00.000Z',
  }
}

it('shows internal accounts but hides the create link without ADMINISTRATION_INTERNAL_ACCOUNT_MANAGE', async () => {
  const { wrapper } = await renderFeature(InternalAccountListView, {
    path: '/internal-accounts',
    mock(http) {
      http.onGet(/\/admin\/staff$/).reply(200, {
        data: [staff('lan', 'Lan', 'ACTIVE', 'ACCEPTED'), staff('moi', null, 'PENDING', 'PENDING')],
        meta: { page: 1, limit: 20, total: 2, totalPages: 1 },
      })
    },
  })
  expect(wrapper.text()).toContain('lan@shop.vn')
  expect(wrapper.find('a[href="/internal-accounts/new"]').exists()).toBe(false)
  // Vai trò cố định; người được mời chưa có họ tên thì link hiện email.
  expect(wrapper.text()).toContain('Quản lý shop')
  expect(wrapper.find('a[href="/internal-accounts/moi/edit"]').text()).toBe('moi@shop.vn')
})

it('shows the account status and the invitation status of each row (US-1001 AC3)', async () => {
  const { wrapper } = await renderFeature(InternalAccountListView, {
    path: '/internal-accounts',
    mock(http) {
      http.onGet(/\/admin\/staff$/).reply(200, {
        data: [
          staff('cho', null, 'PENDING', 'PENDING'),
          staff('het', 'Hết hạn', 'PENDING', 'EXPIRED'),
          staff('lan', 'Lan', 'ACTIVE', 'ACCEPTED'),
          staff('tat', 'Tắt', 'DISABLED', 'EXPIRED'),
          staff('cu', 'Cũ', 'ACTIVE', null),
        ],
        meta: { page: 1, limit: 20, total: 5, totalPages: 1 },
      })
    },
  })
  const headers = wrapper.findAll('thead th').map((th) => th.text())
  expect(headers).toEqual(expect.arrayContaining(['Trạng thái', 'Lời mời']))
  const statusColumn = headers.indexOf('Trạng thái')
  const invitationColumn = headers.indexOf('Lời mời')
  const rows = wrapper
    .findAll('tbody tr')
    .map((tr) => tr.findAll('td').map((td) => td.text()))
    .map((cells) => [cells[0], cells[statusColumn], cells[invitationColumn]])

  expect(rows).toEqual([
    ['cho@shop.vn', 'Chờ kích hoạt', 'Đang chờ'],
    ['Hết hạn', 'Chờ kích hoạt', 'Hết hạn'],
    ['Lan', 'Hoạt động', 'Đã chấp nhận'],
    ['Tắt', 'Vô hiệu hoá', 'Hết hạn'],
    ['Cũ', 'Hoạt động', '—'],
  ])
})

it('keeps a long email on one line and its full text in the title so the status columns stay in view', async () => {
  const long = 'mot-dia-chi-email-rat-dai-cua-quan-ly-shop-1797955204755@example.test'
  const { wrapper } = await renderFeature(InternalAccountListView, {
    path: '/internal-accounts',
    mock(http) {
      http.onGet(/\/admin\/staff$/).reply(200, {
        data: [{ ...staff('dai', 'Dài', 'PENDING', 'PENDING'), email: long }],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      })
    },
  })
  const emailColumn = wrapper
    .findAll('thead th')
    .map((th) => th.text())
    .indexOf('Email')
  const cell = wrapper.findAll('tbody tr td')[emailColumn]?.find('[title]')

  expect(cell?.attributes('title')).toBe(long)
  expect(cell?.text()).toBe(long)
  expect(cell?.classes()).toEqual(expect.arrayContaining(['truncate']))
})

it('shows neither status tabs nor a search box because the API takes no filter', async () => {
  const { wrapper } = await renderFeature(InternalAccountListView, {
    path: '/internal-accounts',
    mock(http) {
      http.onGet(/\/admin\/staff$/).reply(200, {
        data: [staff('lan', 'Lan', 'ACTIVE', 'ACCEPTED')],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      })
    },
  })
  expect(wrapper.get('tbody').text()).toContain('Lan')
  expect(wrapper.find('nav[aria-label="Lọc theo trạng thái"]').exists()).toBe(false)
  expect(wrapper.find('input').exists()).toBe(false)
})
