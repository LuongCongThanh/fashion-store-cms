import { useQueries } from '@tanstack/vue-query'
import { computed } from 'vue'

import type { ComputedRef } from 'vue'

import { useLocale } from '@i18n/i18n'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { useProductsApi } from '@integrations/backend/endpoints/products.api'

import type { DashboardPayload, DashboardWidget } from '@modules/dashboard/lib/types/dashboard.types'

/**
 * `products` đếm từ API danh sách sản phẩm (meta.total). Widget khác chưa có hợp đồng API
 * (báo cáo doanh thu, đơn hàng, tồn kho — Tier 1/2) và chỉ hiện khi quyền thật thay `PendingPermission`.
 */
export function useDashboardQuery(widgets: ComputedRef<DashboardWidget[]>) {
  const http = useHttpClient()
  const products = useProductsApi()
  const { locale } = useLocale()
  async function load(key: string, signal: AbortSignal): Promise<DashboardPayload> {
    if (key === 'products') {
      // Endpoint typed theo contract (issue 06/07); chỉ cần tổng số nên đọc một dòng.
      const page = await products.list({ page: 1, pageSize: 1 }, signal)
      return { value: page.meta.total }
    }
    return http.get(`/dashboard/${key}`, { signal }) as Promise<DashboardPayload>
  }
  return useQueries({
    queries: computed(() =>
      widgets.value.map((widget) => ({
        queryKey: ['dashboard', locale.value, widget.key],
        queryFn: ({ signal }: { signal: AbortSignal }) => load(widget.key, signal),
      })),
    ),
  })
}
