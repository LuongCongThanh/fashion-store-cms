import { computed } from 'vue'

import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useInventoryQuery } from '@modules/inventory/lib/api/inventory.pending-api'
import { useOrdersQuery } from '@modules/orders/lib/api/orders.pending-api'

const LIMIT = 5

/**
 * Đơn gần đây và sắp hết hàng, đọc qua query public của `orders`, `inventory` (ADR 0005; endpoint còn pending, gap G3).
 * Sắp hết hàng = hết hàng trước, rồi sắp hết, tối đa 5 dòng. Thiếu quyền thì query tắt, không gửi request.
 */
export function useDashboardLists() {
  const { can } = useAuth()
  const recent = useOrdersQuery({ page: 1, pageSize: LIMIT, sort: '-createdAt' }, () => can('order:read'))
  const canStock = () => can('inventory:read')
  const out = useInventoryQuery({ status: 'out-of-stock', page: 1, pageSize: LIMIT }, canStock)
  const low = useInventoryQuery({ status: 'low-stock', page: 1, pageSize: LIMIT }, canStock)

  const recentOrders = {
    visible: computed(() => can('order:read')),
    items: computed(() => recent.data.value?.data ?? []),
    pending: recent.isPending,
    error: recent.error,
    retry: () => void recent.refetch(),
  }
  const lowStock = {
    visible: computed(() => can('inventory:read')),
    items: computed(() => [...(out.data.value?.data ?? []), ...(low.data.value?.data ?? [])].slice(0, LIMIT)),
    pending: computed(() => out.isPending.value || low.isPending.value),
    error: computed(() => out.error.value ?? low.error.value),
    retry: () => {
      if (out.error.value) void out.refetch()
      if (low.error.value) void low.refetch()
    },
  }
  return { recentOrders, lowStock }
}
