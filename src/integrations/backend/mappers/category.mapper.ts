import type { Category } from '@integrations/backend/endpoints/categories.api'
import type { components } from '@shared/api/generated/api.generated'

type CategoryResponseDto = components['schemas']['CategoryResponseDto']

/** DTO → Model (§T.3). */
export function toCategory(dto: CategoryResponseDto): Category {
  return {
    id: dto.id,
    name: dto.name,
    slug: dto.slug,
    parentId: dto.parentId,
    description: dto.description,
    sortOrder: dto.sortOrder,
    isVisible: dto.isVisible,
  }
}
