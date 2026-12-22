import { flushPromises } from '@vue/test-utils'
import { expect, it } from 'vitest'

import type { VueWrapper } from '@vue/test-utils'

import VoucherForm from '@modules/vouchers/lib/components/common/VoucherForm.vue'
import { renderFeature } from '@testing/renderFeature'

import type { VoucherInput } from '@modules/vouchers/lib/schemas/voucher.schema'

import VoucherCreateView from './VoucherCreateView.vue'

const VALID: VoucherInput = {
  code: 'sale10',
  type: 'PERCENT',
  value: 10,
  maxDiscount: null,
  minSubtotal: 0,
  totalLimit: null,
  perBuyerLimit: 1,
  startsAt: '2026-12-01T00:00',
  endsAt: '2026-12-31T00:00',
  isActive: true,
}

function renderCreate(mock: Parameters<typeof renderFeature>[1]['mock']) {
  return renderFeature(VoucherCreateView, {
    path: '/vouchers/new',
    routePath: '/vouchers/new',
    permissions: ['PRICING_VOUCHER_VIEW', 'PRICING_VOUCHER_MANAGE'],
    mock,
  })
}

async function submit(wrapper: VueWrapper, input: VoucherInput = VALID) {
  wrapper.findComponent(VoucherForm).vm.$emit('update:modelValue', input)
  await flushPromises()
  await wrapper.get('form').trigger('submit')
  await flushPromises()
}

it('shows a duplicate Voucher code on the code field without a toast', async () => {
  const { wrapper, notifier } = await renderCreate((http) => {
    http
      .onPost(/\/admin\/vouchers$/)
      .reply(409, { statusCode: 409, message: 'Code already exists', requestId: 'test-409' })
  })

  await submit(wrapper)

  expect(wrapper.findComponent(VoucherForm).props('errors')).toMatchObject({ code: 'Mã Voucher đã tồn tại' })
  expect(wrapper.text()).toContain('Mã Voucher đã tồn tại')
  expect(notifier.error).not.toHaveBeenCalled()
})

it('uses one default toast for an unconfigured Voucher create error', async () => {
  const { wrapper, notifier } = await renderCreate((http) => {
    http.onPost(/\/admin\/vouchers$/).reply(500, { statusCode: 500, message: 'Unavailable' })
  })

  await submit(wrapper)

  expect(notifier.error).toHaveBeenCalledTimes(1)
  expect(wrapper.findComponent(VoucherForm).props('errors')).not.toHaveProperty('code')
})

it('returns to the Voucher list after a successful create', async () => {
  const { wrapper, notifier, router, http } = await renderCreate((http) => {
    http.onPost(/\/admin\/vouchers$/).reply(201, { id: 'v2', code: 'SALE10' })
  })

  await submit(wrapper)

  expect(JSON.parse(http.history.post[0]?.data as string)).toMatchObject({ code: 'SALE10', type: 'PERCENT' })
  expect(router.currentRoute.value.path).toBe('/vouchers')
  expect(notifier.success).toHaveBeenCalledTimes(1)
  expect(notifier.error).not.toHaveBeenCalled()
})

it('shows the Voucher validation error without sending the create request', async () => {
  const { wrapper, http } = await renderCreate(() => undefined)

  await submit(wrapper, { ...VALID, value: 150 })

  expect(wrapper.findComponent(VoucherForm).props('errors')).toMatchObject({ value: 'Mức giảm theo % từ 1 đến 100' })
  expect(http.history.post).toHaveLength(0)
})
