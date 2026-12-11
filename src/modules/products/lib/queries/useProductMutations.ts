import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'
import { useInvalidateProduct } from '@modules/products/lib/queries/useProductQuery'

import type { ProductStatus } from '@modules/products/lib/api/products.api'
import type { ProductInfoInput } from '@modules/products/lib/schemas/product.schema'

/** Sản phẩm mới luôn là DRAFT; Biến thể và ảnh thêm ở trang sửa. */
export function useCreateProductMutation() {
  const api = useProductsApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.products.create' },
    mutationFn: (input: ProductInfoInput) =>
      api.create({
        name: input.name,
        description: input.description.trim() || undefined,
        categoryId: input.categoryId,
        weightGrams: input.weightGrams,
        gender: input.gender,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: productKeys.lists() }),
  })
}

export function useUpdateProductMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const invalidate = useInvalidateProduct(id)
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.products.update' },
    mutationFn: (input: ProductInfoInput) =>
      api.update(toValue(id), {
        name: input.name,
        description: input.description.trim(),
        categoryId: input.categoryId,
        weightGrams: input.weightGrams,
        gender: input.gender,
      }),
    onSuccess: invalidate,
  })
}

/** Publish = PATCH status ACTIVE; ngừng bán / bán lại dùng endpoint archive / unarchive. */
export function useProductStatusMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const invalidate = useInvalidateProduct(id)
  return useMutation({
    meta: { errorContext: 'errorContext.products.status' },
    mutationFn: (target: ProductStatus) =>
      target === 'ARCHIVED' ? api.archive(toValue(id)) : api.update(toValue(id), { status: 'ACTIVE' }),
    onSuccess: invalidate,
  })
}

export function useUnarchiveProductMutation(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  const invalidate = useInvalidateProduct(id)
  return useMutation({
    meta: { errorContext: 'errorContext.products.unarchive' },
    mutationFn: () => api.unarchive(toValue(id)),
    onSuccess: invalidate,
  })
}
