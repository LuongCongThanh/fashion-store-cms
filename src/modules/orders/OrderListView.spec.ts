// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { plainSpaces } from '@testing/intl'
import { renderFeature } from '@testing/renderFeature'
import { chooseOption, findCombobox, findField } from '@testing/select'

import type { Order } from '@modules/orders/lib/types/order.types'

import OrderListView from './OrderListView.vue'

it('keeps date and payment filters in the URL and can clear active filters', async () => {
  const { wrapper, router } = await renderFeature(OrderListView, {
    path: '/orders?paymentStatus=paid&from=2026-01-01',
    mock(http) {
      http.onGet(/\/orders$/).reply(200, {
        data: [
          {
            id: 'o1',
            number: 'ORD-001',
            customer: { name: 'Lan' },
            total: 100,
            status: 'PLACED',
            paymentStatus: 'paid',
          },
        ],
        meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      })
    },
  })
  expect(wrapper.text()).toContain('ORD-001')
  expect(findField(wrapper, 'Từ ngày').element.value).toBe('2026-01-01')
  await wrapper.find('button[data-action="clear-filters"]').trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query.paymentStatus).toBeUndefined()
  expect(router.currentRoute.value.query.from).toBeUndefined()
})

it('filters by payment status through a labelled select', async () => {
  const { wrapper, router } = await renderFeature(OrderListView, {
    path: '/orders',
    mock(http) {
      http.onGet(/\/orders$/).reply(200, { data: [], meta: { page: 1, pageSize: 20, total: 0, totalPages: 0 } })
    },
  })
  await chooseOption(wrapper, 'Thanh toán', 'Chưa thanh toán')
  expect(router.currentRoute.value.query.paymentStatus).toBe('unpaid')
  await chooseOption(wrapper, 'Thanh toán', 'Tất cả')
  expect(router.currentRoute.value.query.paymentStatus).toBeUndefined()
})

it('shows the order total as right-aligned money', async () => {
  const { wrapper } = await renderFeature(OrderListView, {
    path: '/orders',
    mock(http) {
      http.onGet(/\/orders$/).reply(200, {
        data: [
          {
            id: 'o1',
            number: 'ORD-001',
            customer: { name: 'Lan' },
            total: 1500000,
            status: 'PLACED',
            paymentStatus: 'paid',
          },
        ],
        meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      })
    },
  })
  const cell = wrapper.findAll('td span.text-right').find((span) => span.text().includes('1.500.000'))
  expect(cell?.text()).toMatch(/1\.500\.000\s*₫/)
})

it('hides pagination while loading and after a failed refresh, then restores it on retry', async () => {
  let resolvePage!: (response: [number, unknown]) => void
  const { wrapper, http, runtime } = await renderFeature(OrderListView, {
    path: '/orders',
    mock(http) {
      http.onGet(/\/orders$/).reply(
        () =>
          new Promise((resolve) => {
            resolvePage = resolve
          }),
      )
    },
  })
  const pagination = () => wrapper.find('nav[aria-label="Phân trang"]')
  expect(pagination().exists()).toBe(false)
  const page = { data: [], meta: { page: 1, pageSize: 20, total: 50, totalPages: 3 } }
  resolvePage([200, page])
  await flushPromises()
  expect(pagination().exists()).toBe(true)
  http.onGet(/\/orders$/).reply(500, {})
  await runtime.queryClient.invalidateQueries()
  await flushPromises()
  expect(pagination().exists()).toBe(false)
  http.onGet(/\/orders$/).reply(200, page)
  await wrapper.find('button[data-action="retry"]').trigger('click')
  await flushPromises()
  expect(pagination().exists()).toBe(true)
})

