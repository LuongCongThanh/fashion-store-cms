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

it('shows a duplicate Size code on the code field without a toast', async () => {
  const { wrapper, notifier } = await renderFeature(SizeEditView, {
    path: '/sizes/new',
    routePath: '/sizes/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/sizes$/).reply(200, [])
      http
        .onPost(/\/admin\/sizes$/)
        .reply(409, { statusCode: 409, message: 'Size code already exists', requestId: 'test-409' })
    },
  })

  await wrapper.get('input[name="code"]').setValue('M')
  await wrapper.get('input[name="name"]').setValue('Medium')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[data-error="code"]').text()).toBe('Mã size đã tồn tại')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('uses one default toast for an unconfigured Size create error', async () => {
  const { wrapper, notifier } = await renderFeature(SizeEditView, {
    path: '/sizes/new',
    routePath: '/sizes/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/sizes$/).reply(200, [])
      http.onPost(/\/admin\/sizes$/).reply(500, { statusCode: 500, message: 'Unavailable' })
    },
  })

  await wrapper.get('input[name="code"]').setValue('M')
  await wrapper.get('input[name="name"]').setValue('Medium')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.get('[data-error="code"]').text()).toBe('')
})

it('uses the default toast for a 409 while editing a Size', async () => {
  const { wrapper, notifier } = await renderFeature(SizeEditView, {
    path: '/sizes/s1/edit',
    routePath: '/sizes/:id/edit',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/sizes$/).reply(200, [{ id: 's1', code: 'M', name: 'Medium', sortOrder: 1, isHidden: false }])
      http.onPatch(/\/admin\/sizes\/s1$/).reply(409, { statusCode: 409, message: 'Conflict', requestId: 'test-409' })
    },
  })

  await flushPromises()
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.get('[data-error="code"]').text()).toBe('')
})

it('returns to the Size list after a successful create', async () => {
  const { wrapper, notifier, router } = await renderFeature(SizeEditView, {
    path: '/sizes/new',
    routePath: '/sizes/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/sizes$/).reply(200, [])
      http.onPost(/\/admin\/sizes$/).reply(201, {
        id: 's2',
        code: 'M',
        name: 'Medium',
        sortOrder: 0,
        isHidden: false,
        createdAt: 'x',
        updatedAt: 'y',
      })
    },
  })

  await wrapper.get('input[name="code"]').setValue('M')
  await wrapper.get('input[name="name"]').setValue('Medium')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(router.currentRoute.value.path).toBe('/sizes')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('shows the Size validation error without sending the create request', async () => {
  const { wrapper, http } = await renderFeature(SizeEditView, {
    path: '/sizes/new',
    routePath: '/sizes/new',
    permissions: ['CATALOG_PRODUCT_OPTION_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/sizes$/).reply(200, [])
    },
  })

  await wrapper.get('input[name="code"]').setValue('bad code')
  await wrapper.get('input[name="name"]').setValue('Medium')
  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(wrapper.get('[data-error="code"]').text()).toBe('Giá trị không hợp lệ')
  expect(http.history.post).toHaveLength(0)
})
