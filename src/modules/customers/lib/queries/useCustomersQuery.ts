import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { QueryClient } from '@tanstack/vue-query'
import type { MaybeRefOrGetter } from 'vue'

import { useCustomersApi } from '@modules/customers/lib/api/customers.api'
import { isApiError } from '@shared/api/errors/apiError'

import type { CustomerListQuery } from '@modules/customers/lib/api/customers.api'

const KEY = 'customers'

export function useCustomersQuery(params: MaybeRefOrGetter<CustomerListQuery>) {
  const api = useCustomersApi()
  return useQuery({
    queryKey: computed(() => [KEY, 'list', toValue(params)]),
    meta: { errorContext: 'errorContext.customers.list' },
    queryFn: ({ signal }) => api.list(toValue(params), signal),
  })
}

export function useCustomerQuery(id: MaybeRefOrGetter<string>) {
  const api = useCustomersApi()
  return useQuery({
    queryKey: computed(() => [KEY, 'detail', toValue(id)]),
    meta: { errorContext: 'errorContext.customers.detail' },
    enabled: computed(() => !!toValue(id)),
    queryFn: ({ signal }) => api.detail(toValue(id), signal),
  })
}

/** `409`: Trạng thái Tài khoản đã đổi ở nơi khác, tải lại chi tiết để nút khớp trạng thái mới. */
function refreshOnConflict(client: QueryClient, id: MaybeRefOrGetter<string>, error: unknown) {
  if (isApiError(error) && error.status === 409) {
    void client.invalidateQueries({ queryKey: [KEY, 'detail', toValue(id)] })
  }
}

/**
 * Khoá hoặc mở khoá. Backend trả chi tiết mới nhất: ghi thẳng vào cache chi tiết, làm mới danh sách.
 * `409` toast lỗi thao tác (ADR 0006) rồi tải lại chi tiết.
 */
export function useCustomerLockMutation(id: MaybeRefOrGetter<string>) {
  const api = useCustomersApi()
  const client = useQueryClient()
  return useMutation({
    meta: {
      errorContext: 'errorContext.customers.lock',
      errors: { 400: { field: 'reason', message: 'customers.reasonInvalid' } },
    },
    mutationFn: (reason: string) => api.disable(toValue(id), reason),
    onSuccess: async (customer) => {
      client.setQueryData([KEY, 'detail', customer.id], customer)
      await client.invalidateQueries({ queryKey: [KEY, 'list'] })
    },
    onError: (error) => {
      refreshOnConflict(client, id, error)
    },
  })
}

export function useCustomerUnlockMutation(id: MaybeRefOrGetter<string>) {
  const api = useCustomersApi()
  const client = useQueryClient()
  return useMutation({
    meta: { errorContext: 'errorContext.customers.unlock' },
    mutationFn: () => api.enable(toValue(id)),
    onSuccess: async (customer) => {
      client.setQueryData([KEY, 'detail', customer.id], customer)
      await client.invalidateQueries({ queryKey: [KEY, 'list'] })
    },
    onError: (error) => {
      refreshOnConflict(client, id, error)
    },
  })
}
