import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'

import { buildUser } from '@testing/factories/user.factory'
import { renderWithPlugins } from '@testing/render'

import type { ProductDetail } from '@modules/products/lib/api/products.api'

import { useProductSalePrices } from './useProductSalePrices'

const VARIANT = {
  id: 'v-a',
  sku: 'LINEN-WHT-M',
  price: 250000,
  status: 'ACTIVE',
  size: { id: 's', code: 'M', name: 'M' },
  color: { id: 'c', code: 'WHT', name: 'White', hex: '#FFFFFF' },
}
const PRODUCT = { id: 'p-1', variants: [VARIANT], images: [] } as unknown as ProductDetail
const UPCOMING = {
  id: 'sp-1',
  variantId: 'v-a',
  price: 200000,
  startsAt: '2030-01-01T00:00:00.000Z',
  endsAt: '2030-02-01T00:00:00.000Z',
  status: 'UPCOMING',
}
const ACTIVE = { ...UPCOMING, id: 'sp-2', status: 'ACTIVE' }

function renderSales() {
  let sales!: ReturnType<typeof useProductSalePrices>
  const Host = defineComponent({
    setup() {
      sales = useProductSalePrices('p-1', PRODUCT)
      return () => h('span')
    },
  })
  const result = renderWithPlugins(Host, {
    user: buildUser({ permissions: ['PRICING_SALE_PRICE_VIEW', 'PRICING_SALE_PRICE_MANAGE'] }),
  })
  result.http.onGet(/\/admin\/products\/p-1\/sale-prices$/).reply(200, [UPCOMING, ACTIVE])
  return { ...result, sales: () => sales }
}

function fillForm(sales: ReturnType<typeof useProductSalePrices>) {
  Object.assign(sales.form, { mode: 'price', amount: 200000, startsAt: '', endsAt: '2030-01-01T10:00' })
}

async function confirmDialog(label: string) {
  const dialog = await vi.waitFor(() => {
    const found = document.body.querySelector('[role="dialog"]')
    if (!found) throw new Error('Confirmation dialog was not rendered')
    return found
  })
  const button = Array.from(dialog.querySelectorAll('button')).find((item) => item.textContent.trim() === label)
  if (!button) throw new Error(`Confirmation action "${label}" was not rendered`)
  button.click()
  await flushPromises()
}

// AC03, AC05: 409/400 của Giá khuyến mãi khai báo trên mutation tạo và sửa (ADR 0006).
describe('useProductSalePrices', () => {
  it('Create 409 shows salePrices.conflict in the form, no toast', async () => {
    const { http, notifier, sales } = renderSales()
    http
      .onPost(/\/admin\/products\/p-1\/sale-prices$/)
      .reply(409, { statusCode: 409, message: 'Overlap', requestId: 'r' })
    await flushPromises()

    fillForm(sales())
    sales().submit()
    await flushPromises()

    expect(sales().errors.value.form).toBe('Trùng thời gian với một Giá khuyến mãi khác của cùng Biến thể.')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Create 400 shows salePrices.rejected in the form, no toast', async () => {
    const { http, notifier, sales } = renderSales()
    http.onPost(/\/admin\/products\/p-1\/sale-prices$/).reply(400, { statusCode: 400, message: 'Bad', requestId: 'r' })
    await flushPromises()

    fillForm(sales())
    sales().submit()
    await flushPromises()

    expect(sales().errors.value.form).toContain('Giá khuyến mãi phải nhỏ hơn Giá bán')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Sale price create success toasts salePrices.created; edit success closes the row', async () => {
    const { http, notifier, sales } = renderSales()
    http.onPost(/\/admin\/products\/p-1\/sale-prices$/).reply(201, [])
    http.onPatch(/\/admin\/sale-prices\/sp-1$/).reply(200, UPCOMING)
    await flushPromises()

    fillForm(sales())
    sales().submit()
    await flushPromises()
    sales().startEdit(UPCOMING as never)
    sales().saveEdit(UPCOMING as never)
    await flushPromises()

    expect(notifier.success).toHaveBeenCalledWith('salePrices.created')
    expect(sales().errors.value).toEqual({})
    expect(sales().editing.value).toBeNull()
  })

  it('Edit 409 shows salePrices.conflict as the edit error', async () => {
    const { http, notifier, sales } = renderSales()
    http.onPatch(/\/admin\/sale-prices\/sp-1$/).reply(409, { statusCode: 409, message: 'Locked', requestId: 'r' })
    await flushPromises()

    sales().startEdit(UPCOMING as never)
    sales().saveEdit(UPCOMING as never)
    await flushPromises()

    expect(sales().editError.value).toBe('Trùng thời gian với một Giá khuyến mãi khác của cùng Biến thể.')
    expect(sales().editing.value).not.toBeNull()
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('End 409 shows one default toast', async () => {
    const { http, notifier, sales } = renderSales()
    http
      .onPost(/\/admin\/sale-prices\/sp-2\/end$/)
      .reply(409, { statusCode: 409, message: 'Not active', requestId: 'r' })
    await flushPromises()

    void sales().endNow({ sale: ACTIVE, variant: VARIANT, discount: 20 } as never)
    await confirmDialog('Kết thúc ngay')

    expect(http.history.post.filter((request) => request.url?.endsWith('/end'))).toHaveLength(1)
    expect(notifier.error).toHaveBeenCalledTimes(1)
  })
})
