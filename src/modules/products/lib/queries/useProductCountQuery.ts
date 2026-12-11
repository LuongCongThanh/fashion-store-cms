import { queryOptions } from '@tanstack/vue-query'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

/**
 * Tổng số Sản phẩm (`meta.total`, chỉ đọc một dòng), public entry cho module khác (dashboard) thay cho gọi endpoint
 * của products (ADR 0005). Key nằm dưới `productKeys.lists()` nên mutation làm mới danh sách cũng làm mới số này.
 */
export function useProductCountQuery() {
  const api = useProductsApi()
  return queryOptions({
    queryKey: [...productKeys.lists(), 'count'] as const,
    meta: { errorContext: 'errorContext.products.count' },
    queryFn: async ({ signal }) => (await api.list({ page: 1, pageSize: 1 }, signal)).meta.total,
  })
}
