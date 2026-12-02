import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@integrations/backend/endpoints/products.api'
import { productKeys } from '@modules/products/queries/productKeys'

import type { ProductListParams } from '@modules/products/product-list/schemas/productList.schema'

export function useProductsQuery(params: MaybeRefOrGetter<ProductListParams>) {
  const api = useProductsApi()
  return useQuery({
    queryKey: computed(() => productKeys.list(toValue(params))),
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}
