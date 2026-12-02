import type { Color } from '@integrations/backend/endpoints/productOptions.api'
import type { components } from '@integrations/backend/generated/api.generated'

type ColorResponseDto = components['schemas']['ColorResponseDto']

/** DTO → Model (§T.3). */
export function toColor(dto: ColorResponseDto): Color {
  return { id: dto.id, code: dto.code, name: dto.name, hex: dto.hex, isHidden: dto.isHidden }
}
