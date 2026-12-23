import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
import type { components } from '@shared/api/generated/api.generated'
import type { Paginated } from '@shared/types/pagination.types'

/** Một dòng của danh sách đơn từ `GET /admin/orders`, đúng như Contract. `total` là Tổng tiền đơn (VND). */
export type AdminOrderSummary = components['schemas']['AdminOrderSummaryDto']

type Signal = ContractInit<'/admin/orders', 'get'>['signal']

/**
 * Endpoint đơn hàng đã có trong API Contract (ADR 0005). Hiện chỉ có danh sách theo Khách hàng cho màn chi tiết
 * Khách hàng; màn đơn hàng vẫn dùng `orders.pending-api.ts` tới khi Ticket 07-03 nối API thật.
 */
export function createOrdersApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    listByCustomer: async (
      customerId: string,
      query: { page: number; pageSize: number },
      signal?: Signal,
    ): Promise<Paginated<AdminOrderSummary>> => {
      const dto = await api.get('/admin/orders', {
        signal,
        query: { customerId, page: query.page, limit: query.pageSize },
      })
      const { limit, ...meta } = dto.meta
      return {
        data: dto.data,
        meta: { ...meta, pageSize: limit },
      }
    },
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useOrdersApi() {
  return createOrdersApi(useHttpClient())
}
