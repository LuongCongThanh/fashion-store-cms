import { useQuery } from '@tanstack/vue-query'

import { useProductOptionsApi } from '@integrations/backend/endpoints/productOptions.api'

/** Mọi size (kể cả đã ẩn); public entry cho products. Trang sửa đọc từ danh sách vì API không có endpoint chi tiết. */
export function useSizesQuery() {
  const api = useProductOptionsApi()
  return useQuery({
    queryKey: ['sizes'],
    queryFn: ({ signal }) => api.listSizes(signal),
  })
}
