import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useSalePricesApi } from '@modules/products/lib/api/salePrices.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

export function useSalePricesQuery(productId: MaybeRefOrGetter<string>, enabled: MaybeRefOrGetter<boolean>) {
  const api = useSalePricesApi()
  return useQuery({
    queryKey: computed(() => productKeys.salePrices(toValue(productId))),
    meta: { errorContext: 'errorContext.salePrices.list' },
    enabled: computed(() => !!toValue(productId) && toValue(enabled)),
    queryFn: ({ signal }) => api.list(toValue(productId), signal),
  })
}
