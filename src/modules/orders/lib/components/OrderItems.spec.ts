// Component thuần hiển thị sản phẩm của đơn, không gọi API.
import { expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import OrderItems from './OrderItems.vue'

const items = [{ id: 'i1', name: 'Áo blazer', sku: 'BLZ-LINEN-WHITE-XL-0001', quantity: 2, price: 1_890_000 }]

it('shows the SKU in a monospace font that may wrap', () => {
  const { wrapper } = renderWithPlugins(OrderItems, { props: { items } })
  const sku = wrapper.findAll('tbody td').at(1)
  expect(sku?.text()).toBe('BLZ-LINEN-WHITE-XL-0001')
  expect(sku?.classes()).toEqual(expect.arrayContaining(['font-mono', 'break-all']))
})

it('labels every column header and left aligns the name and SKU headers like their cells', () => {
  const { wrapper } = renderWithPlugins(OrderItems, { props: { items } })
  const headers = wrapper.findAll('thead th')
  expect(headers.map((header) => header.text())).toEqual(['Tên', 'SKU', 'Số lượng', 'Giá'])
  expect(headers.every((header) => header.attributes('scope') === 'col')).toBe(true)
  for (const index of [0, 1]) expect(headers.at(index)?.classes()).toContain('text-left')
})

it('right aligns quantity and price headers and cells with tabular numbers', () => {
  const { wrapper } = renderWithPlugins(OrderItems, { props: { items } })
  const headers = wrapper.findAll('thead th')
  const cells = wrapper.findAll('tbody td')
  for (const index of [2, 3]) {
    expect(headers.at(index)?.classes()).toContain('text-right')
    expect(cells.at(index)?.classes()).toEqual(expect.arrayContaining(['text-right', 'tabular-nums']))
  }
})
