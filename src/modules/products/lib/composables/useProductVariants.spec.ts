import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import { renderWithPlugins } from '@testing/render'

import type { ProductDetail, ProductVariant } from '@modules/products/lib/api/products.api'

import { useProductVariants } from './useProductVariants'

function variant(id: string, sku: string): ProductVariant {
  return {
    id,
    sku,
    price: 250000,
    status: 'ACTIVE',
    size: { id: `size-${id}`, code: 'M', name: 'M' },
    color: { id: `color-${id}`, code: 'WHT', name: 'White', hex: '#FFFFFF' },
  }
}

const A = variant('v-a', 'LINEN-WHT-M')
const B = variant('v-b', 'LINEN-WHT-L')
const PRODUCT = { id: 'p-1', slug: 'linen', variants: [A, B], images: [] } as unknown as ProductDetail

function renderVariants() {
  let variants!: ReturnType<typeof useProductVariants>
  const Host = defineComponent({
    setup() {
      variants = useProductVariants('p-1', PRODUCT)
      return () => h('span')
    },
  })
  const result = renderWithPlugins(Host)
  result.http.onGet(/\/admin\/sizes$/).reply(200, [])
  result.http.onGet(/\/admin\/colors$/).reply(200, [])
  return { ...result, variants: () => variants }
}

function fillDraft(variants: ReturnType<typeof useProductVariants>) {
  variants.setSku('LINEN-BLK-S')
  Object.assign(variants.draft, { sizeId: 'size-s', colorId: 'color-blk', price: 300000 })
}

// AC02, AC05: lỗi Biến thể khai báo trên mutation (ADR 0006); composable chỉ hiển thị.
describe('useProductVariants', () => {
  it('POST 409 shows products.skuTaken on sku without a toast', async () => {
    const { http, notifier, variants } = renderVariants()
    http
      .onPost(/\/admin\/products\/p-1\/variants$/)
      .reply(409, { statusCode: 409, message: 'SKU taken', requestId: 'r' })

    fillDraft(variants())
    variants().add()
    await flushPromises()

    expect(variants().errors.value.sku).toBe('SKU đã tồn tại')
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Variant add success resets the draft', async () => {
    const { http, variants } = renderVariants()
    http.onPost(/\/admin\/products\/p-1\/variants$/).reply(201, {})

    fillDraft(variants())
    variants().add()
    await flushPromises()

    expect(variants().draft.sizeId).toBe('')
    expect(variants().draft.sku).toBe('')
    expect(variants().errors.value).toEqual({})
  })

  it('PATCH 409 shows priceBelowSale only on the Variant saved', async () => {
    const { http, notifier, variants } = renderVariants()
    http
      .onPatch(/\/admin\/products\/p-1\/variants\/v-a$/)
      .reply(409, { statusCode: 409, message: 'Price below sale', requestId: 'r' })

    variants().prices[A.id] = 100000
    variants().savePrice(A)
    await flushPromises()

    expect(variants().priceErrors.value[A.id]).toContain('Giá bán phải lớn hơn Giá khuyến mãi')
    expect(variants().priceErrors.value[B.id]).toBeUndefined()
    expect(notifier.error).not.toHaveBeenCalled()
  })

  it('Archive 500 shows one default toast', async () => {
    const { http, notifier, variants } = renderVariants()
    http.onPost(/\/admin\/products\/p-1\/variants\/v-a\/archive$/).reply(500, {})

    variants().setArchived(A, true)
    await flushPromises()

    expect(notifier.error).toHaveBeenCalledTimes(1)
    expect(variants().priceErrors.value).toEqual({})
  })
})
