import { flushPromises } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'

import VoucherForm from '@modules/vouchers/lib/components/common/VoucherForm.vue'
import { renderFeature } from '@testing/renderFeature'

import VoucherEditView from './VoucherEditView.vue'

it('preserves unsaved edits when a background refresh returns changed server data', async () => {
  let value = 50_000
  const { wrapper, http } = await renderFeature(VoucherEditView, {
    path: '/vouchers/v1/edit',
    routePath: '/vouchers/:id/edit',
    permissions: ['PRICING_VOUCHER_VIEW', 'PRICING_VOUCHER_MANAGE'],
    mock(http) {
      http.onGet(/\/admin\/vouchers\/v1$/).reply(() => [
        200,
        {
          id: 'v1',
          code: 'SALE50',
          type: 'FIXED',
          value,
          maxDiscount: null,
          minSubtotal: 0,
          totalLimit: null,
          perBuyerLimit: null,
          usedCount: 0,
          startsAt: '2026-12-01T00:00:00.000Z',
          endsAt: '2026-12-31T00:00:00.000Z',
          isActive: true,
          status: 'ACTIVE',
          createdAt: 'x',
          updatedAt: 'y',
        },
      ])
    },
  })
  const form = wrapper.findComponent(VoucherForm)
  form.vm.$emit('update:modelValue', { ...form.props('modelValue'), value: 70_000 })
  await flushPromises()
  value = 90_000
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000)
  window.dispatchEvent(new Event('visibilitychange'))
  await flushPromises()
  expect(http.history.get.filter((request) => request.url === '/admin/vouchers/v1')).toHaveLength(2)
  expect(wrapper.findComponent(VoucherForm).props('modelValue')).toMatchObject({ value: 70_000 })
})

function voucher(usedCount: number) {
  return {
    id: 'v1',
    code: 'SALE50',
    type: 'FIXED',
    value: 50_000,
    maxDiscount: null,
    minSubtotal: 0,
    totalLimit: null,
    perBuyerLimit: null,
    usedCount,
    startsAt: '2026-12-01T00:00:00.000Z',
    endsAt: '2026-12-31T00:00:00.000Z',
    isActive: true,
    status: 'ACTIVE',
    createdAt: '2026-11-01T00:00:00.000Z',
    updatedAt: '2026-11-01T00:00:00.000Z',
  }
}

function renderEdit(mock: Parameters<typeof renderFeature>[1]['mock']) {
  return renderFeature(VoucherEditView, {
    path: '/vouchers/v1/edit',
    routePath: '/vouchers/:id/edit',
    permissions: ['PRICING_VOUCHER_VIEW', 'PRICING_VOUCHER_MANAGE'],
    mock,
  })
}

/** Bấm "Xóa" ở đầu trang rồi xác nhận trong dialog thật. */
async function deleteVoucher(wrapper: Awaited<ReturnType<typeof renderEdit>>['wrapper']) {
  const open = wrapper.findAll('button').find((button) => button.text() === 'Xóa')
  expect(open).toBeDefined()
  await open?.trigger('click')
  await flushPromises()
  const confirm = [...document.querySelectorAll('[role="dialog"] button')].find(
    (button) => button.textContent.trim() === 'Xóa',
  ) as HTMLButtonElement | undefined
  expect(confirm).toBeDefined()
  confirm?.click()
  await flushPromises()
}

it('uses the default toast for a 409 while editing a Voucher', async () => {
  const { wrapper, notifier } = await renderEdit((http) => {
    http.onGet(/\/admin\/vouchers\/v1$/).reply(200, voucher(1))
    http
      .onPatch(/\/admin\/vouchers\/v1$/)
      .reply(409, { statusCode: 409, message: 'Field locked after first use', requestId: 'test-409' })
  })

  await wrapper.get('form').trigger('submit')
  await flushPromises()

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.findComponent(VoucherForm).props('errors')).not.toHaveProperty('code')
})

it('uses the default toast when deleting a Voucher fails', async () => {
  const { wrapper, notifier, router, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/vouchers\/v1$/).reply(200, voucher(0))
    http.onDelete(/\/admin\/vouchers\/v1$/).reply(409, { statusCode: 409, message: 'Already used', requestId: 't' })
  })

  await deleteVoucher(wrapper)

  expect(http.history.delete).toHaveLength(1)
  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(router.currentRoute.value.path).toBe('/vouchers/v1/edit')
})

it('returns to the Voucher list after a confirmed delete', async () => {
  const { wrapper, notifier, router, http } = await renderEdit((http) => {
    http.onGet(/\/admin\/vouchers\/v1$/).reply(200, voucher(0))
    http.onDelete(/\/admin\/vouchers\/v1$/).reply(204)
  })

  await deleteVoucher(wrapper)

  expect(http.history.delete).toHaveLength(1)
  expect(router.currentRoute.value.path).toBe('/vouchers')
  expect(notifier.error).not.toHaveBeenCalled()
})
