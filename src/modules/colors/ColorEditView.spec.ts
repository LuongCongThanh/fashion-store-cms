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

it('shows a duplicate Color code on the code field without a toast', async () => {
  const { wrapper, notifier } = await renderFeature(ColorEditView, {
    path: '/colors/new',
    routePath: '/colors/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/colors$/).reply(200, [])
      http
        .onPost(/\/admin\/colors$/)
        .reply(409, { statusCode: 409, message: 'Color code already exists', requestId: 'test-409' })
    },
  })

  await wrapper.get('input[name="code"]').setValue('BLK')
  await wrapper.get('input[name="name"]').setValue('Black')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[data-error="code"]').text()).toBe('Mã màu đã tồn tại')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('uses one default toast for an unconfigured Color create error', async () => {
  const { wrapper, notifier } = await renderFeature(ColorEditView, {
    path: '/colors/new',
    routePath: '/colors/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/colors$/).reply(200, [])
      http.onPost(/\/admin\/colors$/).reply(500, { statusCode: 500, message: 'Unavailable' })
    },
  })

  await wrapper.get('input[name="code"]').setValue('BLK')
  await wrapper.get('input[name="name"]').setValue('Black')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.get('[data-error="code"]').text()).toBe('')
})

it('uses the default toast for a 409 while editing a Color', async () => {
  const { wrapper, notifier } = await renderFeature(ColorEditView, {
    path: '/colors/c1/edit',
    routePath: '/colors/:id/edit',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http
        .onGet(/\/admin\/colors$/)
        .reply(200, [{ id: 'c1', code: 'BLK', name: 'Black', hex: '#000000', isHidden: false }])
      http.onPatch(/\/admin\/colors\/c1$/).reply(409, { statusCode: 409, message: 'Conflict', requestId: 'test-409' })
    },
  })

  await flushPromises()
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.get('[data-error="code"]').text()).toBe('')
})

it('returns to the Color list after a successful create', async () => {
  const { wrapper, notifier, router } = await renderFeature(ColorEditView, {
    path: '/colors/new',
    routePath: '/colors/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/colors$/).reply(200, [])
      http.onPost(/\/admin\/colors$/).reply(201, {
        id: 'c2',
        code: 'BLK',
        name: 'Black',
        hex: '#000000',
        isHidden: false,
        createdAt: 'x',
        updatedAt: 'y',
      })
    },
  })

  await wrapper.get('input[name="code"]').setValue('BLK')
  await wrapper.get('input[name="name"]').setValue('Black')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(router.currentRoute.value.path).toBe('/colors')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('shows the Color validation error without sending the create request', async () => {
  const { wrapper, http } = await renderFeature(ColorEditView, {
    path: '/colors/new',
    routePath: '/colors/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/colors$/).reply(200, [])
    },
  })

  await wrapper.get('input[name="code"]').setValue('bad code')
  await wrapper.get('input[name="name"]').setValue('Black')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[data-error="code"]').text()).toBe('Giá trị không hợp lệ')
  expect(http.history.post).toHaveLength(0)
})
