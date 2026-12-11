import { useQuery } from '@tanstack/vue-query'

import { useSizesApi } from '@modules/sizes/lib/api/sizes.api'

/** Mọi size (kể cả đã ẩn); public entry cho products. Trang sửa đọc từ danh sách vì API không có endpoint chi tiết. */
export function useSizesQuery() {
  const api = useSizesApi()
  return useQuery({
    queryKey: ['sizes'],
    meta: { errorContext: 'errorContext.sizes.list' },
    queryFn: ({ signal }) => api.list(signal),
  })
}
