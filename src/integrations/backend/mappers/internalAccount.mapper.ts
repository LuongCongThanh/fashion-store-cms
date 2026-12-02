import type { InternalAccount } from '@integrations/backend/endpoints/staff.api'
import type { components } from '@integrations/backend/generated/api.generated'

type StaffResponseDto = components['schemas']['StaffResponseDto']

/** DTO → Model (§T.3). */
export function toInternalAccount(dto: StaffResponseDto): InternalAccount {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    status: dto.status === 'ACTIVE' ? 'ACTIVE' : 'DISABLED',
    roles: dto.roles.map(({ id, name, isSystem }) => ({ id, name, isSystem })),
    createdAt: dto.createdAt,
  }
}
