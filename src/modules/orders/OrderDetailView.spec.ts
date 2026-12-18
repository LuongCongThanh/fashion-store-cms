// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { expect, it } from 'vitest'

import { plainSpaces } from '@testing/intl'
import { renderFeature } from '@testing/renderFeature'

import OrderDetailView from './OrderDetailView.vue'

/** Link quay lại trỏ route đặt tên `orders.list`, nên router test phải có route đó. */
const orderListRoute = { path: '/orders', name: 'orders.list', component: { render: () => null } }

it('shows money and timeline dates formatted in the app locale', async () => {
  const placedAt = new Date(2026, 10, 9, 8, 42).toISOString()
  const { wrapper } = await renderFeature(OrderDetailView, {
    path: '/orders/o1',
    routePath: '/orders/:id',
    routes: [orderListRoute],
    mock(http) {
      http.onGet(/\/orders\/o1$/).reply(200, {
        id: 'o1',
        number: 'ORD-001',
        status: 'PLACED',
        paymentStatus: 'paid',
        subtotal: 3_780_000,
        discount: 378_000,
        total: 3_437_000,
        customer: { name: 'Lan', email: 'lan@shop.vn' },
        shipping: { address: 'Hà Nội', carrier: 'GHN', trackingNumber: 'GHN-1' },
        payment: { method: 'VNPay', reference: 'VNP-1' },
        items: [{ id: 'i1', name: 'Áo blazer', sku: 'BLZ-1', quantity: 2, price: 1_890_000 }],
        timeline: [{ id: 't1', label: 'Đặt hàng', createdAt: placedAt }],
      })
    },
  })
  const shown = plainSpaces(wrapper.text())
  expect(shown).toContain('1.890.000 ₫')
  expect(shown).toContain('3.437.000 ₫')
  expect(shown).toContain('08:42 9/11/2026')
  expect(shown).not.toContain(placedAt)
  expect(wrapper.find('time').attributes('datetime')).toBe(placedAt)
})

it('shows an empty state instead of a bare table when the order has no items', async () => {
  const { wrapper } = await renderFeature(OrderDetailView, {
    path: '/orders/o1',
    routePath: '/orders/:id',
    routes: [orderListRoute],
    mock(http) {
      http.onGet(/\/orders\/o1$/).reply(200, {
        id: 'o1',
        number: 'ORD-001',
        status: 'PLACED',
        paymentStatus: 'unpaid',
        total: 0,
        customer: { name: 'Lan', email: 'lan@shop.vn' },
        shipping: { address: 'Hà Nội', carrier: '', trackingNumber: '' },
        payment: { method: 'COD', reference: '' },
        items: [],
        timeline: [],
      })
    },
  })
  expect(wrapper.text()).toContain('Đơn hàng chưa có sản phẩm')
  expect(wrapper.find('table').exists()).toBe(false)
})

function orderDto(status: string) {
  return {
    id: 'o1',
    number: 'ORD-001',
    status,
    paymentStatus: 'paid',
    total: 3_437_000,
    customer: { name: 'Lan', email: 'lan@shop.vn' },
    shipping: { address: 'Hà Nội', carrier: 'GHN', trackingNumber: 'GHN-1' },
    payment: { method: 'VNPay', reference: 'VNP-1' },
    items: [{ id: 'i1', name: 'Áo blazer', sku: 'BLZ-1', quantity: 2, price: 1_890_000 }],
    timeline: [{ id: 't1', label: 'Đặt hàng', createdAt: '2026-11-09T01:42:00.000Z' }],
  }
}

async function renderOrder(status: string) {
  const { wrapper } = await renderFeature(OrderDetailView, {
    path: '/orders/o1',
    routePath: '/orders/:id',
    routes: [orderListRoute],
    mock(http) {
      http.onGet(/\/orders\/o1$/).reply(200, orderDto(status))
    },
  })
  return wrapper
}

it('shows a header with a back link to the order list, the order number and both badges, and no action button', async () => {
  const wrapper = await renderOrder('PLACED')
  const back = wrapper.find('a[href="/orders"]')
  expect(back.text()).toContain('Quay lại danh sách đơn')
  expect(wrapper.find('h1').text()).toBe('ORD-001')
  expect(wrapper.find('header').exists()).toBe(false)
  const header = wrapper.find('[data-detail-header]')
  expect(header.text()).toContain('Chờ xác nhận')
  expect(header.text()).toContain('Đã thanh toán')
  expect(header.findAll('button')).toHaveLength(0)
})

it('marks the current status in the progress bar', async () => {
  const wrapper = await renderOrder('PACKING')
  expect(wrapper.find('[aria-current="step"]').text()).toContain('Đang đóng gói')
})

it('shows an alert instead of the progress bar for a cancelled order', async () => {
  const wrapper = await renderOrder('CANCELLED')
  expect(wrapper.find('ol[aria-label="Tiến trình đơn hàng"]').exists()).toBe(false)
  expect(wrapper.findAll('[role="status"]').map((node) => node.text())).toContain('Đơn hàng đã bị huỷ')
})

it('puts customer, shipping, payment and timeline in the sidebar and items and totals in the main column', async () => {
  const wrapper = await renderOrder('PLACED')
  const aside = wrapper.find('aside')
  expect(aside.classes()).toEqual(expect.arrayContaining(['lg:sticky', 'lg:top-4', 'lg:self-start']))
  for (const shown of ['lan@shop.vn', 'GHN-1', 'VNP-1', 'Đặt hàng']) expect(aside.text()).toContain(shown)
  expect(aside.find('table').exists()).toBe(false)
  const main = aside.element.parentElement
  expect(main?.className).toContain('lg:grid-cols-[1fr_22rem]')
  expect(main?.querySelector(':scope > :not(aside) table')).not.toBeNull()
  const total = main?.querySelector(':scope > :not(aside) dl dd')
  expect(total?.classList.contains('text-right')).toBe(true)
  expect(total?.classList.contains('tabular-nums')).toBe(true)
})
