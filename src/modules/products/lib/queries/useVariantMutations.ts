import { useMutation } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { useInvalidateProduct } from '@modules/products/lib/queries/useProductQuery'

import type { VariantInput } from '@modules/products/lib/schemas/product.schema'

/** API trả 409 khi SKU trùng hoặc size × màu đã có trên Sản phẩm này. */
export function useCreateVariantMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const invalidate = useInvalidateProduct(id)
  return useMutation({
    meta: {
      errorContext: 'errorContext.products.createVariant',
      errors: { 409: { field: 'sku', message: 'products.skuTaken' } },
    },
    mutationFn: (input: VariantInput) => api.createVariant(toValue(id), input),
    onSuccess: invalidate,
  })
}

/** Đổi giá, hoặc ngừng bán / bán lại một Biến thể; SKU, size, màu không đổi được. */
export function useUpdateVariantMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const invalidate = useInvalidateProduct(id)
  return useMutation({
    // Chỉ đổi giá trả 409 (giá ≤ Giá khuyến mãi, BR-PRC-05); archive / unarchive không có 409 trong Contract.
    meta: {
      errorContext: 'errorContext.products.updateVariant',
      errors: { 409: { field: 'price', message: 'salePrices.priceBelowSale' } },
    },
    mutationFn: (input: { variantId: string; price?: number; archived?: boolean }) => {
      const productId = toValue(id)
      if (input.archived === undefined) return api.updateVariant(productId, input.variantId, { price: input.price })
      return input.archived
        ? api.archiveVariant(productId, input.variantId)
        : api.unarchiveVariant(productId, input.variantId)
    },
    onSuccess: invalidate,
  })
}
