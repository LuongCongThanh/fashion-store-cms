import { useQuery } from '@tanstack/vue-query'

import { useColorsApi } from '@modules/colors/lib/api/colors.api'

/** Mọi color (kể cả đã ẩn); public entry cho products. Trang sửa đọc từ danh sách vì API không có endpoint chi tiết. */
export function useColorsQuery() {
  const api = useColorsApi()
  return useQuery({
    queryKey: ['colors'],
    meta: { errorContext: 'errorContext.colors.list' },
    queryFn: ({ signal }) => api.list(signal),
  })
}
