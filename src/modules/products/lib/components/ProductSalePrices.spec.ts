import { describe, expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import ProductSalePrices from './ProductSalePrices.vue'

/** Biến thể và Giá khuyến mãi đang hiệu lực, đúng dạng trên dây. */
const variant = {
  id: 'v1',
  sku: 'AL-M-WHT',
  price: 350000,
  status: 'ACTIVE',
  size: { id: 's1', code: 'M', name: 'Vừa' },
  color: { id: 'c1', code: 'WHT', name: 'Trắng', hex: '#ffffff' },
}
const sale = {
  id: 'sp1',
  variantId: 'v1',
  price: 300000,
  startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2026-12-31T00:00:00.000Z',
  status: 'ACTIVE',
}

describe('products ProductSalePrices', () => {
  it('shows an edit error through the form field, linked to the end-time input', () => {
    const { wrapper } = renderWithPlugins(ProductSalePrices, {
      props: {
        rows: [{ sale, variant, discount: 14 }],
        variants: [variant],
        form: { variantIds: [], mode: 'percent', amount: 10, startsAt: '', endsAt: '' },
        errors: {},
        editing: { id: 'sp1', price: 300000, startsAt: '2026-12-01T07:00', endsAt: '2026-12-31T07:00' },
        editError: 'Thời gian kết thúc phải sau hiện tại',
        canWrite: true,
        creating: false,
        updating: false,
      },
    })

    const input = wrapper.find('input[data-field="edit-endsAt"]')
    const describedBy = input.attributes('aria-describedby') ?? ''

    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find(`#${describedBy}`).text()).toContain('Thời gian kết thúc phải sau hiện tại')
    expect(wrapper.find('[data-error="sale-edit"]').text()).toBe('Thời gian kết thúc phải sau hiện tại')
  })
})
