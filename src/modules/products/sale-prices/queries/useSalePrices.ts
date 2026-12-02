import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useSalePricesApi } from '@integrations/backend/endpoints/salePrices.api'
import { productKeys } from '@modules/products/queries/productKeys'

import type { CreateSalePriceBody, UpdateSalePriceBody } from '@integrations/backend/endpoints/salePrices.api'

export function useSalePricesQuery(productId: MaybeRefOrGetter<string>, enabled: MaybeRefOrGetter<boolean>) {
  const api = useSalePricesApi()
  return useQuery({
    queryKey: computed(() => productKeys.salePrices(toValue(productId))),
    enabled: computed(() => !!toValue(productId) && toValue(enabled)),
    queryFn: ({ signal }) => api.list(toValue(productId), signal),
  })
}

function useInvalidate(productId: MaybeRefOrGetter<string>) {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: productKeys.salePrices(toValue(productId)) })
}

/** Một lệnh cho nhiều Biến thể; cả lô thành công hoặc thất bại cùng nhau. */
export function useCreateSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (body: CreateSalePriceBody) => api.create(toValue(productId), body),
    onSuccess: invalidate,
  })
}

export function useUpdateSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: ({ id, ...body }: UpdateSalePriceBody & { id: string }) => api.update(id, body),
    onSuccess: invalidate,
  })
}

export function useEndSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (id: string) => api.end(id),
    onSuccess: invalidate,
  })
}

export function useDeleteSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local' },
    mutationFn: (id: string) => api.remove(id),
    onSuccess: invalidate,
  })
}
