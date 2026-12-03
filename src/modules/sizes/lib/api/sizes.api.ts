import { toSize } from '@modules/sizes/lib/api/size.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractBody, ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'

/** Size dùng cho Biến thể, theo thứ tự hiển thị `sortOrder` (type đi theo owner là endpoint, ADR 0005). */
export interface Size {
  id: string
  code: string
  name: string
  sortOrder: number
  isHidden: boolean
}

export type CreateSizeBody = ContractBody<'/admin/sizes', 'post'>
export type UpdateSizeBody = ContractBody<'/admin/sizes/{id}', 'patch'>

type Signal = ContractInit<'/admin/sizes', 'get'>['signal']

/**
 * Endpoint size theo API Contract qua ContractClient. API trả cả size đã ẩn và không có endpoint chi tiết, nên trang
 * sửa đọc từ danh sách. Mã không đổi được sau khi tạo; trùng mã là 409.
 */
export function createSizesApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (signal?: Signal) => (await api.get('/admin/sizes', { signal })).map(toSize),
    create: (body: CreateSizeBody) => api.post('/admin/sizes', { body }),
    update: (id: string, body: UpdateSizeBody) => api.patch('/admin/sizes/{id}', { path: { id }, body }),
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useSizesApi() {
  return createSizesApi(useHttpClient())
}
