// Không phủ endpoint thật: path chưa có trong API Contract (checklist: blocked-no-contract).
import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import { renderFeature } from '@testing/renderFeature'

import StoreSettingsView from './StoreSettingsView.vue'

it('loads Store settings and saves the edited contact information', async () => {
  const { wrapper, http, notifier, router } = await renderFeature(StoreSettingsView, {
    path: '/settings/store',
    permissions: ['settings:write'],
    mock(http) {
      http.onGet(/\/settings\/store$/).reply(200, {
        name: 'Fashion',
        description: '',
        contactEmail: 'old@shop.vn',
        phone: '',
        address: '',
      })
      http.onPut(/\/settings\/store$/).reply(200, {})
    },
  })
  await wrapper.find('input[name="contactEmail"]').setValue('contact@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  expect(JSON.parse(http.history.put[0]?.data as string)).toMatchObject({
    name: 'Fashion',
    contactEmail: 'contact@shop.vn',
  })
  expect(notifier.success).toHaveBeenCalledExactlyOnceWith('common.saved')
  expect(notifier.error).not.toHaveBeenCalled()
  // Form đã reset (hết dirty): rời trang không bị chặn bởi hộp thoại "thay đổi chưa lưu".
  await router.push('/dashboard')
  expect(router.currentRoute.value.path).toBe('/dashboard')
})

it('keeps unsaved edits when a background refresh returns changed Store settings', async () => {
  let name = 'Fashion'
  const { wrapper, http } = await renderFeature(StoreSettingsView, {
    path: '/settings/store',
    permissions: ['settings:write'],
    mock(http) {
      http
        .onGet(/\/settings\/store$/)
        .reply(() => [200, { name, description: '', contactEmail: 'old@shop.vn', phone: '', address: '' }])
    },
  })
  await wrapper.find('input[name="contactEmail"]').setValue('contact@shop.vn')
  await flushPromises()
  name = 'Fashion Store'
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/settings/store')).toHaveLength(2)
  expect((wrapper.find('input[name="contactEmail"]').element as HTMLInputElement).value).toBe('contact@shop.vn')
  expect((wrapper.find('input[name="name"]').element as HTMLInputElement).value).toBe('Fashion')
})

const STORE = { name: 'Fashion', description: '', contactEmail: 'old@shop.vn', phone: '', address: '' }

it('shows one default toast for a Store settings validation error with fields', async () => {
  const { wrapper, notifier } = await renderFeature(StoreSettingsView, {
    path: '/settings/store',
    permissions: ['settings:write'],
    mock(http) {
      http.onGet(/\/settings\/store$/).reply(200, STORE)
      http.onPut(/\/settings\/store$/).reply(422, {
        statusCode: 422,
        message: 'Validation failed',
        details: { fields: { contactEmail: ['must be an email'] } },
        requestId: 'test-422',
      })
    },
  })
  await wrapper.find('input[name="contactEmail"]').setValue('contact@shop.vn')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.text()).not.toContain('must be an email')
  expect((wrapper.find('input[name="contactEmail"]').element as HTMLInputElement).value).toBe('contact@shop.vn')
})

it('shows one default toast when saving Store settings fails', async () => {
  const { wrapper, notifier } = await renderFeature(StoreSettingsView, {
    path: '/settings/store',
    permissions: ['settings:write'],
    mock(http) {
      http.onGet(/\/settings\/store$/).reply(200, STORE)
      http.onPut(/\/settings\/store$/).reply(500, { statusCode: 500, message: 'Unavailable' })
    },
  })
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(notifier.success).not.toHaveBeenCalled()
})

it('shows the Store settings validation error without sending the save request', async () => {
  const { wrapper, http } = await renderFeature(StoreSettingsView, {
    path: '/settings/store',
    permissions: ['settings:write'],
    mock(http) {
      http.onGet(/\/settings\/store$/).reply(200, STORE)
    },
  })
  await wrapper.find('input[name="name"]').setValue('  ')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  expect(wrapper.text()).toContain('Không được để trống')
  expect(http.history.put).toHaveLength(0)
})
