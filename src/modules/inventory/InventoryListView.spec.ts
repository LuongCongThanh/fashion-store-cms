// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { h } from 'vue'

import type { DOMWrapper } from '@vue/test-utils'
import type { Component } from 'vue'

import { withLocaleSwitch } from '@testing/intl'
import { setNumber } from '@testing/numberField'
import { renderFeature } from '@testing/renderFeature'
import { findCombobox } from '@testing/select'

import type { InventoryItem } from '@modules/inventory/lib/types/inventory.types'

import InventoryListView from './InventoryListView.vue'

/** Nút theo accessible name trong một vùng. */
const buttonNamed = (scope: Omit<DOMWrapper<Element>, 'exists'>, name: string) => {
  const button = scope.findAll('button').find((b) => (b.attributes('aria-label') ?? b.text()) === name)
  if (!button) throw new Error(`Không thấy nút "${name}"`)
  return button
}

it('requires a reason before adjusting a variant and refreshes stock after saving', async () => {
  let current = 5
  const { wrapper, http } = await renderFeature(InventoryListView, {
    path: '/inventory',
    permissions: ['inventory:write'],
    mock(http) {
      http.onGet(/\/inventory$/).reply(() => [
        200,
        {
          data: [
            {
              id: 'v1',
              sku: 'TEE-S',
              name: 'Áo S',
              current,
              reserved: 1,
              available: current - 1,
              status: 'in-stock',
            },
          ],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        },
      ])
      http.onPost(/\/inventory\/v1\/adjustments$/).reply(() => {
        current = 8
        return [200, {}]
      })
    },
  })
  await wrapper.find('button[data-action="adjust"]').trigger('click')
  await flushPromises()
  await setNumber(wrapper, 'quantity', '3')
  await wrapper.find('form[data-stock-adjust]').trigger('submit')
  expect(http.history.post).toHaveLength(0)
  await wrapper.find('input[name="reason"]').setValue('Nhập bổ sung')
  await wrapper.find('form[data-stock-adjust]').trigger('submit')
  await flushPromises()
  expect(JSON.parse(http.history.post[0]?.data as string)).toEqual({
    quantity: 3,
    reason: 'Nhập bổ sung',
  })
  expect(wrapper.find('tbody').text()).toContain('8')
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
})

it('keeps an unsaved stock adjustment when a background refresh returns changed stock', async () => {
  let current = 5
  const { wrapper, http } = await renderFeature(InventoryListView, {
    path: '/inventory',
    permissions: ['inventory:write'],
    mock(http) {
      http.onGet(/\/inventory$/).reply(() => [
        200,
        {
          data: [
            {
              id: 'v1',
              sku: 'TEE-S',
              name: 'Áo S',
              current,
              reserved: 1,
              available: current - 1,
              status: 'in-stock',
            },
          ],
          meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
        },
      ])
    },
  })
  await wrapper.find('button[data-action="adjust"]').trigger('click')
  await flushPromises()
  await setNumber(wrapper, 'quantity', '3')
  await wrapper.find('input[name="reason"]').setValue('Nhập bổ sung')
  current = 9
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/inventory')).toHaveLength(2)
  expect(wrapper.find('tbody').text()).toContain('9')
  expect((wrapper.find('input[name="reason"]').element as HTMLInputElement).value).toBe('Nhập bổ sung')
  expect((wrapper.find('input[name="quantity"]').element as HTMLInputElement).value).toBe('3')
})

it('TC-INV-001: a failed stock adjustment shows one toast and keeps the dialog and its input', async () => {
  const { wrapper, http, notifier } = await renderFeature(InventoryListView, {
    path: '/inventory',
    permissions: ['inventory:write'],
    mock(http) {
      http.onGet(/\/inventory$/).reply(200, {
        data: [{ id: 'v1', sku: 'TEE-S', name: 'Áo S', current: 5, reserved: 1, available: 4, status: 'in-stock' }],
        meta: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
      })
      http.onPost(/\/inventory\/v1\/adjustments$/).reply(500, {})
    },
  })
  await buttonNamed(wrapper.find('tbody'), 'Điều chỉnh · TEE-S').trigger('click')
  await flushPromises()
  await setNumber(wrapper, 'quantity', '3')
  await wrapper.find('input[name="reason"]').setValue('Nhập bổ sung')
  await buttonNamed(wrapper.find('[role="dialog"]'), 'Lưu').trigger('click')
  await flushPromises()

  expect(http.history.post).toHaveLength(1)
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.error.mock.calls[0]?.[0]).toMatchObject({ status: 500 })
  expect(wrapper.find('[role="dialog"]').text()).toContain('TEE-S')
  expect((wrapper.find('input[name="quantity"]').element as HTMLInputElement).value).toBe('3')
  expect((wrapper.find('input[name="reason"]').element as HTMLInputElement).value).toBe('Nhập bổ sung')
})

