import { toRole } from '@modules/roles/lib/api/role.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { Permission } from '@modules/auth/lib/api/auth.api'
import type { ContractBody, ContractInit, ContractResponse } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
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

/** Endpoint Vai trò và Quyền theo API Contract qua ContractClient. Gán Vai trò cho tài khoản thuộc `accounts` (ADR 0005). */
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
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useRolesApi() {
  return createRolesApi(useHttpClient())
}
