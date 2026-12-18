import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useHttpClient } from '@shared/api/client/httpClient'

import type { InventoryItem, InventoryMovement } from '@modules/inventory/lib/types/inventory.types'
import type { Paginated } from '@shared/types/pagination.types'
export function useInventoryQuery(
  params: MaybeRefOrGetter<Record<string, unknown>>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['inventory', 'list', toValue(params)]),
    meta: { errorContext: 'errorContext.inventory.list' },
    enabled: computed(() => toValue(enabled)),
    queryFn: ({ signal }) =>
      http.get('/inventory', { query: toValue(params), signal }) as Promise<Paginated<InventoryItem>>,
  })
}
export function useInventoryMovementsQuery(params: MaybeRefOrGetter<Record<string, unknown>>) {
  const http = useHttpClient()
  return useQuery({
    queryKey: computed(() => ['inventory', 'movements', toValue(params)]),
    meta: { errorContext: 'errorContext.inventory.movements' },
    queryFn: ({ signal }) =>
      http.get('/inventory/movements', { query: toValue(params), signal }) as Promise<Paginated<InventoryMovement>>,
  })
}
export function useStockAdjustMutation() {
  const http = useHttpClient()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.inventory.adjust' },
    mutationFn: (input: { id: string; quantity: number; reason: string }) =>
      http.post(`/inventory/${encodeURIComponent(input.id)}/adjustments`, {
        quantity: input.quantity,
        reason: input.reason,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['inventory'] }),
  })
}
