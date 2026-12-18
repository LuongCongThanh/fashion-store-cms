import { computed } from 'vue'

import type { RouteLocationRaw } from 'vue-router'

import { useT } from '@i18n/i18n'
import { useAuth } from '@modules/auth/lib/composables/useAuth'
import { useInventoryQuery } from '@modules/inventory/lib/api/inventory.pending-api'
import { useOrdersQuery } from '@modules/orders/lib/api/orders.pending-api'
import { useProductStatusCountQuery } from '@modules/products/lib/queries/useProductCountQuery'

import type { MessageKey } from '@i18n/i18n'
import type { RequiredPermission } from '@modules/auth/lib/types/permission.types'
import type { QueueTile } from '@modules/dashboard/lib/types/dashboard.types'

interface CountQuery {
  data: { value: number | undefined }
  isPending: { value: boolean }
  error: { value: unknown }
  refetch: () => unknown
}

/**
 * Hàng "Cần xử lý": chưa có endpoint hàng đợi (gap G1), nên đếm `meta.total` từ list API với một dòng.
 * Ô tồn kho đếm cả SKU sắp hết lẫn đã hết, và mở list tồn kho xếp tồn thấp nhất lên đầu, vì list chỉ lọc một trạng thái.
 * Màu ô đơn trùng màu `OrderStatusBadge` của cùng trạng thái. Ô thiếu quyền không hiện và không gửi request.
 * Câu tóm tắt cộng số của các ô đã tải xong; còn ô lỗi thì không có tổng, vì số của ô đó chưa biết.
 */
export function useDashboardQueue() {
  const { t } = useT()
  const { can } = useAuth()
  const canOrders = () => can('order:read')
  const placed = useOrdersQuery({ status: 'PLACED', page: 1, pageSize: 1 }, canOrders)
  const packing = useOrdersQuery({ status: 'PACKING', page: 1, pageSize: 1 }, canOrders)
  const canInventory = () => can('inventory:read')
  const lowStock = useInventoryQuery({ status: 'low-stock', page: 1, pageSize: 1 }, canInventory)
  const outOfStock = useInventoryQuery({ status: 'out-of-stock', page: 1, pageSize: 1 }, canInventory)
  const drafts = useProductStatusCountQuery('DRAFT', () => can('CATALOG_PRODUCT_VIEW'))

  const total = (query: ReturnType<typeof useOrdersQuery> | ReturnType<typeof useInventoryQuery>): CountQuery => ({
    data: computed(() => query.data.value?.meta.total),
    isPending: query.isPending,
    error: query.error,
    refetch: () => query.refetch(),
  })
  /** Ô tồn kho cộng SKU sắp hết và SKU đã hết; chưa có số khi một trong hai còn tải hoặc lỗi. */
  const stock: CountQuery = {
    data: computed(() => {
      const low = lowStock.data.value?.meta.total
      const out = outOfStock.data.value?.meta.total
      return low === undefined || out === undefined ? undefined : low + out
    }),
    isPending: computed(() => lowStock.isPending.value || outOfStock.isPending.value),
    error: computed(() => lowStock.error.value ?? outOfStock.error.value),
    refetch: () => {
      if (lowStock.error.value) void lowStock.refetch()
      if (outOfStock.error.value) void outOfStock.refetch()
    },
  }
  const sources: {
    key: string
    label: MessageKey
    permission: RequiredPermission
    to: RouteLocationRaw
    color: QueueTile['color']
    query: CountQuery
  }[] = [
    {
      key: 'placed',
      label: 'dashboard.queue.placed',
      permission: 'order:read',
      to: { path: '/orders', query: { status: 'PLACED' } },
      color: 'warning',
      query: total(placed),
    },
    {
      key: 'packing',
      label: 'dashboard.queue.packing',
      permission: 'order:read',
      to: { path: '/orders', query: { status: 'PACKING' } },
      color: 'primary',
      query: total(packing),
    },
    {
      key: 'low-stock',
      label: 'dashboard.queue.lowStock',
      permission: 'inventory:read',
      to: { path: '/inventory', query: { sort: 'current' } },
      color: 'warning',
      query: stock,
    },
    {
      key: 'draft',
      label: 'dashboard.queue.draft',
      permission: 'CATALOG_PRODUCT_VIEW',
      to: { path: '/products', query: { status: 'DRAFT' } },
      color: 'neutral',
      query: { data: drafts.data, isPending: drafts.isPending, error: drafts.error, refetch: () => drafts.refetch() },
    },
  ]

  const tiles = computed<QueueTile[]>(() =>
    sources
      .filter((source) => can(source.permission))
      .map((source) => ({
        key: source.key,
        label: t(source.label),
        to: source.to,
        color: source.color,
        count: source.query.data.value,
        pending: source.query.isPending.value,
        error: source.query.error.value,
        retry: () => void source.query.refetch(),
      })),
  )
  /** Tổng các ô đã tải; `undefined` khi còn ô đang tải, có ô lỗi hoặc không có ô nào. */
  const settledTotal = computed(() => {
    const visible = tiles.value
    if (!visible.length || visible.some((tile) => tile.pending || tile.error)) return undefined
    return visible.reduce((sum, tile) => sum + (tile.count ?? 0), 0)
  })
  return { tiles, settledTotal }
}
