import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useSalePricesApi } from '@modules/products/lib/api/salePrices.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

import type { CreateSalePriceBody, UpdateSalePriceBody } from '@modules/products/lib/api/salePrices.api'

function useInvalidate(productId: MaybeRefOrGetter<string>) {
  const client = useQueryClient()
  return () => client.invalidateQueries({ queryKey: productKeys.salePrices(toValue(productId)) })
}

/** Một lệnh cho nhiều Biến thể; cả lô thành công hoặc thất bại cùng nhau. */
export function useCreateSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.salePrices.create' },
    mutationFn: (body: CreateSalePriceBody) => api.create(toValue(productId), body),
    onSuccess: invalidate,
  })
}

export function useUpdateSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.salePrices.update' },
    mutationFn: ({ id, ...body }: UpdateSalePriceBody & { id: string }) => api.update(id, body),
    onSuccess: invalidate,
  })
}

export function useEndSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.salePrices.end' },
    mutationFn: (id: string) => api.end(id),
    onSuccess: invalidate,
  })
}

export function useDeleteSalePriceMutation(productId: MaybeRefOrGetter<string>) {
  const api = useSalePricesApi()
  const invalidate = useInvalidate(productId)
  return useMutation({
    meta: { errorHandling: 'local', errorContext: 'errorContext.salePrices.delete' },
    mutationFn: (id: string) => api.remove(id),
    onSuccess: invalidate,
  })
}
