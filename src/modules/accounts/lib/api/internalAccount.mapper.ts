import type { InternalAccount } from '@modules/accounts/lib/api/accounts.api'
import type { components } from '@shared/api/generated/api.generated'

type StaffResponseDto = components['schemas']['StaffResponseDto']

/** DTO → Model (§T.3). */
export function toInternalAccount(dto: StaffResponseDto): InternalAccount {
  return {
    id: dto.id,
    name: dto.fullName,
    email: dto.email,
    status: dto.status,
    invitationStatus: dto.invitationStatus,
    createdAt: dto.createdAt,
  }
}
