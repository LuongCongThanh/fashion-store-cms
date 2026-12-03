import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useHttpClient } from '@integrations/backend/client/httpClient'

import type { Customer } from '@modules/customers/lib/types/customer.types'
import type { Paginated } from '@shared/types/pagination.types'
export function useCustomerQuery(id: MaybeRefOrGetter<string>) {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['customers', toValue(id)]),
    queryFn: ({ signal }) => http.get(`/customers/${encodeURIComponent(toValue(id))}`, { signal }) as Promise<Customer>,
  })
}
export function useCustomersQuery(params: MaybeRefOrGetter<Record<string, unknown>>) {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['customers', toValue(params)]),
    queryFn: ({ signal }) => http.get('/customers', { signal, query: toValue(params) }) as Promise<Paginated<Customer>>,
  })
}
