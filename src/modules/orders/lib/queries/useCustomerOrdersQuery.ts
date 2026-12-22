import { useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useOrdersApi } from '@modules/orders/lib/api/orders.api'

/**
 * Query public: đơn đã gắn với một Khách hàng, mới nhất trước. `enabled` để màn gọi chỉ hỏi khi người dùng có
 * quyền xem đơn (`OPERATIONS_ORDER_VIEW`).
 */
export function useCustomerOrdersQuery(
  customerId: MaybeRefOrGetter<string>,
  params: MaybeRefOrGetter<{ page: number; pageSize: number }>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  const api = useOrdersApi()
  return useQuery({
    queryKey: computed(() => ['orders', 'by-customer', toValue(customerId), toValue(params)]),
    meta: { errorContext: 'errorContext.orders.byCustomer' },
    enabled: computed(() => toValue(enabled) && !!toValue(customerId)),
    queryFn: ({ signal }) => api.listByCustomer(toValue(customerId), toValue(params), signal),
  })
}
