// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { setNumber } from '@testing/numberField'
import { renderFeature } from '@testing/renderFeature'

import InventoryListView from './InventoryListView.vue'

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