const LONG_CUSTOMER = 'Nguyễn Thị Minh Khai Phương Thảo Công Tôn Nữ Hoàng Anh Vũ Trần Đặng Lê Phạm'
const ORDER: Order = {
  id: 'o1',
  number: 'ORD-001',
  status: 'PLACED',
  paymentStatus: 'paid',
  total: 1500000,
  customer: { name: LONG_CUSTOMER, email: 'khai@example.test' },
  shipping: { address: '1 Lê Lợi', carrier: 'GHN', trackingNumber: 'GHN1' },
  payment: { method: 'COD', reference: 'COD-1' },
  items: [],
  timeline: [],
  // Giờ local: kết quả không phụ thuộc múi giờ của máy chạy test.
  createdAt: new Date(2026, 11, 1, 10, 0).toISOString(),
}

function renderOrders(path: string, orders: Order[] = [ORDER]) {
  return renderFeature(OrderListView, {
    path,
    mock(http) {
      http.onGet(/\/orders$/).reply(200, {
        data: orders,
        meta: { page: 1, pageSize: 20, total: orders.length, totalPages: 1 },
      })
    },
  })
}

type Rendered = Awaited<ReturnType<typeof renderOrders>>
const statusTabs = ({ wrapper }: Rendered) => wrapper.get('nav[aria-label="Lọc theo trạng thái"]').findAll('a')
const currentTabs = (list: Rendered) =>
  statusTabs(list)
    .filter((tab) => tab.attributes('aria-current') === 'page')
    .map((tab) => tab.text())
const removeButtons = ({ wrapper }: Rendered) =>
  wrapper.findAll('button').filter((button) => button.attributes('aria-label')?.startsWith('Bỏ lọc'))
/** Chữ của từng chip, VD "Trạng thái: Đang giao". */
const chipTexts = (list: Rendered) =>
  removeButtons(list).map((button) => plainSpaces(button.element.parentElement?.textContent.trim() ?? ''))
const moreFilters = ({ wrapper }: Rendered) => {
  const button = wrapper.findAll('button').find((item) => item.text().startsWith('Bộ lọc khác'))
  if (!button) throw new Error('Không thấy nút "Bộ lọc khác"')
  return button
}

it('shows no filter chip and no clear button while no filter is active', async () => {
  const list = await renderOrders('/orders')
  expect(removeButtons(list)).toHaveLength(0)
  expect(list.wrapper.findAll('button').some((button) => button.text() === 'Xóa bộ lọc')).toBe(false)
  expect(list.wrapper.text()).not.toContain('undefined')
})

const ALL_FILTERS =
  'search=lan&status=SHIPPING&paymentStatus=unpaid&from=2026-01-05&to=2026-02-06&customerId=c1&minAmount=100000&maxAmount=2000000'

it('shows each active filter as a chip with its translated label, date or money value', async () => {
  const list = await renderOrders(`/orders?${ALL_FILTERS}`)
  expect(chipTexts(list)).toEqual([
    'Tìm kiếm: lan',
    'Trạng thái: Đang giao',
    'Thanh toán: Chưa thanh toán',
    'Từ ngày: 5/1/2026',
    'Đến ngày: 6/2/2026',
    'Khách hàng: c1',
    'Tổng tối thiểu: 100.000 ₫',
    'Tổng tối đa: 2.000.000 ₫',
  ])
})

it.each([
  ['Tìm kiếm', 'search'],
  ['Trạng thái', 'status'],
  ['Thanh toán', 'paymentStatus'],
  ['Từ ngày', 'from'],
  ['Đến ngày', 'to'],
  ['Khách hàng', 'customerId'],
  ['Tổng tối thiểu', 'minAmount'],
  ['Tổng tối đa', 'maxAmount'],
])('removes one active filter without dropping the others: %s', async (chip, key) => {
  const { wrapper, router } = await renderOrders(`/orders?${ALL_FILTERS}&page=2`)
  const left = Object.fromEntries([...new URLSearchParams(ALL_FILTERS)].filter(([name]) => name !== key))
  await wrapper.get(`button[aria-label="Bỏ lọc ${chip}"]`).trigger('click')
  // Bỏ chip tìm kiếm đi qua cùng debounce với ô tìm.
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toEqual({ ...left, page: '1' })
  })
})

