import { describe, expect, it, vi } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import type { QueueTile } from '@modules/dashboard/lib/types/dashboard.types'

import DashboardQueue from './DashboardQueue.vue'

function tile(overrides: Partial<QueueTile> = {}): QueueTile {
  return {
    key: 'placed',
    label: 'Đơn chờ xác nhận',
    to: { path: '/orders', query: { status: 'PLACED' } },
    color: 'warning',
    count: 23,
    pending: false,
    error: null,
    retry: vi.fn(),
    ...overrides,
  }
}

describe('DashboardQueue', () => {
  it('links each tile to its filtered list with the label, a soft count badge and a chevron', () => {
    const { wrapper } = renderWithPlugins(DashboardQueue, {
      props: {
        tiles: [
          tile(),
          tile({
            key: 'draft',
            label: 'Sản phẩm nháp',
            to: { path: '/products', query: { status: 'DRAFT' } },
            color: 'neutral',
            count: 0,
          }),
        ],
      },
    })
    const placed = wrapper.find('a[data-queue="placed"]')
    expect(placed.attributes('href')).toBe('/orders?status=PLACED')
    expect(placed.text()).toContain('Đơn chờ xác nhận')
    const badge = placed.find('[data-count]')
    expect(badge.text()).toBe('23')
    expect(badge.classes()).toContain('tabular-nums')
    // UBadge variant soft + warning: nền warning nhạt, chữ warning (không phải solid chữ trắng).
    expect(badge.classes()).toContain('bg-warning/10')
    expect(placed.find('[data-chevron]').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('a[data-queue="draft"]').attributes('href')).toBe('/products?status=DRAFT')
    expect(wrapper.find('a[data-queue="draft"] [data-count]').text()).toBe('0')
  })

  it('labels the queue as a section with a heading', () => {
    const { wrapper } = renderWithPlugins(DashboardQueue, { props: { tiles: [tile()] } })
    const section = wrapper.find('section')
    const heading = wrapper.find(`#${section.attributes('aria-labelledby')}`)
    expect(heading.text()).toBe('Cần xử lý')
  })

  it('shows a loading badge while a count loads', () => {
    const { wrapper } = renderWithPlugins(DashboardQueue, {
      props: { tiles: [tile({ pending: true, count: undefined })] },
    })
    const placed = wrapper.find('[data-queue="placed"]')
    expect(placed.find('[data-count]').exists()).toBe(false)
    expect(placed.find('[role="status"]').exists()).toBe(true)
  })

  it('turns a failed tile into a retry control instead of a link', async () => {
    const retry = vi.fn()
    const { wrapper } = renderWithPlugins(DashboardQueue, {
      props: { tiles: [tile({ error: new Error('boom'), count: undefined, retry })] },
    })
    expect(wrapper.find('a[data-queue="placed"]').exists()).toBe(false)
    const failed = wrapper.find('[data-queue="placed"]')
    expect(failed.text()).toContain('Đơn chờ xác nhận')
    await failed.find('button[data-action="retry"]').trigger('click')
    expect(retry).toHaveBeenCalledOnce()
  })
})
