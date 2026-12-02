import type { Size } from '@integrations/backend/endpoints/productOptions.api'
import type { components } from '@integrations/backend/generated/api.generated'

type SizeResponseDto = components['schemas']['SizeResponseDto']

/** DTO → Model (§T.3). */
export function toSize(dto: SizeResponseDto): Size {
  return { id: dto.id, code: dto.code, name: dto.name, sortOrder: dto.sortOrder, isHidden: dto.isHidden }
}
