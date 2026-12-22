import { toInternalAccount } from '@modules/accounts/lib/api/internalAccount.mapper'
import { createContractClient } from '@shared/api/client/contractClient'
import { useHttpClient } from '@shared/api/client/httpClient'

import type { ContractBody, ContractInit } from '@shared/api/client/contractClient'
import type { HttpClient } from '@shared/api/client/httpClient'
import type { components } from '@shared/api/generated/api.generated'
import type { Paginated } from '@shared/types/pagination.types'

/** Trạng thái Tài khoản: `PENDING` là Chờ kích hoạt (đã mời, chưa đặt mật khẩu). */
export type InternalAccountStatus = components['schemas']['UserStatus']

/** Trạng thái Lời mời mới nhất: Đang chờ, Đã chấp nhận, Hết hạn; `null` khi chưa từng mời. */
export type InvitationStatus = components['schemas']['StaffInvitationStatus']

/**
 * Tài khoản nội bộ có Vai trò cố định Quản lý shop (`STAFF`) do Admin quản lý trên CMS.
 * Tài khoản Admin không xuất hiện ở đây.
 */
export interface InternalAccount {
  id: string
  /** `null` khi người được mời chưa nhập họ tên. */
  name: string | null
  email: string
  status: InternalAccountStatus
  invitationStatus: InvitationStatus | null
  createdAt: string
}

export type CreateStaffBody = ContractBody<'/admin/staff', 'post'>
/** Chỉ gửi field đã đổi; đổi email làm Backend xoá mật khẩu, thu hồi phiên và gửi Lời mời mới (US-1001 AC5). */
export type UpdateStaffBody = ContractBody<'/admin/staff/{id}', 'patch'>

type Signal = ContractInit<'/admin/staff/{id}', 'get'>['signal']

/** Endpoint Tài khoản nội bộ, theo API Contract qua ContractClient (ADR 0005). */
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
    update: async (id: string, body: UpdateStaffBody) =>
      toInternalAccount(await api.patch('/admin/staff/{id}', { path: { id }, body })),
    /** Gửi Lời mời mới cho Tài khoản Chờ kích hoạt; link cũ hết hiệu lực. */
    resendInvitation: async (id: string) =>
      toInternalAccount(await api.post('/admin/staff/{id}/invitations', { path: { id } })),
    enable: async (id: string) => toInternalAccount(await api.post('/admin/staff/{id}/enable', { path: { id } })),
    disable: async (id: string) =>
      toInternalAccount(await api.post('/admin/staff/{id}/disable', { path: { id }, body: {} })),
  }
}

/** Endpoint nối với HTTP client của runtime. */
export function useAccountsApi() {
  return createAccountsApi(useHttpClient())
}
