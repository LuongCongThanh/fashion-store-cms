import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import SizeEditView from './SizeEditView.vue'

it('preserves unsaved edits when a background refresh returns changed server data', async () => {
  let name = 'Vừa'
  const { wrapper, http } = await renderFeature(SizeEditView, {
    path: '/sizes/c1/edit',
    routePath: '/sizes/:id/edit',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http
        .onGet(/\/admin\/sizes$/)
        .reply(() => [
          200,
          [{ id: 'c1', code: 'M', name, sortOrder: 1, isHidden: false, createdAt: 'x', updatedAt: 'y' }],
        ])
    },
  })
  await wrapper.find('input[name="name"]').setValue('Vừa đang sửa')
  name = 'Tên mới trên server'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/sizes')).toHaveLength(2)
  expect(wrapper.find('input[name="name"]').element).toHaveProperty('value', 'Vừa đang sửa')
})
