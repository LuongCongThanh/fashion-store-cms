import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { plainSpaces } from '@testing/intl'
import { renderWithPlugins } from '@testing/render'

import type { Order } from '@modules/orders/lib/types/order.types'

import RecentOrders from './RecentOrders.vue'

const order: Order = {
  id: 'o1',
  number: 'ORD-001',
  status: 'PLACED',
  paymentStatus: 'unpaid',
  total: 2_490_000,
  customer: { name: 'Nguyễn Thị Minh Khai Phương', email: 'p@shop.vn' },
  shipping: { address: '1 Lê Lợi, Q.1', carrier: 'GHN', trackingNumber: '' },
  payment: { method: 'COD', reference: '' },
  items: [],
  timeline: [],
}

/** Slot `status` nhận đúng Đơn hàng của dòng; view truyền `OrderStatusBadge` vào đây. */
function render() {
  const Host = defineComponent(
    () => () =>
      h(RecentOrders, { orders: [order] }, { status: ({ order: row }: { order: Order }) => `status:${row.status}` }),
  )
  return renderWithPlugins(Host)
}

describe('RecentOrders', () => {
  it('links the order number to its detail page as a monospace link', () => {
    const { wrapper } = render()
    const link = wrapper.find('a[href="/orders/o1"]')
    expect(link.text()).toBe('ORD-001')
    expect(link.classes()).toContain('font-mono')
  })

  it('shows the customer truncated, the status slot for that order and the total as right aligned money', () => {
    const { wrapper } = render()
    const cells = wrapper.findAll('tbody td')
    expect(cells[1]?.classes()).toContain('truncate')
    expect(cells[1]?.attributes('title')).toBe(order.customer.name)
    expect(cells[2]?.text()).toBe('status:PLACED')
    expect(plainSpaces(cells[3]?.text() ?? '')).toBe('2.490.000 ₫')
    expect(cells[3]?.classes()).toEqual(expect.arrayContaining(['text-right', 'tabular-nums']))
    expect(wrapper.findAll('thead th').every((th) => th.attributes('scope') === 'col')).toBe(true)
  })
})
