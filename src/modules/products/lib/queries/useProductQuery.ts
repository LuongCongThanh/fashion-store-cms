import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

/** Chi tiết Sản phẩm: trang sửa đọc một lần rồi truyền cho Biến thể, ảnh, giá khuyến mãi. */
export function useProductQuery(id: MaybeRefOrGetter<string>) {
  const api = useProductsApi()
  return useQuery({
    queryKey: computed(() => productKeys.detail(toValue(id))),
    meta: { errorContext: 'errorContext.products.detail' },
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}

/** Mọi thay đổi trên trang sửa đọc lại chi tiết và danh sách. */
export function useInvalidateProduct(id: MaybeRefOrGetter<string>) {
  const client = useQueryClient()
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: productKeys.detail(toValue(id)) }),
      client.invalidateQueries({ queryKey: productKeys.lists() }),
    ])
}
