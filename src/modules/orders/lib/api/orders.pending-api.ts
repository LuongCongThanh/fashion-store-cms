import { useQuery } from '@tanstack/vue-query'
import { computed, type MaybeRefOrGetter, toValue } from 'vue'

import { useLocale } from '@i18n/i18n'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { Order } from '@modules/orders/lib/types/order.types'
import type { Paginated } from '@shared/types/pagination.types'
export function useOrderQuery(id: MaybeRefOrGetter<string>) {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['orders', 'detail', toValue(id)]),
    meta: { errorContext: 'errorContext.orders.detail' },
    queryFn: ({ signal }) => http.get(`/orders/${encodeURIComponent(toValue(id))}`, { signal }) as Promise<Order>,
  })
}
export function useOrdersQuery(
  params: MaybeRefOrGetter<Record<string, unknown>>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const http = useHttpClient()
  const { locale } = useLocale()
  return useQuery({
    queryKey: computed(() => ['orders', locale.value, toValue(params)]),
    meta: { errorContext: 'errorContext.orders.list' },
    enabled: computed(() => toValue(enabled)),
    queryFn: ({ signal }) => http.get('/orders', { query: toValue(params), signal }) as Promise<Paginated<Order>>,
  })
}
