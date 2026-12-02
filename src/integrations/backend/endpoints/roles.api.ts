import { createContractClient } from '@integrations/backend/client/contractClient'
import { useHttpClient } from '@integrations/backend/client/httpClient'
import { toRole } from '@integrations/backend/mappers/role.mapper'

import type { ContractBody, ContractInit, ContractResponse } from '@integrations/backend/client/contractClient'
import type { HttpClient } from '@integrations/backend/client/httpClient'
import type { Permission } from '@integrations/backend/permission'
import type { Paginated } from '@shared/types/pagination.types'

/** Vai trò (Role): tập Quyền cấu hình được, gán cho Tài khoản nội bộ. */
export interface Role {
  id: string
  name: string
  description: string | null
  /** Vai trò hệ thống (`Admin`, `Staff`): không đổi tên, không xoá. */
  isSystem: boolean
  /** Vai trò `Admin`: luôn có mọi Quyền, API từ chối mọi thay đổi. */
  isReadOnly: boolean
  permissions: Permission[]
  accountCount: number
}

/** Nhóm Quyền theo tiền tố (CATALOG, ADMINISTRATION…) do API trả, dùng nguyên dạng contract. */
export type PermissionGroup = ContractResponse<'/admin/permissions', 'get'>[number]

export type CreateRoleBody = ContractBody<'/admin/roles', 'post'>
export type UpdateRoleBody = ContractBody<'/admin/roles/{id}', 'patch'>

type Signal = ContractInit<'/admin/roles/{id}', 'get'>['signal']

/** Endpoint Vai trò, Quyền và gán Vai trò cho Tài khoản nội bộ, theo API Contract qua ContractClient (issue 06). */
export function createRolesApi(http: HttpClient) {
  const api = createContractClient(http)
  return {
    list: async (query: { page: number; pageSize: number }, signal?: Signal): Promise<Paginated<Role>> => {
      const dto = await api.get('/admin/roles', { signal, query: { page: query.page, limit: query.pageSize } })
      const { limit, ...meta } = dto.meta
      return { data: dto.data.map(toRole), meta: { ...meta, pageSize: limit } }
    },
    permissions: (signal?: Signal): Promise<PermissionGroup[]> => api.get('/admin/permissions', { signal }),
    detail: async (id: string, signal?: Signal) => toRole(await api.get('/admin/roles/{id}', { path: { id }, signal })),
    create: (body: CreateRoleBody) => api.post('/admin/roles', { body }),
    update: (id: string, body: UpdateRoleBody) => api.patch('/admin/roles/{id}', { path: { id }, body }),
    remove: (id: string) => api.delete('/admin/roles/{id}', { path: { id } }),
    /** Gán Vai trò (idempotent); API trả danh sách Vai trò của tài khoản. */
    assignToAccount: (accountId: string, roleId: string) =>
      api.put('/admin/internal-accounts/{accountId}/roles/{roleId}', { path: { accountId, roleId } }),
    removeFromAccount: (accountId: string, roleId: string) =>
      api.delete('/admin/internal-accounts/{accountId}/roles/{roleId}', { path: { accountId, roleId } }),
  }
}

/** Endpoint nối với HTTP client của runtime (chỉ endpoint và runtime được dùng `client/httpClient`, issue 03). */
export function useRolesApi() {
  return createRolesApi(useHttpClient())
}
