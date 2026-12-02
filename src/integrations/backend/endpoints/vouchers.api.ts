import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toVoucher } from '@integrations/backend/mappers/voucher.mapper'

import type { ContractBody, ContractInit } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { components } from '@integrations/backend/generated/api.generated'
import type { Paginated } from '@shared/types/pagination.types'

/** Loại giảm: theo % (1–100, có thể có Mức giảm tối đa) hoặc số tiền cố định (VND). */
export type VoucherType = components['schemas']['VoucherType']

/** Trạng thái tính tại thời điểm API trả về. */
export type VoucherStatus = components['schemas']['VoucherStatus']

/** Voucher theo API (type đi theo owner là endpoint, ADR 0003). */
export interface Voucher {
  id: string
  /** In hoa, không đổi sau khi tạo. */
  code: string
  type: VoucherType
  value: number
  /** Chỉ với PERCENT; null = không giới hạn. */
  maxDiscount: number | null
  /** Tạm tính tối thiểu (VND), 0 = không điều kiện. */
  minSubtotal: number
  /** null = không giới hạn. */
  totalLimit: number | null
  /** Số lần mỗi Người mua được dùng; null = không giới hạn. */
  perBuyerLimit: number | null
  usedCount: number
  startsAt: string
  /** Mốc kết thúc (không bao gồm). */
  endsAt: string
  isActive: boolean
  status: VoucherStatus
}

/** Lọc danh sách: tìm theo mã, lọc theo trạng thái hiện tại; `pageSize` là `limit` của API. */
export interface VoucherListQuery {
  page: number
  pageSize: number
  search: string
  status?: VoucherStatus
}

export type CreateVoucherBody = ContractBody<'/admin/vouchers', 'post'>
export type UpdateVoucherBody = ContractBody<'/admin/vouchers/{id}', 'patch'>

type Signal = ContractInit<'/admin/vouchers/{id}', 'get'>['signal']

/** Endpoint Voucher: path, query, body, response theo API Contract qua ContractClient (issue 06). */
export function createVouchersApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    /** Mới nhất trước. */
    list: async (query: VoucherListQuery, signal?: Signal): Promise<Paginated<Voucher>> => {
      const dto = await api.get('/admin/vouchers', {
        signal,
        query: { page: query.page, limit: query.pageSize, q: query.search || undefined, status: query.status },
      })
      const { limit, ...meta } = dto.meta
      return { data: dto.data.map(toVoucher), meta: { ...meta, pageSize: limit } }
    },
    detail: async (id: string, signal?: Signal) =>
      toVoucher(await api.get('/admin/vouchers/{id}', { path: { id }, signal })),
    create: (body: CreateVoucherBody) => api.post('/admin/vouchers', { body }),
    /** Voucher đã dùng chỉ đổi được thời gian kết thúc, giới hạn và trạng thái kích hoạt (API trả 409). */
    update: (id: string, body: UpdateVoucherBody) => api.patch('/admin/vouchers/{id}', { path: { id }, body }),
    /** Chỉ xoá được Voucher chưa dùng; đã dùng thì chỉ vô hiệu hoá (API trả 409). */
    remove: (id: string) => api.delete('/admin/vouchers/{id}', { path: { id } }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useVouchersApi() {
  return createVouchersApi(useHttpClient())
}
