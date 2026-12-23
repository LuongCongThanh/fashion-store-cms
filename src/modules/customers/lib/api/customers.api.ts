import { toCustomer, toCustomerDetail } from '@modules/customers/lib/api/customer.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
import type { components } from '@shared/api/generated/api.generated'
import type { Paginated } from '@shared/types/pagination.types'

/** Trạng thái Tài khoản Khách hàng: Chờ kích hoạt, Hoạt động, Vô hiệu hoá (đã khoá). */
export type CustomerStatus = components['schemas']['UserStatus']

/** Một dòng của danh sách Khách hàng. `name`, `phone` là `null` khi Khách hàng chưa nhập. */
export interface Customer {
  id: string
  name: string | null
  email: string
  phone: string | null
  status: CustomerStatus
  createdAt: string
}

/** Cách đăng nhập Khách hàng đã có: mật khẩu, Google hoặc cả hai. */
export type SignInMethod = 'password' | 'google'

/** Lần khoá gần nhất; vẫn giữ sau khi mở khoá. `disabledBy` là email người khoá. */
export interface CustomerDisablement {
  reason: string | null
  disabledAt: string
  disabledBy: string
}

/** Chi tiết Khách hàng. Không có sổ địa chỉ và đơn hàng (đơn lấy từ module `orders`). */
export interface CustomerDetail extends Customer {
  signInMethods: SignInMethod[]
  lastDisablement: CustomerDisablement | null
}

/** Lọc danh sách: `q` tìm theo email hoặc số điện thoại; `pageSize` là `limit` của API. */
export interface CustomerListQuery {
  page: number
  pageSize: number
  q?: string
  status?: CustomerStatus
}

type Signal = ContractInit<'/admin/customers/{id}', 'get'>['signal']

/** Endpoint Khách hàng của back-office, theo API Contract qua ContractClient (ADR 0005). */
export function createCustomersApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (query: CustomerListQuery, signal?: Signal): Promise<Paginated<Customer>> => {
      const dto = await api.get('/admin/customers', {
        signal,
        query: {
          page: query.page,
          limit: query.pageSize,
          ...(query.q ? { q: query.q } : {}),
          ...(query.status ? { status: query.status } : {}),
        },
      })
      const { limit, ...meta } = dto.meta
      return { data: dto.data.map(toCustomer), meta: { ...meta, pageSize: limit } }
    },
    detail: async (id: string, signal?: Signal) =>
      toCustomerDetail(await api.get('/admin/customers/{id}', { path: { id }, signal })),
    disable: async (id: string, reason: string) =>
      toCustomerDetail(await api.post('/admin/customers/{id}/disable', { path: { id }, body: { reason } })),
    enable: async (id: string) => toCustomerDetail(await api.post('/admin/customers/{id}/enable', { path: { id } })),
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useCustomersApi() {
  return createCustomersApi(useHttpClient())
}
