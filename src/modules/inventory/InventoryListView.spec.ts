// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import type { DOMWrapper } from '@vue/test-utils'

import { setNumber } from '@testing/numberField'
import { renderFeature } from '@testing/renderFeature'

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
  await buttonNamed(wrapper.find('tbody'), 'Điều chỉnh').trigger('click')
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
