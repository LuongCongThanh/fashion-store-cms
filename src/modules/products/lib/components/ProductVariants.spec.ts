import { describe, expect, it } from 'vitest'

import { renderWithPlugins } from '@testing/render'

import ProductVariants from './ProductVariants.vue'

/** Biến thể đang bán, đúng dạng `ProductVariant` trên dây. */
const variant = {
  id: 'v1',
  sku: 'AL-M-WHT',
  price: 350000,
  status: 'ACTIVE',
  size: { id: 's1', code: 'M', name: 'Vừa' },
  color: { id: 'c1', code: 'WHT', name: 'Trắng', hex: '#ffffff' },
}

describe('products ProductVariants', () => {
  it('shows a price error through the form field, linked to the price input', () => {
    const { wrapper } = renderWithPlugins(ProductVariants, {
      props: {
        variants: [variant],
        sizes: [],
        colors: [],
        draft: { sizeId: '', colorId: '', price: 0, sku: '' },
        errors: {},
        prices: {},
        priceErrors: { v1: 'Giá bán phải cao hơn giá khuyến mãi' },
        canWrite: true,
        adding: false,
        updating: false,
      },
    })

    const input = wrapper.find('input[data-field="price:AL-M-WHT"]')
    const describedBy = input.attributes('aria-describedby') ?? ''

    expect(input.attributes('aria-invalid')).toBe('true')
    expect(wrapper.find(`#${describedBy}`).text()).toContain('Giá bán phải cao hơn giá khuyến mãi')
    expect(wrapper.find('[data-error="price:AL-M-WHT"]').text()).toBe('Giá bán phải cao hơn giá khuyến mãi')
  })
})
