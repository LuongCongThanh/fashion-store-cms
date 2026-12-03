import { toColor } from '@modules/colors/lib/api/color.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractBody, ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'

/** Màu dùng cho Biến thể (type đi theo owner là endpoint, ADR 0005). */
export interface Color {
  id: string
  code: string
  name: string
  hex: string
  isHidden: boolean
}

export type CreateColorBody = ContractBody<'/admin/colors', 'post'>
export type UpdateColorBody = ContractBody<'/admin/colors/{id}', 'patch'>

type Signal = ContractInit<'/admin/colors', 'get'>['signal']

/**
 * Endpoint màu theo API Contract qua ContractClient. API trả cả màu đã ẩn và không có endpoint chi tiết, nên trang
 * sửa đọc từ danh sách. Mã không đổi được sau khi tạo; trùng mã là 409.
 */
export function createColorsApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (signal?: Signal) => (await api.get('/admin/colors', { signal })).map(toColor),
    create: (body: CreateColorBody) => api.post('/admin/colors', { body }),
    update: (id: string, body: UpdateColorBody) => api.patch('/admin/colors/{id}', { path: { id }, body }),
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useColorsApi() {
  return createColorsApi(useHttpClient())
}
