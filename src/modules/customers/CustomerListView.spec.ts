import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import FilterSelect from '@shared/components/list/FilterSelect.vue'
import { renderFeature } from '@testing/renderFeature'

import CustomerListView from './CustomerListView.vue'

const customer = {
  id: 'c1',
  email: 'lan@example.test',
  fullName: null,
  phone: '0901234567',
  status: 'DISABLED',
  createdAt: '2026-12-01T00:00:00.000Z',
}
const page = (data: unknown[]) => ({ data, meta: { page: 1, limit: 20, total: data.length, totalPages: 1 } })
const listRequests = (http: Awaited<ReturnType<typeof renderFeature>>['http']) =>
  http.history.get.filter((request) => request.url === '/admin/customers')

it('sends search, status and page from the URL as q, status, page and limit', async () => {
  const { wrapper, http } = await renderFeature(CustomerListView, {
    path: '/customers?search=0901&status=DISABLED&page=2',
    permissions: ['ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/customers$/).reply(200, page([customer]))
    },
  })
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 2, limit: 20, q: '0901', status: 'DISABLED' })
  // Khách hàng chưa nhập họ tên thì link hiện email.
  expect(wrapper.find('a[href="/customers/c1"]').text()).toBe('lan@example.test')
  expect(wrapper.text()).toContain('Vô hiệu hoá')
})

it('typing a search sets it in the URL and goes back to page 1', async () => {
  const { wrapper, router, http } = await renderFeature(CustomerListView, {
    path: '/customers?page=3',
    permissions: ['ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/customers$/).reply(200, page([customer]))
    },
  })
  const search = wrapper.get('input[aria-label="Tìm theo email hoặc số điện thoại"]')
  // Cùng giới hạn `q` của Backend: không gõ được ký tự thứ 101 (URL quá dài sẽ bị bỏ lặng lẽ).
  expect(search.attributes('maxlength')).toBe('100')
  await search.setValue('lan@')
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toMatchObject({ search: 'lan@', page: '1' })
  })
  await flushPromises()
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 1, limit: 20, q: 'lan@' })
})

it('choosing a status sends that status and leaves q out while the search is empty', async () => {
  const { wrapper, router, http } = await renderFeature(CustomerListView, {
    path: '/customers',
    permissions: ['ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/customers$/).reply(200, page([]))
    },
  })
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 1, limit: 20 })
  wrapper.getComponent(FilterSelect).vm.$emit('update:modelValue', 'PENDING')
  await flushPromises()
  expect(router.currentRoute.value.query.status).toBe('PENDING')
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 1, limit: 20, status: 'PENDING' })
})
