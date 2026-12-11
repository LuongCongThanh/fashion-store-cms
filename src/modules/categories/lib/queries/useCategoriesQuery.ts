import { useQuery } from '@tanstack/vue-query'

import { useCategoriesApi } from '@modules/categories/lib/api/categories.api'
import { categoryKeys } from '@modules/categories/lib/queries/categoryKeys'

/** Toàn bộ Danh mục (danh sách phẳng); public entry cho products. */
export function useCategoriesQuery() {
  const api = useCategoriesApi()
  return useQuery({
    queryKey: categoryKeys.list(),
    meta: { errorContext: 'errorContext.categories.list' },
    queryFn: ({ signal }) => api.listAll(signal),
  })
}
