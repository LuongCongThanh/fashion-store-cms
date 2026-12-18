import { useQueries, useQueryClient } from '@tanstack/vue-query'
import { computed } from 'vue'

import type { ComputedRef } from 'vue'

import { useLocale } from '@i18n/i18n'
import { useProductCountQuery } from '@modules/products/lib/queries/useProductCountQuery'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { DashboardPayload, DashboardWidget } from '@modules/dashboard/lib/types/dashboard.types'

/**
 * KPI và chart Dashboard. `products` đọc tổng số qua query public của module products (ADR 0005). Doanh thu, đơn,
 * khách chưa có hợp đồng API (báo cáo, gap G2) và chỉ hiện khi quyền thật thay `PendingPermission`.
 */
export function useDashboardQuery(widgets: ComputedRef<DashboardWidget[]>) {
  const http = useHttpClient()
  const queryClient = useQueryClient()
  const productCount = useProductCountQuery()
  const { locale } = useLocale()
  async function load(key: string, signal: AbortSignal): Promise<DashboardPayload> {
    if (key === 'products') {
      return { value: await queryClient.query(productCount) }
    }
    return http.get(`/dashboard/${key}`, { signal }) as Promise<DashboardPayload>
  }
  return useQueries({
    queries: computed(() =>
      widgets.value.map((widget) => ({
        queryKey: ['dashboard', locale.value, widget.key],
        meta: { errorContext: 'errorContext.dashboard.widget' as const },
        queryFn: ({ signal }: { signal: AbortSignal }) => load(widget.key, signal),
      })),
    ),
  })
}
