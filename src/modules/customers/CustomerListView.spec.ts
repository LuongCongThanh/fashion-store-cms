import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'
import { findCombobox } from '@testing/select'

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

it('choosing a status tab sends that status and leaves q out while the search is empty', async () => {
  const { wrapper, router, http } = await renderFeature(CustomerListView, {
    path: '/customers',
    permissions: ['ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/customers$/).reply(200, page([]))
    },
  })
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 1, limit: 20 })
  const tabs = wrapper.get('nav[aria-label="Lọc theo trạng thái"]').findAll('a')
  expect(tabs.map((tab) => tab.text())).toEqual(['Tất cả', 'Chờ kích hoạt', 'Hoạt động', 'Vô hiệu hoá'])
  expect(tabs[0]?.attributes('aria-current')).toBe('page')
  await tabs[1]?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query.status).toBe('PENDING')
  expect(listRequests(http).at(-1)?.params).toEqual({ page: 1, limit: 20, status: 'PENDING' })
})

function renderCustomers(path: string, rows: unknown[] = [customer]) {
  return renderFeature(CustomerListView, {
    path,
    permissions: ['ADMINISTRATION_CUSTOMER_ACCOUNT_VIEW'],
    mock(http) {
      http.onGet(/\/admin\/customers$/).reply(200, page(rows))
    },
  })
}

it('offers the status filter only as tabs, and keeps the All tab current when the status in the URL is unknown', async () => {
  const { wrapper } = await renderCustomers('/customers?status=WRONG')
  expect(wrapper.get('nav [aria-current="page"]').text()).toBe('Tất cả')
  expect(() => findCombobox(wrapper, 'Trạng thái')).toThrow()
})

it.each([
  { chip: 'Tìm kiếm', value: '0901', left: { status: 'DISABLED', page: '1' } },
  { chip: 'Trạng thái', value: 'Vô hiệu hoá', left: { search: '0901', page: '1' } },
])('shows and removes one active filter without dropping the other: $chip', async ({ chip, value, left }) => {
  const { wrapper, router } = await renderCustomers('/customers?search=0901&status=DISABLED&page=2')
  const remove = wrapper.get(`button[aria-label="Bỏ lọc ${chip}"]`)
  expect(remove.element.parentElement?.textContent.trim()).toBe(`${chip}: ${value}`)
  await remove.trigger('click')
  // Bỏ chip tìm kiếm đi qua cùng debounce với ô tìm.
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toEqual(left)
  })
})

it('clears every filter from the bar', async () => {
  const { wrapper, router } = await renderCustomers('/customers?search=0901&status=DISABLED&page=2')
  await wrapper
    .findAll('button')
    .find((button) => button.text() === 'Xóa bộ lọc')
    ?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
})

it('keeps the full long name and email as titles', async () => {
  const fullName = 'Nguyễn Thị Minh Khai Phương Thảo Công Tôn Nữ Hoàng Anh Vũ Trần Đặng Lê Phạm'
  const email = 'nguyen.thi.minh.khai.phuong.thao.1998.cskh@congtythoitrangvietnam.example.com'
  const { wrapper } = await renderCustomers('/customers', [{ ...customer, fullName, email }])
  expect(wrapper.get(`tbody a[title="${fullName}"]`).text()).toBe(fullName)
  expect(wrapper.get(`tbody [title="${email}"]`).text()).toBe(email)
})