const LONG_SKU = 'BLZ-LINEN-IVORY-XXL-LIMITED-EDITION-2026-AUTUMN-WINTER'
const ITEMS: InventoryItem[] = [
  { id: 'v1', sku: LONG_SKU, name: 'Áo blazer', current: 12500, reserved: 1200, available: 11300, status: 'in-stock' },
  { id: 'v2', sku: 'TEE-S', name: 'Áo S', current: 0, reserved: 0, available: 0, status: 'out-of-stock' },
]

function renderInventory(path: string, permissions = ['inventory:write'], view: Component = InventoryListView) {
  return renderFeature(view, {
    path,
    permissions,
    mock(http) {
      http.onGet(/\/inventory$/).reply(200, {
        data: ITEMS,
        meta: { page: 1, pageSize: 20, total: ITEMS.length, totalPages: 1 },
      })
    },
  })
}

type Rendered = Awaited<ReturnType<typeof renderInventory>>
const statusTabs = ({ wrapper }: Rendered) => wrapper.get('nav[aria-label="Lọc theo trạng thái"]').findAll('a')
const currentTabs = (list: Rendered) =>
  statusTabs(list)
    .filter((tab) => tab.attributes('aria-current') === 'page')
    .map((tab) => tab.text())

it('a stock status tab sends that status, returns to page 1 and keeps the search', async () => {
  const list = await renderInventory('/inventory?search=TEE&page=3')
  expect(statusTabs(list).map((tab) => tab.text())).toEqual(['Tất cả', 'Còn hàng', 'Sắp hết', 'Hết hàng'])
  expect(currentTabs(list)).toEqual(['Tất cả'])

  await statusTabs(list)[3]?.trigger('click')
  await flushPromises()

  expect(list.router.currentRoute.value.query).toEqual({ search: 'TEE', status: 'out-of-stock', page: '1' })
  expect(currentTabs(list)).toEqual(['Hết hàng'])
  expect(list.http.history.get.at(-1)?.params).toMatchObject({ status: 'out-of-stock', page: 1 })
  expect(() => findCombobox(list.wrapper, 'Trạng thái')).toThrow()
})

it.each([
  { chip: 'Tìm kiếm', value: 'TEE', left: { status: 'low-stock', page: '1' } },
  { chip: 'Trạng thái', value: 'Sắp hết', left: { search: 'TEE', page: '1' } },
])('shows and removes one active filter without dropping the other: $chip', async ({ chip, value, left }) => {
  const { wrapper, router } = await renderInventory('/inventory?search=TEE&status=low-stock&page=2')
  const remove = wrapper.get(`button[aria-label="Bỏ lọc ${chip}"]`)
  expect(remove.element.parentElement?.textContent.trim()).toBe(`${chip}: ${value}`)
  await remove.trigger('click')
  // Bỏ chip tìm kiếm đi qua cùng debounce với ô tìm.
  await vi.waitFor(() => {
    expect(router.currentRoute.value.query).toEqual(left)
  })
})

it('clears every filter from the bar', async () => {
  const { wrapper, router } = await renderInventory('/inventory?search=TEE&status=low-stock&page=2')
  await wrapper
    .findAll('button')
    .find((button) => button.text() === 'Xóa bộ lọc')
    ?.trigger('click')
  await flushPromises()
  expect(router.currentRoute.value.query).toEqual({})
})

it('names the adjust button of each row with its SKU', async () => {
  const { wrapper } = await renderInventory('/inventory')
  for (const { sku } of ITEMS) {
    const button = wrapper.get(`button[aria-label="Điều chỉnh · ${sku}"]`)
    expect(button.text()).toBe('Điều chỉnh')
  }
})

it('shows no action column without inventory:write', async () => {
  const { wrapper } = await renderInventory('/inventory', ['inventory:read'])
  expect(wrapper.get('tbody').text()).toContain('TEE-S')
  expect(wrapper.findAll('thead th').map((th) => th.text())).not.toContain('Thao tác')
  expect(wrapper.find('button[data-action="adjust"]').exists()).toBe(false)
})

it('keeps the full long SKU as a title and shows quantities with the locale separator', async () => {
  const { wrapper } = await renderInventory('/inventory')
  expect(wrapper.get(`tbody [title="${LONG_SKU}"]`).text()).toBe(LONG_SKU)
  const cells = wrapper
    .get('tbody tr')
    .findAll('td')
    .map((td) => td.text())
  expect(cells).toEqual(expect.arrayContaining(['12.500', '1.200', '11.300']))
})

it('shows the available quantity as a line under each SKU in the app language', async () => {
  const { wrapper } = await renderInventory(
    '/inventory',
    ['inventory:write'],
    withLocaleSwitch(() => () => h(InventoryListView)),
  )
  const firstCells = () => wrapper.findAll('tbody tr').map((row) => row.get('td').text())
  expect(firstCells()).toEqual([`${LONG_SKU}Khả dụng: 11.300`, 'TEE-SKhả dụng: 0'])

  await wrapper.get('[data-action="locale-en"]').trigger('click')
  await flushPromises()
  expect(firstCells()).toEqual([`${LONG_SKU}Available: 11,300`, 'TEE-SAvailable: 0'])
})