it('a status tab sets status, returns to page 1 and keeps the other filters', async () => {
  const list = await renderOrders('/orders?search=lan&paymentStatus=paid&page=3')
  expect(statusTabs(list).map((tab) => tab.text())).toEqual([
    'Tất cả',
    'Chờ thanh toán',
    'Chờ xác nhận',
    'Đã xác nhận',
    'Đang đóng gói',
    'Đang giao',
    'Đã giao',
    'Hoàn tất',
    'Đã huỷ',
    'Hoàn hàng',
  ])
  expect(currentTabs(list)).toEqual(['Tất cả'])

  await statusTabs(list)
    .find((tab) => tab.text() === 'Đang giao')
    ?.trigger('click')
  await flushPromises()

  expect(list.router.currentRoute.value.query).toEqual({
    search: 'lan',
    paymentStatus: 'paid',
    status: 'SHIPPING',
    page: '1',
  })
  expect(currentTabs(list)).toEqual(['Đang giao'])
  expect(list.http.history.get.filter((request) => request.url === '/orders').at(-1)?.params).toMatchObject({
    status: 'SHIPPING',
    page: 1,
  })
})

it('keeps the All tab current and shows no chip when the status in the URL is unknown', async () => {
  const list = await renderOrders('/orders?status=WRONG')
  expect(currentTabs(list)).toEqual(['Tất cả'])
  expect(removeButtons(list)).toHaveLength(0)
})

it('offers the status filter only as tabs, not as a second select', async () => {
  const { wrapper } = await renderOrders('/orders')
  expect(() => findCombobox(wrapper, 'Trạng thái')).toThrow()
})

it('opens and closes the row of more filters from its button', async () => {
  const list = await renderOrders('/orders')
  const visible = () => findField(list.wrapper, 'Tổng tối thiểu').isVisible()
  expect(moreFilters(list).attributes('aria-expanded')).toBe('false')
  expect(visible()).toBe(false)

  await moreFilters(list).trigger('click')
  expect(moreFilters(list).attributes('aria-expanded')).toBe('true')
  expect(list.wrapper.find(`#${moreFilters(list).attributes('aria-controls')}`).exists()).toBe(true)
  for (const label of ['Từ ngày', 'Đến ngày', 'Khách hàng', 'Tổng tối thiểu', 'Tổng tối đa'])
    expect(findField(list.wrapper, label).isVisible()).toBe(true)

  await moreFilters(list).trigger('click')
  expect(moreFilters(list).attributes('aria-expanded')).toBe('false')
  expect(visible()).toBe(false)
})

it('counts on its button only the active filters inside the row of more filters', async () => {
  expect(moreFilters(await renderOrders('/orders?status=PLACED&paymentStatus=paid')).text()).toBe('Bộ lọc khác')
  expect(moreFilters(await renderOrders('/orders?status=PLACED&from=2026-01-05&minAmount=0')).text()).toBe(
    'Bộ lọc khác (2)',
  )
})

it('sets a filter typed in the row of more filters on the URL and returns to page 1', async () => {
  const list = await renderOrders('/orders?page=3')
  await moreFilters(list).trigger('click')
  const field = findField(list.wrapper, 'Tổng tối thiểu')
  await field.setValue('500000')
  await field.trigger('change')
  await flushPromises()
  expect(list.router.currentRoute.value.query).toEqual({ minAmount: '500000', page: '1' })
  expect(moreFilters(list).attributes('aria-expanded')).toBe('true')
})

it('keeps the full long customer name as a title and shows the created date in the app format', async () => {
  const { wrapper } = await renderOrders('/orders')
  expect(wrapper.get(`tbody [title="${LONG_CUSTOMER}"]`).text()).toBe(LONG_CUSTOMER)
  expect(plainSpaces(wrapper.get('tbody').text())).toContain('10:00 1/12/2026')
})
