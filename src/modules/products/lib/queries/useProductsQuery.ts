import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

import type { ProductListParams } from '@modules/products/lib/schemas/productList.schema'

export function useProductsQuery(params: MaybeRefOrGetter<ProductListParams>) {
  const api = useProductsApi()
  return useQuery({
    queryKey: computed(() => productKeys.list(toValue(params))),
    meta: { errorContext: 'errorContext.products.list' },
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}
