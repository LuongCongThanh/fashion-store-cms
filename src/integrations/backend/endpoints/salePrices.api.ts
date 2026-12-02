import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'

import type { ContractBody, ContractInit } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { components } from '@integrations/backend/generated/api.generated'

type SalePriceResponseDto = components['schemas']['SalePriceResponseDto']

export type SalePriceStatus = components['schemas']['SalePriceStatus']

/** Giá khuyến mãi của một Biến thể (type đi theo owner là endpoint, ADR 0003). */
export interface SalePrice {
  id: string
  variantId: string
  /** VND số nguyên, nhỏ hơn Giá bán. */
  price: number
  startsAt: string
  endsAt: string
  status: SalePriceStatus
}

export type CreateSalePriceBody = ContractBody<'/admin/products/{productId}/sale-prices', 'post'>
export type UpdateSalePriceBody = ContractBody<'/admin/sale-prices/{id}', 'patch'>

type Signal = ContractInit<'/admin/products/{productId}/sale-prices', 'get'>['signal']

function toSalePrice(dto: SalePriceResponseDto): SalePrice {
  return {
    id: dto.id,
    variantId: dto.variantId,
    price: dto.price,
    startsAt: dto.startsAt,
    endsAt: dto.endsAt,
    status: dto.status,
  }
}

/** Endpoint Giá khuyến mãi: path, body, response theo API Contract qua ContractClient (issue 06). */
export function createSalePricesApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (productId: string, signal?: Signal) =>
      (await api.get('/admin/products/{productId}/sale-prices', { path: { productId }, signal })).map(toSalePrice),
    /** Một lệnh cho nhiều Biến thể; cả lô thành công hoặc thất bại cùng nhau. */
    create: (productId: string, body: CreateSalePriceBody) =>
      api.post('/admin/products/{productId}/sale-prices', { path: { productId }, body }),
    update: (id: string, body: UpdateSalePriceBody) => api.patch('/admin/sale-prices/{id}', { path: { id }, body }),
    end: (id: string) => api.post('/admin/sale-prices/{id}/end', { path: { id } }),
    remove: (id: string) => api.delete('/admin/sale-prices/{id}', { path: { id } }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useSalePricesApi() {
  return createSalePricesApi(useHttpClient())
}
