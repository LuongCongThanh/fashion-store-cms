import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toInternalAccount } from '@integrations/backend/mappers/internalAccount.mapper'

import type { ContractBody, ContractInit } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { Paginated } from '@shared/types/pagination.types'

/** Vai trò đang gán cho một Tài khoản nội bộ (bản rút gọn). */
export interface AssignedRole {
  id: string
  name: string
  isSystem: boolean
}

/** Tài khoản nội bộ (Staff) do Admin quản lý trên CMS. Tài khoản Admin không xuất hiện ở đây. */
export interface InternalAccount {
  id: string
  name: string
  email: string
  status: 'ACTIVE' | 'DISABLED'
  roles: AssignedRole[]
  createdAt: string
}

export type CreateStaffBody = ContractBody<'/admin/staff', 'post'>
export type RenameStaffBody = ContractBody<'/admin/staff/{id}', 'patch'>

type Signal = ContractInit<'/admin/staff/{id}', 'get'>['signal']

/** Endpoint Tài khoản nội bộ: path, query, body, response theo API Contract qua ContractClient (issue 06). */
export function createStaffApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (query: { page: number; pageSize: number }, signal?: Signal): Promise<Paginated<InternalAccount>> => {
      const dto = await api.get('/admin/staff', { signal, query: { page: query.page, limit: query.pageSize } })
      const { limit, ...meta } = dto.meta
      return { data: dto.data.map(toInternalAccount), meta: { ...meta, pageSize: limit } }
    },
    detail: async (id: string, signal?: Signal) =>
      toInternalAccount(await api.get('/admin/staff/{id}', { path: { id }, signal })),
    create: async (body: CreateStaffBody) => toInternalAccount(await api.post('/admin/staff', { body })),
    rename: async (id: string, body: RenameStaffBody) =>
      toInternalAccount(await api.patch('/admin/staff/{id}', { path: { id }, body })),
    enable: async (id: string) => toInternalAccount(await api.post('/admin/staff/{id}/enable', { path: { id } })),
    disable: async (id: string) => toInternalAccount(await api.post('/admin/staff/{id}/disable', { path: { id } })),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useStaffApi() {
  return createStaffApi(useHttpClient())
}
