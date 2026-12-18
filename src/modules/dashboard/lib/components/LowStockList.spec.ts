import { describe, expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'

import LowStockList from './LowStockList.vue'

const item = (available: number, overrides: Partial<InventoryItem> = {}): InventoryItem => ({
  id: `v${available}`,
  sku: `BLZ-${available}`,
  name: 'Áo blazer linen — Ivory / S',
  current: available,
  reserved: 0,
  available,
  status: available === 0 ? 'out-of-stock' : 'low-stock',
  ...overrides,
})

describe('LowStockList', () => {
  it('labels stock 0 as Out with an error badge and never shows the number 0', () => {
    const { wrapper } = renderWithPlugins(LowStockList, { props: { items: [item(0)] } })
    const badge = wrapper.find('[data-stock]')
    expect(badge.text()).toBe('Hết')
    expect(badge.classes()).toContain('text-error')
    expect(wrapper.text()).not.toMatch(/\b0\b/)
  })

  it('shows stock 1 as one left with a warning badge', () => {
    const { wrapper } = renderWithPlugins(LowStockList, { props: { items: [item(1)] } })
    const badge = wrapper.find('[data-stock]')
    expect(badge.text()).toBe('Còn 1')
    expect(badge.classes()).toEqual(expect.arrayContaining(['text-warning', 'tabular-nums']))
  })

  it('links each item to the inventory list searched by its SKU', () => {
    const { wrapper } = renderWithPlugins(LowStockList, { props: { items: [item(2)] } })
    const link = wrapper.find('a')
    expect(link.attributes('href')).toBe('/inventory?search=BLZ-2')
    expect(link.text()).toBe('Áo blazer linen — Ivory / S')
    expect(link.classes()).toContain('line-clamp-1')
    expect(link.attributes('title')).toBe('Áo blazer linen — Ivory / S')
  })
})
