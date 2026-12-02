import type {
  ProductGender,
  ProductImage,
  ProductStatus,
  ProductVariant,
} from '@integrations/backend/endpoints/products.api'

/** Trạng thái theo API: DRAFT → ACTIVE ↔ ARCHIVED, DRAFT → ARCHIVED, không quay về DRAFT (BR-CAT-07). */
export const PRODUCT_STATUSES = ['DRAFT', 'ACTIVE', 'ARCHIVED'] as const satisfies readonly ProductStatus[]
/** Giới tính của Sản phẩm (BR-CAT-14); storefront lọc Nam/Nữ gộp cả Unisex. */
export const PRODUCT_GENDERS = ['MEN', 'WOMEN', 'KIDS', 'UNISEX'] as const satisfies readonly ProductGender[]

/** Bộ ảnh của một màu đang có Biến thể, ảnh chính đứng đầu. */
export interface ColorGallery {
  color: ProductVariant['color']
  images: ProductImage[]
}
