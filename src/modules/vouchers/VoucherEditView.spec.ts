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
