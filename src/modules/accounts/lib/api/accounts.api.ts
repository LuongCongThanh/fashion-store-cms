import { toInternalAccount } from '@modules/accounts/lib/api/internalAccount.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractBody, ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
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

/** Endpoint Tài khoản nội bộ và gán Vai trò cho tài khoản, theo API Contract qua ContractClient (ADR 0005). */
export function createAccountsApi(http: HttpClient) {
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
    /** Gán Vai trò (idempotent); API trả danh sách Vai trò của tài khoản. */
    assignRole: (accountId: string, roleId: string) =>
      api.put('/admin/internal-accounts/{accountId}/roles/{roleId}', { path: { accountId, roleId } }),
    removeRole: (accountId: string, roleId: string) =>
      api.delete('/admin/internal-accounts/{accountId}/roles/{roleId}', { path: { accountId, roleId } }),
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useAccountsApi() {
  return createAccountsApi(useHttpClient())
}
