import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import ColorEditView from './ColorEditView.vue'

it('preserves unsaved edits when a background refresh returns changed server data', async () => {
  let name = 'Đen'
  const { wrapper, http } = await renderFeature(ColorEditView, {
    path: '/colors/c1/edit',
    routePath: '/colors/:id/edit',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http
        .onGet(/\/admin\/colors$/)
        .reply(() => [
          200,
          [{ id: 'c1', code: 'BLK', name, hex: '#000000', isHidden: false, createdAt: 'x', updatedAt: 'y' }],
        ])
    },
  })
  await wrapper.find('input[name="name"]').setValue('Đen đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/colors')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Đen đang sửa')
})
