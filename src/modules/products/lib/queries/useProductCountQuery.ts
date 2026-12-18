import { queryOptions, useQuery } from '@tanstack/vue-query'
import { computed, toValue } from 'vue'

import type { MaybeRefOrGetter } from 'vue'

import { useProductsApi } from '@modules/products/lib/api/products.api'
import { productKeys } from '@modules/products/lib/queries/productKeys'

import type { ProductStatus } from '@modules/products/lib/api/products.api'

/**
 * Tổng số Sản phẩm (`meta.total`, chỉ đọc một dòng), public entry cho module khác (dashboard) thay cho gọi endpoint
 * của products (ADR 0005). `status` đếm riêng một trạng thái (VD Sản phẩm nháp); bỏ trống thì đếm tất cả.
 * Key nằm dưới `productKeys.lists()` nên mutation làm mới danh sách cũng làm mới số này.
 */
export function useProductCountQuery(status?: ProductStatus) {
  const api = useProductsApi()
  return queryOptions({
    queryKey: [...productKeys.lists(), 'count', status ?? 'all'] as const,
    meta: { errorContext: 'errorContext.products.count' },
    queryFn: async ({ signal }) => (await api.list({ page: 1, pageSize: 1, status }, signal)).meta.total,
  })
}

/** Query đếm Sản phẩm của một trạng thái cho module khác; `enabled` tắt request khi người dùng thiếu quyền. */
export function useProductStatusCountQuery(status: ProductStatus, enabled: MaybeRefOrGetter<boolean>) {
  return useQuery({ ...useProductCountQuery(status), enabled: computed(() => toValue(enabled)) })
}
