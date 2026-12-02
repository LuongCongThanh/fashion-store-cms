import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toColor } from '@integrations/backend/mappers/color.mapper'
import { toSize } from '@integrations/backend/mappers/size.mapper'

import type { ContractBody, ContractInit } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'

/** Màu dùng cho Biến thể (type đi theo owner là endpoint, ADR 0003). */
export interface Color {
  id: string
  code: string
  name: string
  hex: string
  isHidden: boolean
}

/** Size dùng cho Biến thể, theo thứ tự hiển thị `sortOrder`. */
export interface Size {
  id: string
  code: string
  name: string
  sortOrder: number
  isHidden: boolean
}

export type CreateColorBody = ContractBody<'/admin/colors', 'post'>
export type UpdateColorBody = ContractBody<'/admin/colors/{id}', 'patch'>
export type CreateSizeBody = ContractBody<'/admin/sizes', 'post'>
export type UpdateSizeBody = ContractBody<'/admin/sizes/{id}', 'patch'>

type Signal = ContractInit<'/admin/colors', 'get'>['signal']

/**
 * Endpoint size và màu (product options) theo API Contract qua ContractClient (issue 06). API trả cả mục đã ẩn và
 * không có endpoint chi tiết, nên trang sửa đọc từ danh sách. Mã không đổi được sau khi tạo; trùng mã là 409.
 */
export function createProductOptionsApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    listColors: async (signal?: Signal) => (await api.get('/admin/colors', { signal })).map(toColor),
    createColor: (body: CreateColorBody) => api.post('/admin/colors', { body }),
    updateColor: (id: string, body: UpdateColorBody) => api.patch('/admin/colors/{id}', { path: { id }, body }),
    listSizes: async (signal?: Signal) => (await api.get('/admin/sizes', { signal })).map(toSize),
    createSize: (body: CreateSizeBody) => api.post('/admin/sizes', { body }),
    updateSize: (id: string, body: UpdateSizeBody) => api.patch('/admin/sizes/{id}', { path: { id }, body }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useProductOptionsApi() {
  return createProductOptionsApi(useHttpClient())
}
