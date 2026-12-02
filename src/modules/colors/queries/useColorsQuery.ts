import { useQuery } from '@tanstack/vue-query'

import { useProductOptionsApi } from '@integrations/backend/endpoints/productOptions.api'

/** Mọi color (kể cả đã ẩn); public entry cho products. Trang sửa đọc từ danh sách vì API không có endpoint chi tiết. */
export function useColorsQuery() {
  const api = useProductOptionsApi()
  return useQuery({
    queryKey: ['colors'],
    queryFn: ({ signal }) => api.listColors(signal),
  })
}
